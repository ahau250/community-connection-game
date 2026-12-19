const test = require('node:test');
const assert = require('node:assert/strict');

const { createInitialGameState, migrateGameState } = require('../.test-build/game/state/GameState.js');
const {
    ALL_CHARACTERS, ALL_CONVERSATIONS, ALL_LOCATIONS, ALL_QUESTS, ALL_TOOLS, CONTENT_PACKAGES,
    FOCUSED_BONUS_QUESTS, PHASE2_CONVERSATIONS, PHASE2_MINIGAMES, TEST_CHARACTER, TEST_CONVERSATION,
    TEST_MINIGAME, TEST_QUEST, validateContent, validateContentPackages
} = require('../.test-build/game/content/GameContent.js');
const { WorldSave } = require('../.test-build/game/state/WorldSave.js');
const { GameEventBus } = require('../.test-build/game/systems/GameEvents.js');
const { QuestEngine } = require('../.test-build/game/systems/QuestEngine.js');
const { DialogueEngine } = require('../.test-build/game/systems/DialogueEngine.js');
const { ToolSelection, TOOLS } = require('../.test-build/game/systems/ToolCatalog.js');
const { MinigameFramework } = require('../.test-build/game/systems/MinigameFramework.js');
const { festivalReady, getCommunityProgress } = require('../.test-build/game/systems/CommunityProgress.js');
const { AchievementSystem } = require('../.test-build/game/systems/AchievementSystem.js');
const { isWorldObjectVisible } = require('../.test-build/game/systems/WorldObjectState.js');
const { canLaunchCharacterMinigame } = require('../.test-build/game/objects/InteractionRegistry.js');
const { COMMUNITY_ROLE_LABELS } = require('../.test-build/game/content/CommunityTerminology.js');
const {
    BUILDING_INTERIORS, PHASE3_BONUS_QUESTS, PHASE3_CHARACTERS, PHASE3_CONTENT_PACKAGE,
    PHASE3_CONVERSATIONS, PHASE3_WORLD_INTERACTIONS, SPROCKET_COMPONENTS
} = require('../.test-build/game/content/Phase3Content.js');
const {
    DEFAULT_PROSPECT_FILTERS, filterProspectBusinesses, filterTownicaBusinesses,
    findGardenStory, getMarketReportProgress, GIVING_STORIES, MARKET_MAKEUP_CARDS,
    MARKET_MAKEUP_GEOGRAPHY,
    ADDITIONAL_PRODUCT_EXPERIENCES, PROSPECT_BUSINESSES, TOWNICA_CATEGORIES
} = require('../.test-build/game/content/ProductExperienceContent.js');
const { REGIONS, spawnPosition, WORLD_SCENES } = require('../.test-build/game/state/WorldMap.js');
const { FESTIVAL_ARCADE_DEFINITIONS, FESTIVAL_CINEMATIC_LINES } = require('../.test-build/game/content/FestivalContent.js');
const { ACTIVE_BACKGROUND_ASSETS } = require('../.test-build/game/content/BackgroundAssets.js');

function makeStorage () {
    const values = new Map();
    return {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, String(value)),
        removeItem: (key) => values.delete(key)
    };
}

global.window = { localStorage: makeStorage() };

test('legacy and corrupted saves migrate safely', () => {
    const legacy = migrateGameState({ scene: 'Riverside', x: 123, y: 456 });
    assert.equal(legacy.scene, 'Riverside');
    assert.deepEqual(legacy.player, { x: 123, y: 456 });
    assert.equal(legacy.schemaVersion, 2);
    assert.equal(migrateGameState(null).scene, 'TownSquare');
    assert.equal(migrateGameState({ scene: 'MissingScene', x: 1, y: 2 }).scene, 'TownSquare');

    window.localStorage.setItem('acc-town-save-v2', '{broken');
    assert.equal(WorldSave.loadState().scene, 'TownSquare');
});

test('full save restores quest, tool, discovery, world, and achievement state', () => {
    const state = createInitialGameState();
    state.scene = 'MainStreet';
    state.player = { x: 200, y: 350 };
    state.questStatus[TEST_QUEST.id] = 'active';
    state.objectiveProgress['objective.test.choose_tool'] = true;
    state.questItems.push('item.test.ribbon');
    state.selectedToolId = 'tool.townica';
    state.selectedToolModeId = 'mode.townica.placeholder';
    state.unlockedToolModes.push('mode.townica.placeholder');
    state.discoveredLocations.push('location.main_street');
    state.worldFlags['world.test_activity_complete'] = true;
    state.achievements.push('achievement.test.first_activity');
    WorldSave.storeState(state);
    const loaded = WorldSave.loadState();
    assert.equal(loaded.scene, 'MainStreet');
    assert.deepEqual(loaded.player, { x: 200, y: 350 });
    assert.equal(loaded.questStatus[TEST_QUEST.id], 'active');
    assert.equal(loaded.objectiveProgress['objective.test.choose_tool'], true);
    assert.deepEqual(loaded.questItems, ['item.test.ribbon']);
    assert.equal(loaded.selectedToolModeId, 'mode.townica.placeholder');
    assert.equal(loaded.worldFlags['world.test_activity_complete'], true);
    assert.ok(loaded.discoveredLocations.includes('location.main_street'));
    assert.ok(loaded.achievements.includes('achievement.test.first_activity'));
});

