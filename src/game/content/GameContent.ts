import type { GameEvent } from '../systems/GameEvents';
import { WORLD_SCENES, type SceneKey } from '../state/WorldMap';
import { COMMUNITY_ROLE_LABELS } from './CommunityTerminology';
import { PHASE3_CONTENT_PACKAGE } from './Phase3Content';

export type BoroughId = 'Riverside' | 'MainStreet' | 'FinancialDistrict' | 'CivicGardens';

export interface LocationDefinition {
    id: string;
    sceneId: SceneKey;
    displayName: string;
    boroughId?: BoroughId;
    color?: string;
}

export type ObjectiveType =
    | 'talk_to_character'
    | 'visit_location'
    | 'interact_object'
    | 'dialogue_choice'
    | 'select_tool'
    | 'complete_minigame'
    | 'discover_location'
    | 'obtain_item'
    | 'complete_quest';

export interface QuestObjectiveDefinition {
    id: string;
    type: ObjectiveType;
    targetId: string;
    description: string;
}

export interface CharacterDefinition {
    id: string;
    displayName: string;
    description?: string;
    assetStatus: 'placeholder' | 'provisional' | 'approved' | 'missing';
    assetRef: string | null;
    displayWidth?: number;
    displayHeight?: number;
    locationId: string;
    x: number;
    y: number;
    stationary: true;
    interactionLabel: string;
    conversationId?: string;
    minigameId?: string;
    minigameReadyFlag?: string;
    minigameCompleteFlag?: string;
    bonusQuestId?: string;
    bonusMinigameId?: string;
    bonusMinigameReadyFlag?: string;
    bonusMinigameCompleteFlag?: string;
    locationOverrides?: Record<string, { x: number; y: number }>;
    locationOverrideFlags?: Record<string, string>;
    hideWhenWorldFlag?: string;
    visibility?: { type: 'world_flag' | 'quest_completed'; id: string };
}

export interface QuestDefinition {
    id: string;
    title: string;
    description: string;
    type: 'main' | 'supporting' | 'optional';
    startingLocationId: string;
    characterIds: string[];
    prerequisites: string[];
    objectives: QuestObjectiveDefinition[];
    rewardIds: string[];
    unlockIds: string[];
    boroughId?: BoroughId;
    festivalMainQuest?: boolean;
    testContent?: boolean;
}

export interface DialogueCondition {
    type: 'quest_completed' | 'quest_active' | 'quest_available' | 'world_flag' | 'tool_selected';
    id: string;
}

export type DialogueEffect =
    | { type: 'start_quest'; questId: string }
    | { type: 'start_mode_quest' }
    | { type: 'set_world_flag'; flagId: string; value: boolean }
    | { type: 'unlock_discovery'; discoveryId: string };

export interface DialogueChoice {
    id: string;
    text: string;
    conditions?: DialogueCondition[];
    effects?: DialogueEffect[];
    nextNodeId?: string;
    close?: boolean;
}

export interface DialogueNode {
    id: string;
    characterId: string;
    text: string;
    conditions?: DialogueCondition[];
    choices: DialogueChoice[];
}

export interface ConversationDefinition {
    id: string;
    startNodeId: string;
    nodes: Record<string, DialogueNode>;
    testContent?: boolean;
}

export interface ToolModeDefinition {
    id: string;
    displayName: string;
    placeholder: true;
    unlockFlag?: string;
}

export interface ToolDefinition {
    id: string;
    displayName: string;
    assetStatus: 'placeholder' | 'approved' | 'missing';
    assetRef: string | null;
    description: string;
    modes: ToolModeDefinition[];
}

export interface MinigameDefinition {
    id: string;
    displayName: string;
    compatibleToolIds?: string[];
    testContent?: boolean;
}

export interface CategoryMinigameDefinition extends MinigameDefinition {
    prompt: string;
    choices: { id: string; label: string }[];
    expectedChoiceId: string;
    compatibleToolIds?: string[];
    testContent?: boolean;
}

export interface AchievementDefinition {
    id: string;
    name: string;
    description: string;
    eventType: GameEvent['type'];
    targetId: string;
    testContent?: boolean;
}

export interface DiscoveryDefinition {
    id: string;
    locationId: string;
    worldFlag?: string;
    testContent?: boolean;
}

export interface FestivalContributionDefinition {
    id: string;
    boroughId: BoroughId;
    questId: string;
    worldFlag: string;
}

export interface WorldObjectDefinition {
    id: string;
    sceneId: SceneKey;
    assetStatus: 'placeholder' | 'approved' | 'missing';
    assetRef: string | null;
    x: number;
    y: number;
    interactionId?: string;
    visibility?: { type: 'world_flag' | 'quest_completed'; id: string };
    collides?: boolean;
    testContent?: boolean;
}

export interface ContentPackage {
    id: string;
    locations: LocationDefinition[];
    characters: CharacterDefinition[];
    quests: QuestDefinition[];
    conversations: ConversationDefinition[];
    tools: ToolDefinition[];
    minigames: MinigameDefinition[];
    worldObjects: WorldObjectDefinition[];
    achievements: AchievementDefinition[];
    discoveries: DiscoveryDefinition[];
    festivalContributions: FestivalContributionDefinition[];
}

