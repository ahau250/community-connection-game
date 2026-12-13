import type {
    AchievementDefinition, CharacterDefinition, ContentPackage, ConversationDefinition,
    LocationDefinition, MinigameDefinition
} from './GameContent';
import type { RegionConfig, SceneKey } from '../state/WorldMap';

export interface InteriorDefinition extends RegionConfig {
    id: string;
    roomType: 'bakery' | 'florist' | 'chamber' | 'college' | 'giving_house';
}

export interface WorldInteractionDefinition {
    id: string;
    locationId: string;
    x: number;
    y: number;
    label: string;
    kind: 'enter_interior' | 'set_flag' | 'feedback' | 'scrapbook' | 'start_minigame' | 'open_tool_belt';
    interiorId?: string;
    flagId?: string;
    title?: string;
    text?: string;
    minigameId?: string;
    callbackFlag?: string;
    callbackText?: string;
    memories?: { flagId: string; text: string }[];
    visibleFlag?: string;
}

export const COMMUNITY_BOARD_COPY = 'This board shares local information. Check your Community Journal for current objectives and discoveries.';

export const PHASE3_LOCATIONS: LocationDefinition[] = [
    { id: 'location.willow_cupcakery', sceneId: 'BuildingInterior', displayName: 'Willow Cupcakery' },
    { id: 'location.petal_pine', sceneId: 'BuildingInterior', displayName: 'Petal & Pine Florals' },
    { id: 'location.chamber_house', sceneId: 'BuildingInterior', displayName: 'Chamber House' },
    { id: 'location.community_college', sceneId: 'BuildingInterior', displayName: 'Community College' },
    { id: 'location.giving_house', sceneId: 'BuildingInterior', displayName: 'The Giving House' }
];

const interior = (
    id: string, locationId: string, name: string, subtitle: string,
    ground: number, accent: number, roomType: InteriorDefinition['roomType']
): InteriorDefinition => ({
    id, key: 'BuildingInterior', locationId, name, subtitle, ground, accent,
    roomType, width: 960, height: 640, entrySpawn: 'bottom', exits: []
});

export const BUILDING_INTERIORS: Record<string, InteriorDefinition> = {
    'interior.willow_cupcakery': interior(
        'interior.willow_cupcakery', 'location.willow_cupcakery', 'Willow Cupcakery',
        'Bakery and community counter', 0x806956, 0xd58c64, 'bakery'
    ),
    'interior.petal_pine': interior(
        'interior.petal_pine', 'location.petal_pine', 'Petal & Pine Florals',
        'Florist and garden studio', 0x647550, 0xd5a66f, 'florist'
    ),
    'interior.chamber_house': interior(
        'interior.chamber_house', 'location.chamber_house', 'Chamber House',
        'Community business gathering room', 0x75654f, 0xe2c993, 'chamber'
    ),
    'interior.community_college': interior(
        'interior.community_college', 'location.community_college', 'Community College',
        'Business studies project room', 0x5b6d68, 0x80b5a4, 'college'
    ),
    'interior.giving_house': interior(
        'interior.giving_house', 'location.giving_house', 'The Giving House',
        'Community stories and initiatives', 0x6a7653, 0xe3ce99, 'giving_house'
    )
};

