const test = require('node:test');
const assert = require('node:assert/strict');

const { createInitialGameState, migrateGameState } = require('../.test-build/game/state/GameState.js');
const {
    ALL_TOOLS, CONTENT_PACKAGES, PHASE2_CONVERSATIONS, PHASE2_MINIGAMES, TEST_CHARACTER, TEST_CONVERSATION,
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
const { COMMUNITY_ROLE_LABELS } = require('../.test-build/game/content/CommunityTerminology.js');
const {
    DEFAULT_PROSPECT_FILTERS, filterProspectBusinesses, filterTownicaBusinesses,
    findGardenStory, getMarketReportProgress, GIVING_STORIES, MARKET_MAKEUP_CARDS,
    MARKET_MAKEUP_GEOGRAPHY,
    PROSPECT_BUSINESSES, TOWNICA_CATEGORIES
} = require('../.test-build/game/content/ProductExperienceContent.js');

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

test('a focused journey completes only its selected borough and does not unlock the festival', () => {
    const state = createInitialGameState('mode.supports');
    const events = new GameEventBus();
    const content = require('../.test-build/game/content/GameContent.js');
    const quests = new QuestEngine(content.PHASE2_QUESTS, state, events);
    assert.equal(quests.start('quest.businesses'), false);
    assert.equal(quests.status('quest.businesses'), 'locked');
    assert.equal(quests.start('quest.supports'), true);
    events.emit({ type: 'minigame_completed', minigameId: 'minigame.townica_categories', result: 'success' });

    assert.equal(state.connections.supports, true);
    assert.equal(state.connections.businesses, false);
    assert.equal(state.connections.banks, false);
    assert.equal(state.connections.partnerships, false);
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