const placeholderMode = (id: string, displayName: string) => ({
    id, displayName, placeholder: true as const
});

export const TOOLS: ToolDefinition[] = [
    { id: 'tool.townica', displayName: 'Townica', assetStatus: 'missing', assetRef: null, description: 'Local discovery tool family; product functions are represented only by approved or clearly fictional scenarios.', modes: [placeholderMode('townica.discovery', 'Discovery'), placeholderMode('townica.free', 'Free'), placeholderMode('townica.max', 'MAX')] },
    { id: 'tool.sprocket', displayName: 'Sprocket', assetStatus: 'missing', assetRef: null, description: 'Five-component placeholder model. Component functionality awaits approved content.', modes: [placeholderMode('sprocket.placeholder', 'Components')] },
    { id: 'tool.data_diamonds', displayName: 'Data Diamonds', assetStatus: 'missing', assetRef: null, description: 'Market intelligence and report placeholder. Approved functions pending.', modes: [placeholderMode('data_diamonds.market_review', 'Market Review')] },
    { id: 'tool.viziwebs', displayName: 'Viziwebs', assetStatus: 'missing', assetRef: null, description: 'Website-related context placeholder. No site-building function is implemented.', modes: [placeholderMode('mode.viziwebs.placeholder', 'Website context')] },
    { id: 'tool.giving_stories', displayName: 'Giving Stories', assetStatus: 'missing', assetRef: null, description: 'Community-support story placeholder. Approved functions pending.', modes: [placeholderMode('giving_stories.community_stories', 'Community Stories')] }
];

export const WORLD_LOCATIONS: LocationDefinition[] = [
    { id: 'location.town_square', sceneId: 'TownSquare', displayName: 'Town Square' },
    { id: 'location.town_hall', sceneId: 'TownHall', displayName: 'Town Hall' },
    { id: 'location.riverside', sceneId: 'Riverside', displayName: 'Riverside', boroughId: 'Riverside', color: '#35AFC8' },
    { id: 'location.main_street', sceneId: 'MainStreet', displayName: 'Main Street', boroughId: 'MainStreet', color: '#D41E3D' },
    { id: 'location.financial_district', sceneId: 'FinancialDistrict', displayName: 'Harbor Community Bank', boroughId: 'FinancialDistrict', color: '#693EB0' },
    { id: 'location.civic_gardens', sceneId: 'CivicGardens', displayName: 'Civic Gardens', boroughId: 'CivicGardens', color: '#F3BE38' }
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
    {
        id: 'achievement.test.first_activity', name: '[TEST] Helpful hands',
        description: 'Complete the category sorter test activity.',
        eventType: 'quest_completed', targetId: 'quest.test.category_sort', testContent: true
    },
    {
        id: 'achievement.test.first_discovery', name: '[TEST] Curious explorer',
        description: 'Unlock the sample discovery.',
        eventType: 'discovery_unlocked', targetId: 'discovery.test.corner', testContent: true
    },
    {
        id: 'achievement.festival_celebration', name: 'Community Festival',
        description: 'Take part in the completed community festival.',
        eventType: 'world_flag_changed', targetId: 'festival_unlocked'
    }
];

export const TEST_CHARACTER: CharacterDefinition = {
    id: 'character.test.helper',
    displayName: 'TEST VOLUNTEER',
    assetStatus: 'placeholder',
    assetRef: null,
    locationId: 'location.town_square',
    x: 500,
    y: 492,
    stationary: true,
    interactionLabel: '[TEST] Festival helper',
    conversationId: 'conversation.test.festival_helper'
};

export const TEST_CONVERSATION: ConversationDefinition = {
    id: 'conversation.test.festival_helper',
    startNodeId: 'node.test.intro',
    testContent: true,
    nodes: {
        'node.test.intro': {
            id: 'node.test.intro', characterId: 'character.test.helper',
            text: '[TEST CONTENT] I am sorting ideas for a pretend neighborhood gathering. Want to help with a tiny matching activity?',
            choices: [
                {
                    id: 'choice.test.accept', text: 'I can help.',
                    conditions: [{ type: 'quest_active', id: 'quest.test.category_sort' }],
                    nextNodeId: 'node.test.already_helping'
                },
                {
                    id: 'choice.test.start', text: 'Sure, let us try it.',
                    conditions: [{ type: 'quest_available', id: 'quest.test.category_sort' }],
                    effects: [{ type: 'start_quest', questId: 'quest.test.category_sort' }],
                    nextNodeId: 'node.test.tool_prompt'
                },
                { id: 'choice.test.not_now', text: 'Maybe later.', close: true }
            ]
        },
        'node.test.tool_prompt': {
            id: 'node.test.tool_prompt', characterId: 'character.test.helper',
            text: '[TEST CONTENT] First, choose any placeholder device with I. Then use E at the matching table.',
            choices: [{ id: 'choice.test.close_prompt', text: 'Got it.', close: true }]
        },
        'node.test.already_helping': {
            id: 'node.test.already_helping', characterId: 'character.test.helper',
            text: '[TEST CONTENT] Your activity is in progress. The matching table is nearby.',
            choices: [{ id: 'choice.test.close_active', text: 'I will take a look.', close: true }]
        },
        'node.test.after_done': {
            id: 'node.test.after_done', characterId: 'character.test.helper',
            text: '[TEST CONTENT] Thanks for trying the activity. This conversation is only a systems fixture.',
            conditions: [{ type: 'quest_completed', id: 'quest.test.category_sort' }],
            choices: [{ id: 'choice.test.done', text: 'See you around.', close: true }]
        }
    }
};