export const PHASE3_CHARACTERS: CharacterDefinition[] = [
    { id: 'character.biscuit', displayName: 'Biscuit', description: 'The Mayor’s small dog.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.town_square', locationOverrides: { 'location.town_hall': { x: 755, y: 500 } }, locationOverrideFlags: { 'location.town_hall': 'world.discovery.biscuit_garden' }, hideWhenWorldFlag: 'world.discovery.biscuit_garden', x: 470, y: 460, stationary: true, interactionLabel: 'Biscuit', conversationId: 'conversation.biscuit' },
    { id: 'character.oliver', displayName: 'Oliver Reed', description: 'A Riverside visitor and local discovery enthusiast.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.riverside', x: 480, y: 540, stationary: true, interactionLabel: 'Oliver Reed', conversationId: 'conversation.oliver' },
    { id: 'character.rosa', displayName: 'Rosa Martinez', description: 'A Riverside resident who shares neighborhood stories.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.riverside', x: 1160, y: 540, stationary: true, interactionLabel: 'Rosa Martinez', conversationId: 'conversation.rosa' },
    { id: 'character.milo', displayName: 'Milo Reyes', description: 'A traveling food-truck operator.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.main_street', locationOverrides: { 'location.town_square': { x: 1110, y: 530 } }, locationOverrideFlags: { 'location.town_square': 'world.festival_ready' }, x: 1120, y: 650, stationary: true, interactionLabel: 'Milo Reyes', conversationId: 'conversation.milo' },
    { id: 'character.amara', displayName: 'Amara Johnson', description: 'Owner of Petal & Pine Florals, considering another location.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.petal_pine', locationOverrides: { 'location.town_square': { x: 560, y: 540 } }, locationOverrideFlags: { 'location.town_square': 'world.festival_ready' }, x: 690, y: 380, stationary: true, interactionLabel: 'Amara Johnson', conversationId: 'conversation.amara', minigameId: 'minigame.competition_clarity', minigameReadyFlag: 'world.amara_market_ready', minigameCompleteFlag: 'world.amara_market_complete' },
    { id: 'character.ella', displayName: 'Ella Morgan', description: 'Welcomes visitors at Harbor Community Bank.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.financial_district', x: 190, y: 340, stationary: true, interactionLabel: 'Ella Morgan', conversationId: 'conversation.ella', minigameId: 'minigame.townica_bank_branches', minigameReadyFlag: 'world.ella_directory_ready', minigameCompleteFlag: 'world.ella_directory_complete' },
    { id: 'character.frank', displayName: 'Frank', description: 'Leads retail banking at Harbor Community Bank.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.financial_district', x: 640, y: 430, stationary: true, interactionLabel: 'Frank', conversationId: 'conversation.frank', minigameId: 'minigame.retail_banking_market', minigameReadyFlag: 'world.frank_report_ready', minigameCompleteFlag: 'world.frank_report_complete' },
    { id: 'character.theo', displayName: 'Professor Theo Wells', description: 'A community college professor guiding a business-owner interview project.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.community_college', locationOverrides: { 'location.town_square': { x: 720, y: 470 } }, locationOverrideFlags: { 'location.town_square': 'world.festival_ready' }, x: 470, y: 330, stationary: true, interactionLabel: 'Professor Theo Wells', conversationId: 'conversation.theo', minigameId: 'minigame.sprocket_components', minigameReadyFlag: 'world.theo_sprocket_ready', minigameCompleteFlag: 'world.theo_sprocket_complete' },
    { id: 'character.kai', displayName: 'Kai Bennett', description: 'A community college business student developing a fusion-food-truck idea.', assetStatus: 'placeholder', assetRef: null, locationId: 'location.community_college', locationOverrides: { 'location.town_square': { x: 820, y: 470 } }, locationOverrideFlags: { 'location.town_square': 'world.festival_ready' }, x: 700, y: 440, stationary: true, interactionLabel: 'Kai Bennett', conversationId: 'conversation.kai' }
];