test('test conversation starts a quest and exposes conditional response choices', () => {
    const state = createInitialGameState();
    const events = new GameEventBus();
    const quests = new QuestEngine([TEST_QUEST], state, events);
    const dialogue = new DialogueEngine([TEST_CONVERSATION], [TEST_CHARACTER], state, events, quests);
    assert.equal(dialogue.start(TEST_CONVERSATION.id).id, 'node.test.intro');
    assert.deepEqual(dialogue.choices().map((choice) => choice.id), [
        'choice.test.start', 'choice.test.not_now'
    ]);
    const result = dialogue.choose('choice.test.start');
    assert.equal(quests.status(TEST_QUEST.id), 'active');
    assert.equal(result.node.id, 'node.test.tool_prompt');
    dialogue.start(TEST_CONVERSATION.id);
    assert.deepEqual(dialogue.choices().map((choice) => choice.id), [
        'choice.test.accept', 'choice.test.not_now'
    ]);
});

test('quest objectives require successful minigame completion and complete only once', () => {
    const state = createInitialGameState();
    const events = new GameEventBus();
    const dependent = {
        ...TEST_QUEST,
        id: 'quest.test.follow_up',
        prerequisites: [TEST_QUEST.id],
        objectives: [{ id: 'objective.test.follow_up', type: 'visit_location', targetId: 'location.town_hall', description: 'Visit Town Hall.' }]
    };
    const quests = new QuestEngine([TEST_QUEST, dependent], state, events);
    new AchievementSystem(state, events);
    assert.equal(quests.status(dependent.id), 'locked');
    assert.equal(quests.start(TEST_QUEST.id), true);
    assert.equal(quests.start(TEST_QUEST.id), false);

    const tools = new ToolSelection(state, events);
    assert.equal(tools.select('tool.not_real'), false);
    assert.equal(tools.isCompatible('tool.not_real'), false);
    assert.equal(tools.isCompatible('tool.townica', ['tool.sprocket']), false);
    assert.equal(tools.isCompatible('tool.sprocket', ['tool.sprocket']), true);
    assert.equal(tools.select(TOOLS[0].id, TOOLS[0].modes[0].id), true);
    assert.equal(quests.objectiveComplete('objective.test.choose_tool'), true);

    const minigame = new MinigameFramework();
    assert.ok(minigame.launch(TEST_MINIGAME, state.selectedToolId, state.selectedToolModeId));
    assert.equal(minigame.evaluate(TEST_MINIGAME, 'choice.test.account').status, 'retry');
    events.emit({ type: 'minigame_completed', minigameId: TEST_MINIGAME.id, result: 'cancelled' });
    assert.equal(quests.objectiveComplete('objective.test.match_categories'), false);
    const success = minigame.evaluate(TEST_MINIGAME, TEST_MINIGAME.expectedChoiceId);
    assert.equal(success.status, 'success');
    const completion = minigame.complete(success);
    assert.equal(completion.result.status, 'success');
    events.emit({ type: 'minigame_completed', minigameId: completion.launch.minigameId, result: completion.result.status });

    assert.equal(quests.status(TEST_QUEST.id), 'completed');
    assert.equal(quests.start(TEST_QUEST.id), false);
    assert.equal(quests.status(dependent.id), 'available');
    assert.ok(state.worldFlags['world.test_activity_complete']);
    assert.ok(state.achievements.includes('achievement.test.first_activity'));
});

test('post-quest dialogue changes and festival readiness ignores optional quests', () => {
    const state = createInitialGameState();
    const events = new GameEventBus();
    const quests = new QuestEngine([TEST_QUEST], state, events);
    const dialogue = new DialogueEngine([TEST_CONVERSATION], [TEST_CHARACTER], state, events, quests);
    quests.start(TEST_QUEST.id);
    events.emit({ type: 'tool_selected', toolId: 'tool.sprocket' });
    events.emit({ type: 'minigame_completed', minigameId: TEST_MINIGAME.id, result: 'success' });
    assert.equal(dialogue.start(TEST_CONVERSATION.id).id, 'node.test.after_done');

    assert.equal(festivalReady(state), false);
    state.questStatus['quest.supports'] = 'completed';
    state.questStatus['quest.businesses'] = 'completed';
    state.questStatus['quest.banks'] = 'completed';
    state.questStatus['quest.partnerships'] = 'completed';
    assert.equal(festivalReady(state), true);
});