export const TEST_QUEST: QuestDefinition = {
    id: 'quest.test.category_sort',
    title: '[TEST] Festival idea sorter',
    description: 'Exercise tool selection and minigame completion with fictional category data.',
    type: 'optional',
    startingLocationId: 'location.town_square',
    characterIds: ['character.test.helper'],
    prerequisites: [],
    objectives: [
        {
            id: 'objective.test.choose_tool', type: 'select_tool', targetId: '*',
            description: 'Choose any placeholder device with I.'
        },
        {
            id: 'objective.test.match_categories', type: 'complete_minigame',
            targetId: 'minigame.test.category_match', description: 'Complete the category matching activity.'
        }
    ],
    rewardIds: ['achievement.test.first_activity'],
    unlockIds: ['world.test_activity_complete'],
    testContent: true
};

export const TEST_MINIGAME: CategoryMinigameDefinition = {
    id: 'minigame.test.category_match',
    displayName: '[TEST] Category match',
    prompt: '[TEST CONTENT] Which card belongs with a neighborhood gathering?',
    choices: [
        { id: 'choice.test.gathering', label: 'Shared picnic' },
        { id: 'choice.test.account', label: 'Account statement' },
        { id: 'choice.test.route', label: 'Bus timetable' }
    ],
    expectedChoiceId: 'choice.test.gathering',
    testContent: true
};

const CORE_CONTENT_PACKAGE: ContentPackage = {
    id: 'content.world.core',
    locations: WORLD_LOCATIONS,
    characters: [],
    quests: [],
    conversations: [],
    tools: TOOLS,
    minigames: [],
    worldObjects: [
        {
            id: 'object.festival.decorations', sceneId: 'TownSquare',
            assetStatus: 'placeholder', assetRef: null, x: 800, y: 390,
            visibility: { type: 'world_flag', id: 'festival_unlocked' }
        }
    ],
    achievements: [ACHIEVEMENTS[2]],
    discoveries: [],
    festivalContributions: []
};

export const PHASE2_CHARACTERS: CharacterDefinition[] = [
    { id: 'character.mayor', displayName: 'Mayor Marlowe', description: 'Mayor of ACC Town and host of the first Community Festival.', assetStatus: 'provisional', assetRef: 'assets/characters/character.mayor.png', locationId: 'location.town_square', x: 1000, y: 500, stationary: true, interactionLabel: 'Mayor Marlowe', conversationId: 'conversation.mayor' },
    { id: 'character.eleanor', displayName: 'Eleanor Whitcomb', description: 'A Riverside resident looking for a local bakery.', assetStatus: 'provisional', assetRef: 'assets/characters/character.eleanor.png', locationId: 'location.riverside', x: 650, y: 560, stationary: true, interactionLabel: 'Eleanor Whitcomb', conversationId: 'conversation.eleanor', minigameId: 'minigame.townica_categories', minigameReadyFlag: 'world.phase2.townica_ready' },
    { id: 'character.nina', displayName: 'Nina Parker', description: 'Owner of Willow Cupcakery, exploring customer interest in business websites.', assetStatus: 'provisional', assetRef: 'assets/characters/character.nina.png', locationId: 'location.willow_cupcakery', x: 480, y: 360, stationary: true, interactionLabel: 'Nina Parker', conversationId: 'conversation.nina', minigameId: 'minigame.market_evidence', minigameReadyFlag: 'world.phase2.market_ready' },
    { id: 'character.devon', displayName: 'Devon Brooks', description: 'President of Harbor Community Bank.', assetStatus: 'provisional', assetRef: 'assets/characters/character.devon.png', locationId: 'location.financial_district', x: 820, y: 340, stationary: true, interactionLabel: 'Devon Brooks', conversationId: 'conversation.devon', minigameId: 'minigame.prospect_match', minigameReadyFlag: 'world.phase2.prospect_ready', bonusQuestId: 'quest.bonus.banks', bonusMinigameId: 'minigame.bonus.banks.relationship_prospect', bonusMinigameReadyFlag: 'world.bonus.banks.analysis_complete', bonusMinigameCompleteFlag: 'world.bonus.banks.complete' },
    { id: 'character.sarah', displayName: 'Sarah Vale', description: 'Director of the Chamber of Commerce.', assetStatus: 'provisional', assetRef: 'assets/characters/character.sarah.png', locationId: 'location.chamber_house', x: 500, y: 350, stationary: true, interactionLabel: 'Sarah Vale', conversationId: 'conversation.sarah', minigameId: 'minigame.festival_match', minigameReadyFlag: 'world.phase2.festival_match_ready' },
    { id: 'character.grace', displayName: 'Grace Willow', description: 'A nonprofit organizer who shares stories of community contributions.', assetStatus: 'provisional', assetRef: 'assets/characters/character.grace.png', locationId: 'location.giving_house', x: 500, y: 440, stationary: true, interactionLabel: 'Grace Willow', conversationId: 'conversation.grace', bonusQuestId: 'quest.bonus.partnerships', bonusMinigameId: 'minigame.bonus.partnerships.giving_story', bonusMinigameReadyFlag: 'world.bonus.partnerships.data_complete', bonusMinigameCompleteFlag: 'world.bonus.partnerships.complete' }
];