export const PHASE3_CONVERSATIONS: ConversationDefinition[] = [
    {
        id: 'conversation.biscuit', startNodeId: 'node.biscuit.garden',
        nodes: {
            'node.biscuit.garden': { id: 'node.biscuit.garden', characterId: 'character.biscuit', text: 'Biscuit is resting in the Town Square garden nook.', choices: [{ id: 'choice.biscuit.find', text: 'Make a note of Biscuit’s favorite spot.', effects: [{ type: 'set_world_flag', flagId: 'world.discovery.biscuit_garden', value: true }], close: true }] },
            'node.biscuit.found': { id: 'node.biscuit.found', characterId: 'character.biscuit', text: 'Biscuit has settled into a cozy bed at Town Hall.', conditions: [{ type: 'world_flag', id: 'world.discovery.biscuit_garden' }], choices: [{ id: 'choice.biscuit.home', text: 'Say hello.', close: true }] }
        }
    },
    {
        id: 'conversation.oliver', startNodeId: 'node.oliver.intro',
        nodes: { 'node.oliver.intro': { id: 'node.oliver.intro', characterId: 'character.oliver', text: 'I like finding neighborhood places before I need them. Eleanor is looking for a local bakery.', choices: [{ id: 'choice.oliver.townica', text: 'Townica can help neighbors discover local businesses.', close: true }] } }
    },
    {
        id: 'conversation.rosa', startNodeId: 'node.rosa.intro',
        nodes: { 'node.rosa.intro': { id: 'node.rosa.intro', characterId: 'character.rosa', text: 'The duck plaque at the Riverside overlook always makes me smile. It is one of our small neighborhood discoveries.', choices: [{ id: 'choice.rosa.plaque', text: 'Look for the plaque.', effects: [{ type: 'set_world_flag', flagId: 'world.discovery.duck_plaque', value: true }], close: true }] } }
    },
    {
        id: 'conversation.milo', startNodeId: 'node.milo.intro',
        nodes: {
            'node.milo.intro': { id: 'node.milo.intro', characterId: 'character.milo', text: 'My food truck travels around ACC Town. I want people to find its location and upcoming events.', choices: [
                { id: 'choice.milo.presence', text: 'Preview a fictional location and event listing.', effects: [{ type: 'set_world_flag', flagId: 'world.milo_presence_ready', value: true }], close: true },
                { id: 'choice.milo.interview', text: 'Answer Kai’s interview questions.', conditions: [{ type: 'world_flag', id: 'world.kai_interview_started' }], effects: [{ type: 'set_world_flag', flagId: 'world.kai_interview_complete', value: true }], nextNodeId: 'node.milo.kai_callback' }
            ] },
            'node.milo.kai_callback': { id: 'node.milo.kai_callback', characterId: 'character.milo', text: 'Kai interviewed me for the college project. The Great Fusion Experiment is a fun idea.', conditions: [{ type: 'world_flag', id: 'world.kai_interview_complete' }], choices: [{ id: 'choice.milo.callback', text: 'Wish Kai luck.', close: true }] }
        }
    },
    {
        id: 'conversation.amara', startNodeId: 'node.amara.intro',
            nodes: {
                'node.amara.intro': { id: 'node.amara.intro', characterId: 'character.amara', text: 'Petal & Pine is doing well. I am exploring whether another location might make sense, and I want to compare the surrounding market carefully.', choices: [{ id: 'choice.amara.research', text: 'Review fictional market and competitor context.', effects: [{ type: 'set_world_flag', flagId: 'world.amara_market_ready', value: true }], close: true }] },
                'node.amara.after': { id: 'node.amara.after', characterId: 'character.amara', text: 'I have a few fictional comparison points to investigate. I will not treat them as a guarantee about another location.', conditions: [{ type: 'world_flag', id: 'world.amara_market_complete' }], choices: [{ id: 'choice.amara.done', text: 'Keep exploring.', close: true }] }
            }
    },
    {
        id: 'conversation.ella', startNodeId: 'node.ella.intro',
            nodes: {
                'node.ella.intro': { id: 'node.ella.intro', characterId: 'character.ella', text: 'Welcome to Harbor Community Bank. These placeholder Townica pamphlets show fictional branch listings for this demonstration.', choices: [{ id: 'choice.ella.directory', text: 'Review the fictional branch directory.', effects: [{ type: 'set_world_flag', flagId: 'world.ella_directory_ready', value: true }], close: true }] },
                'node.ella.after': { id: 'node.ella.after', characterId: 'character.ella', text: 'The branch pamphlet is a fictional directory example, not a live branch locator.', conditions: [{ type: 'world_flag', id: 'world.ella_directory_complete' }], choices: [{ id: 'choice.ella.done', text: 'Thank you.', close: true }] }
            }
    },
    {
        id: 'conversation.frank', startNodeId: 'node.frank.intro',
            nodes: {
                'node.frank.intro': { id: 'node.frank.intro', characterId: 'character.frank', text: 'I lead retail banking. A market report can help explore potential branch locations; this demonstration contains no real report values.', choices: [{ id: 'choice.frank.report', text: 'Open a fictional report illustration.', effects: [{ type: 'set_world_flag', flagId: 'world.frank_report_ready', value: true }], close: true }] },
                'node.frank.after': { id: 'node.frank.after', characterId: 'character.frank', text: 'The fictional report illustration is only a starting point for research. It does not recommend a branch location.', conditions: [{ type: 'world_flag', id: 'world.frank_report_complete' }], choices: [{ id: 'choice.frank.done', text: 'Continue exploring.', close: true }] }
            }
    },
    {
        id: 'conversation.theo', startNodeId: 'node.theo.intro',
            nodes: {
                'node.theo.intro': { id: 'node.theo.intro', characterId: 'character.theo', text: 'My students are learning to structure interviews with local business owners. Sprocket’s five interconnected components are shown here without additional component claims.', choices: [{ id: 'choice.theo.sprocket', text: 'Explore the five labeled gears.', effects: [{ type: 'set_world_flag', flagId: 'world.theo_sprocket_ready', value: true }], close: true }] },
                'node.theo.after': { id: 'node.theo.after', characterId: 'character.theo', text: 'The five component labels are shown. Their individual functionality still needs approved product content.', conditions: [{ type: 'world_flag', id: 'world.theo_sprocket_complete' }], choices: [{ id: 'choice.theo.done', text: 'Understood.', close: true }] }
            }
    },
    {
        id: 'conversation.kai', startNodeId: 'node.kai.intro',
        nodes: {
            'node.kai.intro': { id: 'node.kai.intro', characterId: 'character.kai', text: 'Professor Theo’s project asks me to interview a local business owner. Milo’s traveling food truck could teach me a lot.', choices: [{ id: 'choice.kai.interview', text: 'Talk with Milo about his food truck.', effects: [{ type: 'set_world_flag', flagId: 'world.kai_interview_started', value: true }], close: true }] },
            'node.kai.idea': { id: 'node.kai.idea', characterId: 'character.kai', text: 'After interviewing Milo, I have an unusual fusion-food-truck idea: The Great Fusion Experiment.', conditions: [{ type: 'world_flag', id: 'world.kai_interview_complete' }], choices: [{ id: 'choice.kai.idea', text: 'That sounds inventive.', effects: [{ type: 'set_world_flag', flagId: 'world.discovery.great_fusion_experiment', value: true }], close: true }] }
        }
    }
];