test('content validation detects broken node references and state drives object visibility', () => {
    assert.deepEqual(validateContent([TEST_QUEST], [TEST_CONVERSATION], [TEST_CHARACTER]), []);
    const invalidConversation = {
        ...TEST_CONVERSATION,
        nodes: {
            ...TEST_CONVERSATION.nodes,
            'node.test.intro': {
                ...TEST_CONVERSATION.nodes['node.test.intro'],
                choices: [{ id: 'choice.test.broken', text: 'Broken', nextNodeId: 'node.test.missing' }]
            }
        }
    };
    assert.ok(validateContent([TEST_QUEST], [invalidConversation], [TEST_CHARACTER])
        .some((error) => error.includes('node.test.missing')));
    assert.ok(validateContent([TEST_QUEST], [TEST_CONVERSATION], [])
        .some((error) => error.includes('missing character')));
    const state = createInitialGameState();
    const object = {
        id: 'object.festival.flags', sceneId: 'TownSquare', assetStatus: 'placeholder',
        assetRef: null, x: 100, y: 100, visibility: { type: 'world_flag', id: 'festival_unlocked' }
    };
    assert.equal(isWorldObjectVisible(object, state), false);
    state.worldFlags.festival_unlocked = true;
    assert.equal(isWorldObjectVisible(object, state), true);
});

test('item objectives grant configured rewards once and cancelled minigames close cleanly', () => {
    const state = createInitialGameState();
    const events = new GameEventBus();
    const quest = {
        ...TEST_QUEST,
        id: 'quest.test.item_reward',
        objectives: [{ id: 'objective.test.obtain_item', type: 'obtain_item', targetId: 'item.test.ribbon', description: 'Find the ribbon.' }],
        rewardIds: ['item.test.badge']
    };
    const quests = new QuestEngine([quest], state, events);
    assert.equal(quests.start(quest.id), true);
    events.emit({ type: 'item_obtained', itemId: 'item.test.ribbon' });
    events.emit({ type: 'item_obtained', itemId: 'item.test.ribbon' });
    assert.deepEqual(state.questItems, ['item.test.badge']);
    assert.equal(quests.status(quest.id), 'completed');

    const minigame = new MinigameFramework();
    assert.ok(minigame.launch(TEST_MINIGAME, 'tool.townica'));
    assert.equal(minigame.cancel().status, 'cancelled');
    assert.equal(minigame.isActive, false);
});

test('borough progress uses approved colors and reports unauthored stories', () => {
    const state = createInitialGameState();
    const events = new GameEventBus();
    const quests = new QuestEngine([TEST_QUEST], state, events);
    assert.deepEqual(getCommunityProgress(quests).map(({ id, color, status }) => ({ id, color, status })), [
        { id: 'Riverside', color: '#35AFC8', status: 'not-authored' },
        { id: 'MainStreet', color: '#D41E3D', status: 'not-authored' },
        { id: 'FinancialDistrict', color: '#693EB0', status: 'not-authored' },
        { id: 'CivicGardens', color: '#F3BE38', status: 'not-authored' }
    ]);
});

test('mode save slots isolate full and focused journey state', () => {
    const full = createInitialGameState('mode.full');
    full.connections.supports = true;
    full.questStatus['quest.supports'] = 'completed';
    WorldSave.storeState(full);

    const supports = createInitialGameState('mode.supports');
    supports.connections.businesses = true;
    WorldSave.storeState(supports);

    const loadedFull = WorldSave.loadState('mode.full');
    const loadedSupports = WorldSave.loadState('mode.supports');
    assert.equal(loadedFull.connections.supports, true);
    assert.equal(loadedFull.connections.businesses, false);
    assert.equal(loadedSupports.connections.supports, false);
    assert.equal(loadedSupports.connections.businesses, true);
});

test('four successful borough connections unlock the full festival only once', () => {
    const state = createInitialGameState('mode.full');
    const events = new GameEventBus();
    const content = require('../.test-build/game/content/GameContent.js');
    const quests = new QuestEngine(content.PHASE2_QUESTS, state, events);
    assert.equal(quests.start('quest.festival'), true);

    for (const questId of ['quest.supports', 'quest.businesses', 'quest.banks', 'quest.partnerships']) {
        assert.equal(quests.start(questId), true);
        const quest = content.PHASE2_QUESTS.find((item) => item.id === questId);
        events.emit({ type: 'minigame_completed', minigameId: quest.objectives[0].targetId, result: 'success' });
    }

    assert.equal(state.connections.supports, true);
    assert.equal(state.connections.businesses, true);
    assert.equal(state.connections.banks, true);
    assert.equal(state.connections.partnerships, true);
    assert.equal(state.worldFlags['world.festival_ready'], true);
    assert.equal(quests.status('quest.festival'), 'completed');

    events.emit({ type: 'minigame_completed', minigameId: 'minigame.townica_categories', result: 'success' });
    assert.equal(state.connections.supports, true);
});