export const PHASE2_MINIGAMES: MinigameDefinition[] = [
    { id: 'minigame.townica_categories', displayName: 'Townica Local Business Directory', compatibleToolIds: ['tool.townica'] },
    { id: 'minigame.market_evidence', displayName: 'Data Diamonds Market Make-Up', compatibleToolIds: ['tool.data_diamonds'] },
    { id: 'minigame.prospect_match', displayName: 'Commercial Prospecting Report' },
    { id: 'minigame.festival_match', displayName: 'Giving Stories', compatibleToolIds: ['tool.giving_stories'] }
];

export const PHASE2_QUESTS: QuestDefinition[] = [
    { id: 'quest.festival', title: 'Community Connection', description: 'Help each neighborhood make one connection, then return to the Mayor.', type: 'main', startingLocationId: 'location.town_square', characterIds: ['character.mayor'], prerequisites: [], objectives: [
        { id: 'objective.supports', type: 'complete_quest', targetId: 'quest.supports', description: `Connect with ${COMMUNITY_ROLE_LABELS.supports} in Riverside.` },
        { id: 'objective.businesses', type: 'complete_quest', targetId: 'quest.businesses', description: `Connect with ${COMMUNITY_ROLE_LABELS.businesses} on Main Street.` },
        { id: 'objective.banks', type: 'complete_quest', targetId: 'quest.banks', description: `Connect with ${COMMUNITY_ROLE_LABELS.banks} in the Financial District.` },
        { id: 'objective.partnerships', type: 'complete_quest', targetId: 'quest.partnerships', description: `Connect with ${COMMUNITY_ROLE_LABELS.partnerships} in Civic Gardens.` }
    ], rewardIds: ['world.festival_ready'], unlockIds: ['world.festival_ready'], festivalMainQuest: true, boroughId: 'Riverside' },
    { id: 'quest.supports', title: `Riverside / ${COMMUNITY_ROLE_LABELS.supports}`, description: `Help Eleanor connect with ${COMMUNITY_ROLE_LABELS.supports} by finding a local bakery.`, type: 'main', startingLocationId: 'location.riverside', characterIds: ['character.eleanor'], prerequisites: [], objectives: [{ id: 'objective.supports.minigame', type: 'complete_minigame', targetId: 'minigame.townica_categories', description: `Use Townica to help a neighbor discover a local business.` }], rewardIds: ['world.connection.supports'], unlockIds: ['connection.supports'], festivalMainQuest: false, boroughId: 'Riverside' },
    { id: 'quest.businesses', title: `Main Street / ${COMMUNITY_ROLE_LABELS.businesses}`, description: `Help Nina explore the market around ${COMMUNITY_ROLE_LABELS.businesses} before deciding how to respond to customer website interest.`, type: 'main', startingLocationId: 'location.main_street', characterIds: ['character.nina'], prerequisites: [], objectives: [{ id: 'objective.businesses.minigame', type: 'complete_minigame', targetId: 'minigame.market_evidence', description: 'Review fictional market context about customer interest in business websites and choose a cautious next step.' }], rewardIds: ['world.connection.businesses'], unlockIds: ['connection.businesses'], festivalMainQuest: false, boroughId: 'MainStreet' },
    { id: 'quest.banks', title: `Financial District / ${COMMUNITY_ROLE_LABELS.banks}`, description: `Help Devon introduce ${COMMUNITY_ROLE_LABELS.banks} to a potential business prospect.`, type: 'main', startingLocationId: 'location.financial_district', characterIds: ['character.devon'], prerequisites: [], objectives: [{ id: 'objective.banks.minigame', type: 'complete_minigame', targetId: 'minigame.prospect_match', description: 'Identify Willow Cupcakery as a lead worth a conversation.' }], rewardIds: ['world.connection.banks'], unlockIds: ['connection.banks'], festivalMainQuest: false, boroughId: 'FinancialDistrict' },
    { id: 'quest.partnerships', title: `Civic Gardens / ${COMMUNITY_ROLE_LABELS.partnerships}`, description: `Help Sarah and Grace connect ${COMMUNITY_ROLE_LABELS.partnerships} through a community story.`, type: 'main', startingLocationId: 'location.civic_gardens', characterIds: ['character.sarah', 'character.grace'], prerequisites: [], objectives: [{ id: 'objective.partnerships.minigame', type: 'complete_minigame', targetId: 'minigame.festival_match', description: 'Find the Riverside Community Garden story and present it to Sarah and Grace.' }], rewardIds: ['world.connection.partnerships'], unlockIds: ['connection.partnerships'], festivalMainQuest: false, boroughId: 'CivicGardens' }
];