export const PHASE3_MINIGAMES: MinigameDefinition[] = [
    { id: 'minigame.townica_milo_presence', displayName: 'Townica Free / MAX Location and Event Preview', compatibleToolIds: ['tool.townica'] },
    { id: 'minigame.competition_clarity', displayName: 'Competition Clarity Demonstration' },
    { id: 'minigame.townica_bank_branches', displayName: 'Townica Branch Pamphlets', compatibleToolIds: ['tool.townica'] },
    { id: 'minigame.townica_private_directory', displayName: 'Proposed Private Townica Directory', compatibleToolIds: ['tool.townica'] },
    { id: 'minigame.retail_banking_market', displayName: 'Retail Banking Market Report' },
    { id: 'minigame.sprocket_components', displayName: 'Sprocket Components', compatibleToolIds: ['tool.sprocket'] },
    { id: 'minigame.viziwebs_context', displayName: 'Viziwebs Website Context', compatibleToolIds: ['tool.viziwebs'] }
];

export const SPROCKET_COMPONENTS = [
    { id: 'sprocket.purpose', label: 'Purpose', size: 'largest', description: 'Component description pending approved product content.' },
    { id: 'sprocket.strategy', label: 'Strategy', size: 'second-largest', description: 'Component description pending approved product content.' },
    { id: 'sprocket.structure', label: 'Structure', size: 'smallest', description: 'Component description pending approved product content.' },
    { id: 'sprocket.processes', label: 'Processes', size: 'smallest', description: 'Component description pending approved product content.' },
    { id: 'sprocket.culture', label: 'Culture', size: 'second-largest', description: 'Component description pending approved product content.' }
] as const;