test('a focused journey completes its bonus only and does not unlock a main connection or festival', () => {
    const state = createInitialGameState('mode.supports');
    const events = new GameEventBus();
    const quests = new QuestEngine(ALL_QUESTS, state, events);
    const bonusQuest = PHASE3_BONUS_QUESTS.find((quest) => quest.id === FOCUSED_BONUS_QUESTS['mode.supports']);
    let completedMode = null;
    events.on((event) => { if (event.type === 'journey_complete') completedMode = event.modeId; });
    assert.equal(quests.start('quest.supports'), false);
    assert.equal(quests.start(bonusQuest.id), true);
    events.emit({ type: 'minigame_completed', minigameId: bonusQuest.objectives[1].targetId, result: 'cancelled' });
    assert.equal(quests.status(bonusQuest.id), 'active');
    events.emit({ type: 'dialogue_choice_selected', choiceId: bonusQuest.objectives[0].targetId });
    events.emit({ type: 'minigame_completed', minigameId: bonusQuest.objectives[1].targetId, result: 'success' });
    events.emit({ type: 'minigame_completed', minigameId: bonusQuest.objectives[2].targetId, result: 'success' });

    assert.equal(quests.status(bonusQuest.id), 'completed');
    assert.equal(completedMode, 'mode.supports');
    assert.deepEqual(state.connections, { supports: false, businesses: false, banks: false, partnerships: false });
    assert.equal(state.worldFlags['world.bonus.supports.complete'], true);
    assert.equal(state.worldFlags['world.festival_ready'], undefined);
});

test('content packages expose the core catalogs and validate their cross-references', () => {
    assert.deepEqual(validateContentPackages(CONTENT_PACKAGES), []);
    assert.deepEqual(ALL_TOOLS.map((tool) => tool.id), [
        'tool.townica', 'tool.sprocket', 'tool.data_diamonds', 'tool.viziwebs', 'tool.giving_stories'
    ]);
    assert.ok(CONTENT_PACKAGES.some((contentPackage) => contentPackage.minigames
        .some((minigame) => minigame.id === 'minigame.townica_categories')));
    assert.ok(PHASE2_MINIGAMES.some((minigame) => minigame.id === 'minigame.market_evidence'));
});

test('Mayor dialogue selects the conditional finale node when festival readiness is true', () => {
    const state = createInitialGameState('mode.full');
    const events = new GameEventBus();
    const content = require('../.test-build/game/content/GameContent.js');
    const quests = new QuestEngine(content.PHASE2_QUESTS, state, events);
    state.worldFlags['world.festival_ready'] = true;
    const dialogue = new DialogueEngine(PHASE2_CONVERSATIONS, content.PHASE2_CHARACTERS, state, events, quests);
    assert.equal(dialogue.start('conversation.mayor').id, 'node.mayor.finale');
});