export const PHASE2_CONVERSATIONS: ConversationDefinition[] = [
    {
        id: 'conversation.mayor', startNodeId: 'node.mayor.intro',
        nodes: {
            'node.mayor.intro': { id: 'node.mayor.intro', characterId: 'character.mayor', text: `MOBI! Let's bring ${COMMUNITY_ROLE_LABELS.supports}, ${COMMUNITY_ROLE_LABELS.businesses}, ${COMMUNITY_ROLE_LABELS.banks}, and ${COMMUNITY_ROLE_LABELS.partnerships} together for our first Community Festival!`, choices: [
                { id: 'choice.mayor.start', text: "Let's do it!", effects: [{ type: 'start_mode_quest' }, { type: 'set_world_flag', flagId: 'world.mayor_intro_seen', value: true }], close: true },
                { id: 'choice.mayor.how', text: 'How does it work?', nextNodeId: 'node.mayor.how' }
            ] },
            'node.mayor.how': { id: 'node.mayor.how', characterId: 'character.mayor', text: 'Follow the colored paths. Help someone in each neighborhood, then come back to me!', choices: [{ id: 'choice.mayor.start_after_help', text: "Let's do it!", effects: [{ type: 'start_mode_quest' }, { type: 'set_world_flag', flagId: 'world.mayor_intro_seen', value: true }], close: true }] },
            'node.mayor.finale': { id: 'node.mayor.finale', characterId: 'character.mayor', text: `MOBI, look what you've helped us build! ${COMMUNITY_ROLE_LABELS.supports}, ${COMMUNITY_ROLE_LABELS.businesses}, ${COMMUNITY_ROLE_LABELS.banks}, and ${COMMUNITY_ROLE_LABELS.partnerships} came together. Four community roles. One stronger community.`, conditions: [{ type: 'world_flag', id: 'world.festival_ready' }], choices: [{ id: 'choice.mayor.celebrate', text: 'Celebrate!', effects: [{ type: 'set_world_flag', flagId: 'world.phase2.victory_shown', value: true }], close: true }] }
        }
    },
    {
        id: 'conversation.eleanor', startNodeId: 'node.eleanor.intro',
        nodes: {
            'node.eleanor.intro': { id: 'node.eleanor.intro', characterId: 'character.eleanor', text: "My granddaughter's birthday is coming up. I'd love a local place with special cupcakes, but I don't know all the new shops.", choices: [
                { id: 'choice.eleanor.discover', text: "Let's discover a local bakery.", effects: [{ type: 'start_quest', questId: 'quest.supports' }, { type: 'set_world_flag', flagId: 'world.phase2.townica_ready', value: true }], close: true },
                { id: 'choice.eleanor.needs', text: "Let's ask what she needs.", nextNodeId: 'node.eleanor.hint' }
            ] },
            'node.eleanor.hint': { id: 'node.eleanor.hint', characterId: 'character.eleanor', text: 'A local bakery with something fun for kids!', choices: [{ id: 'choice.eleanor.discover_hint', text: "Let's discover a local bakery.", effects: [{ type: 'start_quest', questId: 'quest.supports' }, { type: 'set_world_flag', flagId: 'world.phase2.townica_ready', value: true }], close: true }] },
            'node.eleanor.after': { id: 'node.eleanor.after', characterId: 'character.eleanor', text: "Willow Cupcakery! That's perfect. I'll stop by and support Nina's shop!", conditions: [{ type: 'quest_completed', id: 'quest.supports' }], choices: [{ id: 'choice.eleanor.done', text: 'Keep exploring.', close: true }] }
        }
    },
    {
        id: 'conversation.nina', startNodeId: 'node.nina.intro',
        nodes: {
            'node.nina.intro': { id: 'node.nina.intro', characterId: 'character.nina', text: 'Eleanor just found us! Some customers ask whether we have a website before visiting. I want to understand the market before deciding what to do.', choices: [
                { id: 'choice.nina.market', text: "Let's review fictional market information.", effects: [{ type: 'start_quest', questId: 'quest.businesses' }, { type: 'set_world_flag', flagId: 'world.phase2.market_ready', value: true }], close: true },
                { id: 'choice.nina.question', text: "What's your question?", nextNodeId: 'node.nina.hint' }
            ] },
            'node.nina.hint': { id: 'node.nina.hint', characterId: 'character.nina', text: 'Can fictional market information help me understand customer interest in business websites?', choices: [{ id: 'choice.nina.market_hint', text: "Let's review fictional market information.", effects: [{ type: 'start_quest', questId: 'quest.businesses' }, { type: 'set_world_flag', flagId: 'world.phase2.market_ready', value: true }], close: true }] },
            'node.nina.after': { id: 'node.nina.after', characterId: 'character.nina', text: 'Eleanor’s visit brought a new customer question to my attention. The fictional market context gives me something to investigate; it does not guarantee a result.', conditions: [{ type: 'quest_completed', id: 'quest.businesses' }], choices: [{ id: 'choice.nina.done', text: 'Keep exploring.', close: true }] }
        }
    },
    {
        id: 'conversation.devon', startNodeId: 'node.devon.intro',
        nodes: {
            'node.devon.intro': { id: 'node.devon.intro', characterId: 'character.devon', text: `I’m President of Harbor Community Bank. We want to build relationships with ${COMMUNITY_ROLE_LABELS.businesses}. Can you help identify a potential prospect?`, choices: [
                { id: 'choice.devon.prospect', text: 'Identify a fictional prospect.', effects: [{ type: 'start_quest', questId: 'quest.banks' }, { type: 'set_world_flag', flagId: 'world.phase2.prospect_ready', value: true }], close: true }
            ] },
            'node.devon.bonus_complete': { id: 'node.devon.bonus_complete', characterId: 'character.devon', text: 'Willow Cupcakery may be worth a relationship conversation. This fictional record is not a credit decision, approval, or guarantee.', conditions: [{ type: 'quest_completed', id: 'quest.bonus.banks' }], choices: [{ id: 'choice.devon.bonus_complete', text: 'Keep the distinction clear.', close: true }] },
            'node.devon.after': { id: 'node.devon.after', characterId: 'character.devon', text: `Nina’s business looks worth getting to know. I’ll introduce her to ${COMMUNITY_ROLE_LABELS.banks} and share Sprocket as a resource for structuring an owner interview.`, conditions: [{ type: 'quest_completed', id: 'quest.banks' }], choices: [{ id: 'choice.devon.done', text: 'Keep exploring.', close: true }] }
        }
    },
    {
        id: 'conversation.sarah', startNodeId: 'node.sarah.intro',
        nodes: {
            'node.sarah.intro': { id: 'node.sarah.intro', characterId: 'character.sarah', text: 'I direct the Chamber of Commerce. Let’s bring local businesses and community groups together for the festival.', choices: [
                { id: 'choice.sarah.match', text: 'Explore local community stories.', effects: [{ type: 'start_quest', questId: 'quest.partnerships' }, { type: 'set_world_flag', flagId: 'world.phase2.festival_match_ready', value: true }], close: true },
                { id: 'choice.sarah.directory', text: 'Review a proposed private Townica directory.', effects: [{ type: 'set_world_flag', flagId: 'world.private_directory_proposal_open', value: true }], nextNodeId: 'node.sarah.directory_proposed' }
            ] },
            'node.sarah.directory_proposed': { id: 'node.sarah.directory_proposed', characterId: 'character.sarah', text: 'A private member directory is a proposal only. The product capability needs confirmation before we treat it as available.', choices: [{ id: 'choice.sarah.directory_close', text: 'Understood.', close: true }] },
            'node.sarah.after': { id: 'node.sarah.after', characterId: 'character.sarah', text: 'The Chamber can welcome Local Businesses and Community Partners into the festival. People can also discover their community contributions through Giving Stories.', conditions: [{ type: 'quest_completed', id: 'quest.partnerships' }], choices: [{ id: 'choice.sarah.done', text: 'Keep exploring.', close: true }] }
        }
    },
    {
        id: 'conversation.grace', startNodeId: 'node.grace.intro',
        nodes: {
            'node.grace.intro': { id: 'node.grace.intro', characterId: 'character.grace', text: 'I use Giving Stories to help people discover businesses that support community initiatives.', choices: [{ id: 'choice.grace.stories', text: 'Explore the community stories.', effects: [{ type: 'set_world_flag', flagId: 'world.phase2.festival_match_ready', value: true }], close: true }] },
            'node.grace.bonus_complete': { id: 'node.grace.bonus_complete', characterId: 'character.grace', text: 'Kai’s project now connects local interview context, illustrative market questions, and a community story. The pieces support further conversation without claiming an outcome.', conditions: [{ type: 'quest_completed', id: 'quest.bonus.partnerships' }], choices: [{ id: 'choice.grace.bonus_complete', text: 'The project is connected.', close: true }] },
            'node.grace.after': { id: 'node.grace.after', characterId: 'character.grace', text: 'Petal & Pine’s Growing Something Beautiful story shows how a business supported Riverside Community Garden.', conditions: [{ type: 'quest_completed', id: 'quest.partnerships' }], choices: [{ id: 'choice.grace.done', text: 'Keep exploring.', close: true }] }
        }
    }
];