export const PHASE3_WORLD_INTERACTIONS: WorldInteractionDefinition[] = [
    { id: 'object.town_square.biscuit_garden', locationId: 'location.town_square', x: 468, y: 445, label: 'Garden nook', kind: 'set_flag', flagId: 'world.discovery.biscuit_garden', title: 'Biscuit’s garden nook', text: 'Biscuit likes resting in this quiet corner.' },
    { id: 'object.town_square.scrapbook', locationId: 'location.town_square', x: 620, y: 735, label: 'Mayor’s scrapbook', kind: 'scrapbook', flagId: 'world.discovery.mayor_scrapbook', title: 'Mayor’s scrapbook', text: 'Community memories recorded so far:', memories: [
        { flagId: 'connection.supports', text: 'A Riverside neighbor discovered a local bakery.' },
        { flagId: 'connection.businesses', text: 'Local Businesses reviewed fictional market information.' },
        { flagId: 'connection.banks', text: 'Community Banks identified a potential relationship.' },
        { flagId: 'connection.partnerships', text: 'Community Partners shared a Giving Story.' },
        { flagId: 'world.festival_ready', text: 'The four roles came together for the Community Festival.' }
    ] },
    { id: 'object.riverside.kiosk', locationId: 'location.riverside', x: 450, y: 390, label: 'Visitor welcome kiosk', kind: 'feedback', title: 'Welcome to Riverside', text: 'A neighborhood information point for Local Supporters.' },
    { id: 'object.riverside.market', locationId: 'location.riverside', x: 1190, y: 410, label: 'Local market', kind: 'feedback', title: 'Riverside local market', text: 'A small placeholder market for neighborhood businesses.' },
    { id: 'object.riverside.bank_atm', locationId: 'location.riverside', x: 1370, y: 470, label: 'Community bank ATM', kind: 'feedback', title: 'Bank ATM', text: 'A placeholder ATM connected to Harbor Community Bank.' },
    { id: 'object.riverside.duck_plaque', locationId: 'location.riverside', x: 260, y: 280, label: 'Duck plaque', kind: 'set_flag', flagId: 'world.discovery.duck_plaque', title: 'Duck plaque', text: 'A small Riverside overlook discovery.' },
    { id: 'object.riverside.festival_poster', locationId: 'location.riverside', x: 900, y: 340, label: 'Festival poster', kind: 'feedback', title: 'Community Festival', text: 'The town is preparing for its first Community Festival.' },
    { id: 'object.main_street.plaza', locationId: 'location.main_street', x: 450, y: 360, label: 'Main Street Plaza', kind: 'feedback', title: 'Main Street Plaza', text: 'A gathering space for Local Businesses.' },
    { id: 'object.main_street.willow_entry', locationId: 'location.main_street', x: 760, y: 380, label: 'Willow Cupcakery', kind: 'enter_interior', interiorId: 'interior.willow_cupcakery' },
    { id: 'object.main_street.petal_entry', locationId: 'location.main_street', x: 1020, y: 380, label: 'Petal & Pine Florals', kind: 'enter_interior', interiorId: 'interior.petal_pine' },
    { id: 'object.main_street.food_truck', locationId: 'location.main_street', x: 1250, y: 650, label: 'Milo’s Food Truck', kind: 'start_minigame', minigameId: 'minigame.townica_milo_presence' },
    { id: 'object.festival.willow_stall', locationId: 'location.town_square', x: 620, y: 600, label: 'Willow Cupcakery stall', kind: 'feedback', visibleFlag: 'world.festival_ready', title: 'Local Businesses at the festival', text: 'Willow Cupcakery is represented at this fictional festival.' },
    { id: 'object.festival.harbor_bank', locationId: 'location.town_square', x: 960, y: 600, label: 'Harbor Community Bank table', kind: 'feedback', visibleFlag: 'world.festival_ready', title: 'Community Banks at the festival', text: 'Harbor Community Bank is represented at this fictional festival.' },
    { id: 'object.festival.partners', locationId: 'location.town_square', x: 1190, y: 600, label: 'Community partner booth', kind: 'feedback', visibleFlag: 'world.festival_ready', title: 'Community Partners at the festival', text: 'Chamber House, Community College, and Giving Stories are represented at this fictional festival.' },
    { id: 'object.civic.chamber_entry', locationId: 'location.civic_gardens', x: 350, y: 390, label: 'Chamber House', kind: 'enter_interior', interiorId: 'interior.chamber_house' },
    { id: 'object.civic.college_entry', locationId: 'location.civic_gardens', x: 800, y: 390, label: 'Community College', kind: 'enter_interior', interiorId: 'interior.community_college' },
    { id: 'object.civic.giving_entry', locationId: 'location.civic_gardens', x: 1240, y: 390, label: 'The Giving House', kind: 'enter_interior', interiorId: 'interior.giving_house' },
    { id: 'object.civic.clipboard', locationId: 'location.civic_gardens', x: 450, y: 580, label: 'Sarah’s clipboard', kind: 'set_flag', flagId: 'world.discovery.emergency_clipboard', title: 'Emergency Clipboard Inventory', text: 'The clipboard contains an inventory of community event supplies.' },
    { id: 'object.willow.website_interest', locationId: 'location.willow_cupcakery', x: 650, y: 500, label: 'Website interest notes', kind: 'start_minigame', minigameId: 'minigame.viziwebs_context' },
    { id: 'object.petal.comparison_board', locationId: 'location.petal_pine', x: 730, y: 500, label: 'Market comparison board', kind: 'start_minigame', minigameId: 'minigame.competition_clarity' },
        { id: 'object.chamber.private_directory', locationId: 'location.chamber_house', x: 730, y: 500, label: 'Proposed private Townica directory', kind: 'start_minigame', minigameId: 'minigame.townica_private_directory' },
    { id: 'object.bank.pamphlets', locationId: 'location.financial_district', x: 180, y: 510, label: 'Branded Townica pamphlets', kind: 'feedback', title: 'Townica pamphlets', text: 'Placeholder pamphlets with fictional branch listings. Townica directory functionality is a demonstration.' },
    { id: 'object.bank.frank_office', locationId: 'location.financial_district', x: 540, y: 220, label: 'Retail banking office', kind: 'feedback', title: 'Retail Banking Market', text: 'A placeholder report station; no real report values are shown.' },
    { id: 'object.college.tiny_robot', locationId: 'location.community_college', x: 730, y: 500, label: 'Theo’s tiny robot', kind: 'set_flag', flagId: 'world.discovery.theo_tiny_robot', title: 'A Meeting of Great Minds', text: 'Theo’s tiny robot is parked beside the project table.' },
    { id: 'object.college.interview_notes', locationId: 'location.community_college', x: 260, y: 500, label: 'Interview project notes', kind: 'feedback', title: 'Student project', text: 'Students use Data Diamonds for local business research and Sprocket as a framework for interview planning.' },
    { id: 'object.giving.thank_you', locationId: 'location.giving_house', x: 720, y: 500, label: 'Grace’s thank-you note', kind: 'set_flag', flagId: 'world.discovery.grace_thank_you', title: 'Thank you', text: 'Thank you for discovering the stories behind community contributions.', callbackFlag: 'world.discovery.biscuit_garden', callbackText: 'Biscuit sends a wag from Town Hall.' },
    { id: 'object.town_hall.biscuit_bed', locationId: 'location.town_hall', x: 650, y: 500, label: 'Biscuit’s bed', kind: 'feedback', title: 'Biscuit’s bed', text: 'Biscuit has a cozy bed here after the Town Square garden discovery.' }
];

export const PHASE3_ACHIEVEMENTS: AchievementDefinition[] = [
    { id: 'achievement.emergency_clipboard_inventory', name: 'Emergency Clipboard Inventory', description: 'Inspect Sarah’s festival clipboard.', eventType: 'world_flag_changed', targetId: 'world.discovery.emergency_clipboard' },
    { id: 'achievement.meeting_of_great_minds', name: 'A Meeting of Great Minds', description: 'Inspect Theo’s tiny robot.', eventType: 'world_flag_changed', targetId: 'world.discovery.theo_tiny_robot' }
];

export const PHASE3_CONTENT_PACKAGE: ContentPackage = {
    id: 'content.community_connection.phase3',
    locations: PHASE3_LOCATIONS,
    characters: PHASE3_CHARACTERS,
    quests: [],
    conversations: PHASE3_CONVERSATIONS,
    tools: [],
    minigames: PHASE3_MINIGAMES,
    worldObjects: [],
    achievements: PHASE3_ACHIEVEMENTS,
    discoveries: [],
    festivalContributions: []
};

export const SCENE_KEY_FOR_INTERIOR = 'BuildingInterior' satisfies SceneKey;