test('Phase 3 world content registers the requested cast, interiors, and physical entrances', () => {

        const requiredCharacters = [
            'character.biscuit', 'character.oliver', 'character.rosa', 'character.milo',
            'character.amara', 'character.ella', 'character.frank', 'character.theo', 'character.kai'
        ];
        assert.ok(requiredCharacters.every((id) => PHASE3_CHARACTERS.some((character) => character.id === id)));
        assert.equal(PHASE3_CONTENT_PACKAGE.quests.length, 4);
        assert.deepEqual(PHASE3_CONTENT_PACKAGE.quests.map((quest) => quest.id), Object.values(FOCUSED_BONUS_QUESTS));
        assert.ok(WORLD_SCENES.includes('BuildingInterior'));
        assert.equal(REGIONS.FinancialDistrict.name, 'Harbor Community Bank');
        assert.equal(REGIONS.FinancialDistrict.width, 960);
        assert.equal(REGIONS.FinancialDistrict.height, 640);
        assert.deepEqual(REGIONS.FinancialDistrict.exits, []);
        const interiorIds = Object.keys(BUILDING_INTERIORS);
        assert.equal(interiorIds.length, 5);
        assert.ok(Object.values(BUILDING_INTERIORS).every((room) => room.width === 960 && room.height === 640));
            assert.ok(Object.values(BUILDING_INTERIORS).every((room) => room.entrySpawn === 'bottom'));
            const chamberSpawn = spawnPosition(BUILDING_INTERIORS['interior.chamber_house'].entrySpawn,
                BUILDING_INTERIORS['interior.chamber_house'].width, BUILDING_INTERIORS['interior.chamber_house'].height);
            assert.ok(chamberSpawn.y > 312 + 17);
        const entrances = PHASE3_WORLD_INTERACTIONS.filter((interaction) => interaction.kind === 'enter_interior');
        assert.deepEqual(entrances.map((interaction) => interaction.interiorId).sort(), interiorIds.sort());
        assert.ok(ALL_LOCATIONS.some((location) => location.displayName === 'Harbor Community Bank'));
    });

    test('Phase 3 dialogue supports the Kai and Milo interview callback and Biscuit relocation', () => {
        const state = createInitialGameState();
        const events = new GameEventBus();
        const quests = new QuestEngine(ALL_QUESTS, state, events);
        const dialogue = new DialogueEngine(ALL_CONVERSATIONS, ALL_CHARACTERS, state, events, quests);
        dialogue.start('conversation.kai');
        dialogue.choose('choice.kai.interview');
        assert.equal(state.worldFlags['world.kai_interview_started'], true);
        dialogue.start('conversation.milo');
        assert.ok(dialogue.choices().some((choice) => choice.id === 'choice.milo.interview'));
        dialogue.choose('choice.milo.interview');
        assert.equal(state.worldFlags['world.kai_interview_complete'], true);
        assert.equal(dialogue.start('conversation.kai').id, 'node.kai.idea');

        const biscuit = PHASE3_CHARACTERS.find((character) => character.id === 'character.biscuit');
        assert.equal(biscuit.locationOverrides['location.town_hall'].x, 755);
        assert.equal(biscuit.locationOverrideFlags['location.town_hall'], 'world.discovery.biscuit_garden');
    });

    test('Phase 3 product activities retain the approved Sprocket size order and placeholders', () => {
        assert.deepEqual(SPROCKET_COMPONENTS.map(({ id, size }) => [id, size]), [
            ['sprocket.purpose', 'largest'], ['sprocket.strategy', 'second-largest'],
            ['sprocket.structure', 'smallest'], ['sprocket.processes', 'smallest'],
            ['sprocket.culture', 'second-largest']
        ]);
        assert.ok(SPROCKET_COMPONENTS.every((component) => component.description.includes('pending approved')));
        assert.equal(ADDITIONAL_PRODUCT_EXPERIENCES['minigame.townica_private_directory'].notice.includes('not confirmed'), true);
        assert.equal(ADDITIONAL_PRODUCT_EXPERIENCES['minigame.viziwebs_context'].notice.includes('not a website builder'), true);
    });

test('all focused journeys complete only their shared bonus quest', () => {
    for (const [modeId, questId] of Object.entries(FOCUSED_BONUS_QUESTS)) {
        const state = createInitialGameState(modeId);
        const events = new GameEventBus();
        const quests = new QuestEngine(ALL_QUESTS, state, events);
        const quest = ALL_QUESTS.find((item) => item.id === questId);
        let completionEvents = 0;
        events.on((event) => { if (event.type === 'journey_complete') completionEvents += 1; });
        assert.equal(quests.start(quest.id), true);
        for (const objective of quest.objectives) {
            if (objective.type === 'dialogue_choice') {
                events.emit({ type: 'dialogue_choice_selected', choiceId: objective.targetId });
            } else if (objective.type === 'complete_minigame') {
                events.emit({ type: 'minigame_completed', minigameId: objective.targetId, result: 'success' });
            }
        }
        assert.equal(quests.status(quest.id), 'completed');
        assert.equal(Object.values(state.connections).some(Boolean), false);
        assert.equal(state.worldFlags[quest.rewardIds[0]], true);
        assert.equal(completionEvents, 1);
        events.emit({ type: 'minigame_completed', minigameId: quest.objectives.at(-1).targetId, result: 'success' });
        assert.equal(completionEvents, 1);
        assert.equal(state.worldFlags['world.festival_ready'], undefined);
    }
});


test('fresh focused modes route to the matching destination with the bonus active', () => {
    const expected = {
        'mode.supports': ['Riverside', 560, 560],
        'mode.businesses': ['MainStreet', 1060, 650],
        'mode.banks': ['FinancialDistrict', 640, 480],
        'mode.partnerships': ['CivicGardens', 800, 470]
    };
    const { GameSession } = require('../.test-build/game/state/GameSession.js');
    for (const [modeId, route] of Object.entries(expected)) {
        const session = new GameSession();
        session.resetMode(modeId);
        assert.equal(session.state.scene, route[0]);
        assert.deepEqual(session.state.player, { x: route[1], y: route[2] });
        assert.equal(session.quests.status(FOCUSED_BONUS_QUESTS[modeId]), 'active');
        assert.equal(Object.values(session.state.connections).some(Boolean), false);
    }
});