export const PHASE2_CONTENT_PACKAGE: ContentPackage = {
    id: 'content.community_connection.phase2',
    locations: [],
    characters: PHASE2_CHARACTERS,
    quests: PHASE2_QUESTS,
    conversations: PHASE2_CONVERSATIONS,
    tools: [],
    minigames: PHASE2_MINIGAMES,
    worldObjects: [
        { id: 'object.phase2.festival_flags', sceneId: 'TownSquare', assetStatus: 'placeholder', assetRef: null, x: 800, y: 390, visibility: { type: 'world_flag', id: 'world.festival_ready' } },
        { id: 'object.phase2.supports_connection', sceneId: 'Riverside', assetStatus: 'placeholder', assetRef: null, x: 800, y: 560, visibility: { type: 'world_flag', id: 'connection.supports' } },
        { id: 'object.phase2.businesses_connection', sceneId: 'MainStreet', assetStatus: 'placeholder', assetRef: null, x: 800, y: 560, visibility: { type: 'world_flag', id: 'connection.businesses' } },
        { id: 'object.phase2.banks_connection', sceneId: 'FinancialDistrict', assetStatus: 'placeholder', assetRef: null, x: 800, y: 560, visibility: { type: 'world_flag', id: 'connection.banks' } },
        { id: 'object.phase2.partnerships_connection', sceneId: 'CivicGardens', assetStatus: 'placeholder', assetRef: null, x: 800, y: 560, visibility: { type: 'world_flag', id: 'connection.partnerships' } }
    ],
    achievements: [{ id: 'achievement.community_champion', name: 'Community Champion', description: 'Complete all four community roles and the festival.', eventType: 'world_flag_changed', targetId: 'world.festival_ready' },
        { id: 'achievement.local_discovery_champion', name: `${COMMUNITY_ROLE_LABELS.supports} Champion`, description: `Complete the ${COMMUNITY_ROLE_LABELS.supports} focused journey.`, eventType: 'world_flag_changed', targetId: 'connection.supports' },
        { id: 'achievement.business_growth_champion', name: `${COMMUNITY_ROLE_LABELS.businesses} Champion`, description: `Complete the ${COMMUNITY_ROLE_LABELS.businesses} focused journey.`, eventType: 'world_flag_changed', targetId: 'connection.businesses' },
        { id: 'achievement.community_bank_champion', name: `${COMMUNITY_ROLE_LABELS.banks} Champion`, description: `Complete the ${COMMUNITY_ROLE_LABELS.banks} focused journey.`, eventType: 'world_flag_changed', targetId: 'connection.banks' },
        { id: 'achievement.community_partner_champion', name: `${COMMUNITY_ROLE_LABELS.partnerships} Champion`, description: `Complete the ${COMMUNITY_ROLE_LABELS.partnerships} focused journey.`, eventType: 'world_flag_changed', targetId: 'connection.partnerships' }],
    discoveries: [],
    festivalContributions: [
        { id: 'festival.supports', boroughId: 'Riverside', questId: 'quest.supports', worldFlag: 'connection.supports' },
        { id: 'festival.businesses', boroughId: 'MainStreet', questId: 'quest.businesses', worldFlag: 'connection.businesses' },
        { id: 'festival.banks', boroughId: 'FinancialDistrict', questId: 'quest.banks', worldFlag: 'connection.banks' },
        { id: 'festival.partnerships', boroughId: 'CivicGardens', questId: 'quest.partnerships', worldFlag: 'connection.partnerships' }
    ]
};

export const CONTENT_PACKAGES: ContentPackage[] = [CORE_CONTENT_PACKAGE, PHASE2_CONTENT_PACKAGE, PHASE3_CONTENT_PACKAGE];

export const ALL_QUESTS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.quests);
export const ALL_CONVERSATIONS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.conversations);
export const ALL_CHARACTERS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.characters);
export const ALL_LOCATIONS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.locations);
export const ALL_TOOLS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.tools);
export const ALL_MINIGAMES = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.minigames);
export const ALL_WORLD_OBJECTS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.worldObjects);
export const ALL_ACHIEVEMENTS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.achievements);
export const ALL_DISCOVERIES = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.discoveries);
export const ALL_FESTIVAL_CONTRIBUTIONS = CONTENT_PACKAGES.flatMap((contentPackage) => contentPackage.festivalContributions);

export const BOROUGH_MAIN_QUESTS = {
    Riverside: 'quest.supports',
    MainStreet: 'quest.businesses',
    FinancialDistrict: 'quest.banks',
    CivicGardens: 'quest.partnerships'
} as const;

export const FOCUSED_BONUS_QUESTS = {
    'mode.supports': 'quest.bonus.supports',
    'mode.businesses': 'quest.bonus.businesses',
    'mode.banks': 'quest.bonus.banks',
    'mode.partnerships': 'quest.bonus.partnerships'
} as const;

export function validateContent (
    quests: QuestDefinition[],
    conversations: ConversationDefinition[],
    characters: CharacterDefinition[]
): string[] {
    const errors: string[] = [];
    const questIds = new Set(quests.map((quest) => quest.id));
    const conversationIds = new Set(conversations.map((conversation) => conversation.id));
    const characterIds = new Set(characters.map((character) => character.id));
    if (questIds.size !== quests.length) errors.push('Duplicate quest ID.');
    if (conversationIds.size !== conversations.length) errors.push('Duplicate conversation ID.');
    if (characterIds.size !== characters.length) errors.push('Duplicate character ID.');
    for (const quest of quests) {
        for (const prerequisite of quest.prerequisites) {
            if (!questIds.has(prerequisite)) errors.push(`${quest.id} references missing prerequisite ${prerequisite}.`);
        }
        const objectiveIds = new Set(quest.objectives.map((objective) => objective.id));
        if (objectiveIds.size !== quest.objectives.length) errors.push(`${quest.id} has duplicate objective IDs.`);
    }
    for (const conversation of conversations) {
        if (!conversation.nodes[conversation.startNodeId]) errors.push(`${conversation.id} has a missing start node.`);
        for (const node of Object.values(conversation.nodes)) {
            if (!characterIds.has(node.characterId)) errors.push(`${node.id} references missing character ${node.characterId}.`);
            for (const choice of node.choices) {
                if (choice.nextNodeId && !conversation.nodes[choice.nextNodeId]) {
                    errors.push(`${node.id} references missing node ${choice.nextNodeId}.`);
                }
                for (const effect of choice.effects ?? []) {
                    if (effect.type === 'start_quest' && !questIds.has(effect.questId)) {
                        errors.push(`${choice.id} starts missing quest ${effect.questId}.`);
                    }
                }
            }
        }
    }
    for (const character of characters) {
        if (character.conversationId && !conversationIds.has(character.conversationId)) {
            errors.push(`${character.id} references missing conversation ${character.conversationId}.`);
        }
    }
    return errors;
}