test('full mode bonus completion is isolated from its matching main quest in either order', () => {
    for (const [bonusFirst] of [[true], [false]]) {
        const state = createInitialGameState('mode.full');
        const events = new GameEventBus();
        const quests = new QuestEngine(ALL_QUESTS, state, events);
        const bonus = ALL_QUESTS.find((quest) => quest.id === 'quest.bonus.supports');
        const main = ALL_QUESTS.find((quest) => quest.id === 'quest.supports');
        assert.equal(quests.start(main.id), true);
        assert.equal(quests.start(bonus.id), true);
        const completeBonus = () => {
            for (const objective of bonus.objectives) {
                events.emit(objective.type === 'dialogue_choice'
                    ? { type: 'dialogue_choice_selected', choiceId: objective.targetId }
                    : { type: 'minigame_completed', minigameId: objective.targetId, result: 'success' });
            }
        };
        const completeMain = () => events.emit({ type: 'minigame_completed', minigameId: main.objectives[0].targetId, result: 'success' });
        if (bonusFirst) completeBonus(); else completeMain();
        assert.equal(quests.status(bonus.id), bonusFirst ? 'completed' : 'active');
        assert.equal(quests.status(main.id), bonusFirst ? 'active' : 'completed');
        if (bonusFirst) completeMain(); else completeBonus();
        assert.equal(quests.status(bonus.id), 'completed');
        assert.equal(quests.status(main.id), 'completed');
        assert.equal(state.connections.supports, true);
        assert.equal(state.worldFlags['world.bonus.supports.complete'], true);
    }
});


test('focused resume preserves legacy main progress but requires its bonus quest', () => {
    const legacy = createInitialGameState('mode.supports');
    legacy.questStatus['quest.supports'] = 'completed';
    legacy.connections.supports = true;
    legacy.scene = 'TownSquare';
    legacy.player = { x: 560, y: 560 };
    WorldSave.storeState(legacy);
    const { GameSession } = require('../.test-build/game/state/GameSession.js');
    const session = new GameSession();
    session.setMode('mode.supports');
    assert.equal(session.state.scene, 'Riverside');
    assert.equal(session.quests.status('quest.supports'), 'completed');
    assert.equal(session.state.connections.supports, true);
    assert.equal(session.quests.status('quest.bonus.supports'), 'active');
    assert.equal(session.focusedBonusComplete(), false);
});

test('a quest-starting dialogue choice credits that quest immediately', () => {
    const state = createInitialGameState('mode.full');
    const events = new GameEventBus();
    const quests = new QuestEngine(ALL_QUESTS, state, events);
    const dialogue = new DialogueEngine(ALL_CONVERSATIONS, ALL_CHARACTERS, state, events, quests);
    dialogue.start('conversation.oliver');
    dialogue.choose('choice.oliver.bonus.begin');
    assert.equal(quests.status('quest.bonus.supports'), 'active');
    assert.equal(quests.objectiveComplete('objective.bonus.supports.intro'), true);
});


test('all focused modes resume an in-progress bonus from their own slot', () => {
    const { GameSession } = require('../.test-build/game/state/GameSession.js');
    for (const [modeId, questId] of Object.entries(FOCUSED_BONUS_QUESTS)) {
        const session = new GameSession();
        session.resetMode(modeId);
        const quest = ALL_QUESTS.find((item) => item.id === questId);
        session.events.emit({ type: 'dialogue_choice_selected', choiceId: quest.objectives[0].targetId });
        session.persist();
        const resumed = new GameSession();
        resumed.setMode(modeId);
        assert.equal(resumed.quests.status(questId), 'active');
        assert.equal(resumed.quests.objectiveComplete(quest.objectives[0].id), true);
    }
});


test('complete character pack supplies all 15 provisional stationary NPCs', () => {
    const runtimeCharacters = ALL_CHARACTERS.filter((character) => !character.id.startsWith('character.test.'));
    assert.equal(runtimeCharacters.length, 15);
    assert.ok(runtimeCharacters.every((character) => character.stationary === true));
    assert.ok(runtimeCharacters.every((character) => character.assetStatus === 'provisional'));
    assert.ok(runtimeCharacters.every((character) => character.assetRef?.startsWith('assets/characters/character.')));
    assert.ok(!runtimeCharacters.some((character) => character.assetRef?.toLowerCase().includes('rejected')));
    const biscuit = runtimeCharacters.find((character) => character.id === 'character.biscuit');
    assert.equal(biscuit.displayWidth, 56);
    assert.equal(biscuit.displayHeight, 56);
});