export function validateContentPackages (packages: ContentPackage[]): string[] {
    const errors: string[] = [];
    const all = <T extends { id: string }> (select: (content: ContentPackage) => T[]) =>
        packages.flatMap(select);
    const locations = all((content) => content.locations);
    const characters = all((content) => content.characters);
    const quests = all((content) => content.quests);
    const conversations = all((content) => content.conversations);
    const tools = all((content) => content.tools);
    const minigames = all((content) => content.minigames);
    const worldObjects = all((content) => content.worldObjects);
    const achievements = all((content) => content.achievements);
    const discoveries = all((content) => content.discoveries);
    const questIds = new Set(quests.map((quest) => quest.id));
    const toolIds = new Set(tools.map((tool) => tool.id));
    const conversationIds = new Set(conversations.map((conversation) => conversation.id));

    errors.push(...validateContent(quests, conversations, characters));
    const checkUnique = (label: string, entities: { id: string }[]): void => {
        if (new Set(entities.map((entity) => entity.id)).size !== entities.length) {
            errors.push(`Duplicate ${label} ID across content packages.`);
        }
    };
    checkUnique('location', locations);
    checkUnique('tool', tools);
    checkUnique('minigame', minigames);
    checkUnique('world object', worldObjects);
    checkUnique('achievement', achievements);
    checkUnique('discovery', discoveries);

    for (const location of locations) {
        if (!WORLD_SCENES.includes(location.sceneId)) errors.push(`${location.id} references an unknown scene.`);
    }
    const locationIds = new Set(locations.map((location) => location.id));
    const characterIds = new Set(characters.map((character) => character.id));
    const discoveryIds = new Set(discoveries.map((discovery) => discovery.id));
    for (const character of characters) {
        if (!locationIds.has(character.locationId)) errors.push(`${character.id} references missing location ${character.locationId}.`);
    }
    for (const quest of quests) {
        if (!locationIds.has(quest.startingLocationId)) errors.push(`${quest.id} references missing starting location ${quest.startingLocationId}.`);
        for (const characterId of quest.characterIds) {
            if (!characterIds.has(characterId)) errors.push(`${quest.id} references missing character ${characterId}.`);
        }
    }
    for (const tool of tools) {
        const modeIds = tool.modes.map((mode) => mode.id);
        if (new Set(modeIds).size !== modeIds.length) errors.push(`${tool.id} has duplicate mode IDs.`);
        for (const mode of tool.modes) {
            if (mode.unlockFlag && !mode.unlockFlag.startsWith('world.')) {
                errors.push(`${mode.id} has an invalid unlock flag ID.`);
            }
        }
    }
    for (const minigame of minigames) {
        for (const toolId of minigame.compatibleToolIds ?? []) {
            if (!toolIds.has(toolId)) errors.push(`${minigame.id} references missing tool ${toolId}.`);
        }
    }
    for (const object of worldObjects) {
        if (!WORLD_SCENES.includes(object.sceneId)) errors.push(`${object.id} references an unknown scene.`);
        if (object.interactionId && !minigames.some((minigame) => minigame.id === object.interactionId)
            && !conversationIds.has(object.interactionId)) {
            errors.push(`${object.id} references missing interaction ${object.interactionId}.`);
        }
        if (object.visibility?.type === 'quest_completed' && !questIds.has(object.visibility.id)) {
            errors.push(`${object.id} references missing visibility quest ${object.visibility.id}.`);
        }
    }
    for (const conversation of conversations) {
        for (const node of Object.values(conversation.nodes)) {
            for (const condition of [...(node.conditions ?? []), ...node.choices.flatMap((choice) => choice.conditions ?? [])]) {
                if (condition.type.startsWith('quest_') && !questIds.has(condition.id)) {
                    errors.push(`${node.id} references missing conditional quest ${condition.id}.`);
                }
                if (condition.type === 'tool_selected' && !toolIds.has(condition.id)) {
                    errors.push(`${node.id} references missing conditional tool ${condition.id}.`);
                }
            }
            for (const effect of node.choices.flatMap((choice) => choice.effects ?? [])) {
                if (effect.type === 'unlock_discovery' && !discoveryIds.has(effect.discoveryId)) {
                    errors.push(`${node.id} unlocks missing discovery ${effect.discoveryId}.`);
                }
            }
        }
    }
    for (const contribution of packages.flatMap((content) => content.festivalContributions)) {
        if (!questIds.has(contribution.questId)) errors.push(`${contribution.id} references missing quest ${contribution.questId}.`);
    }
    for (const achievement of achievements) {
        if (achievement.targetId.startsWith('quest.') && !questIds.has(achievement.targetId)) {
            errors.push(`${achievement.id} references missing quest ${achievement.targetId}.`);
        }
    }
    return errors;
}

export type DialogueGameEvent = GameEvent;