test('reviewed beta backgrounds use unique canonical paths and keep mismatched scenes deferred', () => {
    assert.equal(ACTIVE_BACKGROUND_ASSETS.length, 12);
    assert.equal(new Set(ACTIVE_BACKGROUND_ASSETS.map((asset) => asset.id)).size, 12);
    assert.equal(new Set(ACTIVE_BACKGROUND_ASSETS.map((asset) => asset.path)).size, 12);
    assert.ok(ACTIVE_BACKGROUND_ASSETS.every((asset) => asset.path.startsWith('assets/backgrounds/background.')));
    assert.equal(ACTIVE_BACKGROUND_ASSETS.some((asset) => asset.id === 'background.town_square'), true);
    assert.equal(ACTIVE_BACKGROUND_ASSETS.some((asset) => asset.id === 'background.town_hall'), false);
});


test('Townica Free and MAX remain modes of the existing Townica device', () => {
    const state = createInitialGameState();
    const events = new GameEventBus();
    const selection = new ToolSelection(state, events);
    assert.equal(ALL_TOOLS.filter((tool) => tool.id === 'tool.townica').length, 1);
    assert.equal(selection.select('tool.townica', 'townica.free'), true);
    assert.equal(selection.select('tool.townica', 'townica.max'), true);
    assert.equal(state.selectedToolId, 'tool.townica');
    assert.equal(state.selectedToolModeId, 'townica.max');
});

test('mode reset preserves stable IDs and clears only the selected mode slot', () => {
    const fullState = createInitialGameState('mode.full');
    fullState.connections.supports = true;
    WorldSave.storeState(fullState);
    const businessState = createInitialGameState('mode.businesses');
    businessState.connections.businesses = true;
    WorldSave.storeState(businessState);
    const { GameSession } = require('../.test-build/game/state/GameSession.js');
    const session = new GameSession();
    assert.ok(session.minigames.launch(TEST_MINIGAME, 'tool.townica'));
    session.resetMode('mode.supports');
    assert.equal(session.state.modeId, 'mode.supports');
    assert.equal(session.state.connections.supports, false);
    assert.equal(session.minigames.isActive, false);
    assert.equal(WorldSave.loadState('mode.businesses').connections.businesses, true);
    assert.equal(WorldSave.loadState('mode.full').connections.supports, true);
    assert.deepEqual(Object.keys(createInitialGameState().connections), ['supports', 'businesses', 'banks', 'partnerships']);
});

test('interior save state restores the active room and exterior return point', () => {
    const state = createInitialGameState();
    state.scene = 'BuildingInterior';
    state.player = { x: 510, y: 320 };
    state.activeInteriorId = 'interior.willow_cupcakery';
    state.interiorReturn = { scene: 'MainStreet', x: 760, y: 380 };
    WorldSave.storeState(state);
    const loaded = WorldSave.loadState();
    assert.equal(loaded.scene, 'BuildingInterior');
    assert.equal(loaded.activeInteriorId, 'interior.willow_cupcakery');
    assert.deepEqual(loaded.interiorReturn, { scene: 'MainStreet', x: 760, y: 380 });
});

test('character product panels require an active quest when a quest is associated', () => {
    assert.equal(canLaunchCharacterMinigame(true, false, true, false), false);
    assert.equal(canLaunchCharacterMinigame(true, true, true, false), true);
    assert.equal(canLaunchCharacterMinigame(true, true, true, true), false);
    assert.equal(canLaunchCharacterMinigame(false, false, true, false), true);
});

test('Festival Grounds content keeps the cinematic, arcade, and unlock contracts', () => {
        assert.equal(FESTIVAL_CINEMATIC_LINES.length, 6);
        assert.ok(FESTIVAL_CINEMATIC_LINES.at(-1).text.includes('A community isn\'t made stronger'));
        assert.deepEqual(FESTIVAL_ARCADE_DEFINITIONS.map((game) => game.id), [
            'target_toss', 'cupcake_catch', 'memory_match', 'mobi_dash'
        ]);
        assert.equal(FESTIVAL_ARCADE_DEFINITIONS[0].unlockFlag, 'festival_access');
        assert.equal(FESTIVAL_ARCADE_DEFINITIONS[1].unlockFlag, 'world.nina_expanded_complete');
        assert.equal(FESTIVAL_ARCADE_DEFINITIONS[2].unlockFlag, 'world.theo_sprocket_complete');
        assert.equal(FESTIVAL_ARCADE_DEFINITIONS[3].unlockFlag, 'world.milo_presence_complete');
    });

    test('festival scores and medals persist without affecting connection state', () => {
        const state = createInitialGameState();
        const events = new GameEventBus();
        const session = new (require('../.test-build/game/state/GameSession.js').GameSession)();
        session.state = state;
        session.recordFestivalScore('target_toss', 3, 'gold');
        session.recordFestivalScore('target_toss', 1, 'bronze');
        assert.equal(session.state.festivalBestScores.target_toss, 3);
        assert.equal(session.state.festivalMedals.target_toss, 'gold');
        assert.equal(session.state.connections.supports, false);
    });

test('canonical community role labels preserve the existing mode identifiers', () => {
    assert.deepEqual(COMMUNITY_ROLE_LABELS, {
        supports: 'Local Supporters',
        businesses: 'Local Businesses',
        banks: 'Community Banks',
        partnerships: 'Community Partners'
    });
    assert.deepEqual(Object.keys(createInitialGameState().connections), [
        'supports', 'businesses', 'banks', 'partnerships'
    ]);
});

test('Townica category hierarchy filters fictional businesses into directory results', () => {
    assert.ok(TOWNICA_CATEGORIES.find((category) => category.id === 'food').categories.includes('bakeries'));
    assert.deepEqual(filterTownicaBusinesses('bakeries').map((business) => business.name), [
        'Willow Cupcakery', 'Honeycomb Bakeshop'
    ]);
    assert.deepEqual(filterTownicaBusinesses('florists').map((business) => business.name), ['Petal & Pine']);
});

test('Data Diamonds report navigation gates the conclusion until all cards are explored', () => {
    assert.equal(MARKET_MAKEUP_GEOGRAPHY, 'Main Street');
    assert.equal(getMarketReportProgress(['population', 'households']).readyForConclusion, false);
    assert.deepEqual(MARKET_MAKEUP_CARDS.map((card) => card.id), ['population', 'households', 'spending']);
    assert.deepEqual(getMarketReportProgress(MARKET_MAKEUP_CARDS.map((card) => card.id)), {
        revealedCount: 3, readyForConclusion: true
    });
});

test('Commercial Prospecting filters geography, industry, size, and ownership', () => {
    const filtered = filterProspectBusinesses(PROSPECT_BUSINESSES, {
        ...DEFAULT_PROSPECT_FILTERS,
        geography: 'ACC Town', industry: 'Retail', size: 'small', independent: 'independent'
    });
    assert.deepEqual(filtered.map((business) => business.name), ['Petal & Pine']);
    assert.deepEqual(filterProspectBusinesses(PROSPECT_BUSINESSES, {
        ...DEFAULT_PROSPECT_FILTERS, geography: 'Neighboring Area', independent: 'chain'
    }).map((business) => business.name), ['Northbank Market']);
});

test('Giving Stories selects the fictional Riverside Community Garden story', () => {
    assert.deepEqual(GIVING_STORIES.map((story) => story.title), [
        'A Sweet Surprise for Our Neighbors', 'Growing Something Beautiful', 'Helping Hands on Main Street'
    ]);
    assert.equal(findGardenStory('story.petal_pine').business, 'Petal & Pine');
    assert.equal(findGardenStory('story.willow'), undefined);
});

test('product challenge retry and cancellation do not complete the quest; success does', () => {
    const state = createInitialGameState('mode.full');
    const events = new GameEventBus();
    const content = require('../.test-build/game/content/GameContent.js');
    const quests = new QuestEngine(content.PHASE2_QUESTS, state, events);
    assert.equal(quests.start('quest.supports'), true);

    events.emit({ type: 'minigame_completed', minigameId: 'minigame.townica_categories', result: 'retry' });
    events.emit({ type: 'minigame_completed', minigameId: 'minigame.townica_categories', result: 'cancelled' });
    assert.equal(quests.status('quest.supports'), 'active');
    assert.equal(state.connections.supports, false);

    events.emit({ type: 'minigame_completed', minigameId: 'minigame.townica_categories', result: 'success' });
    assert.equal(quests.status('quest.supports'), 'completed');
    assert.equal(state.connections.supports, true);
});

test('festival discoveries persist independently of arcade scores', () => {
    const state = createInitialGameState();
    state.festivalAccess = true;
    state.festivalDiscoveries['character.nina'] = true;
    WorldSave.storeState(state);
    const loaded = WorldSave.loadState();
    assert.equal(loaded.festivalAccess, true);
    assert.equal(loaded.festivalDiscoveries['character.nina'], true);
    assert.deepEqual(loaded.festivalBestScores, {});
});

test('development festival access is session-only and does not change story flags', () => {
    const { GameSession } = require('../.test-build/game/state/GameSession.js');
    const session = new GameSession();
    session.resetMode('mode.supports');
    assert.equal(session.state.festivalAccess, false);
    session.enableDevelopmentFestival();
    assert.equal(session.isDevelopmentFestivalAccessEnabled(), true);
    assert.equal(session.state.festivalAccess, false);
    session.state.festivalBestScores.target_toss = 99;
    session.resetDevelopmentArcade();
    assert.deepEqual(session.state.festivalBestScores, {});
    assert.equal(session.state.connections.supports, false);
});