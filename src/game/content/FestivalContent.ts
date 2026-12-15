export interface FestivalCinematicLine {
    speaker: string;
    portraitId: string;
    text: string;
    sceneLabel: string;
}

export const FESTIVAL_CINEMATIC_LINES: FestivalCinematicLine[] = [
    { speaker: 'Mayor Marlowe', portraitId: 'character.mayor', sceneLabel: 'A new connection', text: 'MOBI, look what you helped us build. The Community Festival is ready.' },
    { speaker: 'Local Supporters', portraitId: 'character.eleanor', sceneLabel: 'Local Supporters', text: 'Neighbors discovered local businesses and found new ways to support one another.' },
    { speaker: 'Local Businesses', portraitId: 'character.nina', sceneLabel: 'Local Businesses', text: 'Local Businesses found opportunities to learn, plan, and grow with care.' },
    { speaker: 'Community Banks', portraitId: 'character.devon', sceneLabel: 'Community Banks', text: 'Community Banks established new business connections worth exploring.' },
    { speaker: 'Community Partners', portraitId: 'character.sarah', sceneLabel: 'Community Partners', text: 'Community Partners brought the town together through shared stories and participation.' },
    { speaker: 'Mayor Marlowe', portraitId: 'character.mayor', sceneLabel: 'Community Champion', text: "A community isn't made stronger by any one person, business, bank, or organization.\n\nIt's what happens when they come together.\n\nAnd today, MOBI, you helped make that happen." }
];

export interface FestivalArcadeDefinition {
    id: 'target_toss' | 'cupcake_catch' | 'memory_match' | 'mobi_dash';
    title: string;
    instructions: string;
    unlockFlag: string | null;
    medalThresholds: { silver: number; gold: number };
}

export const FESTIVAL_ARCADE_DEFINITIONS: FestivalArcadeDefinition[] = [
    { id: 'target_toss', title: 'Target Toss', instructions: 'Click the targets in three short rounds.', unlockFlag: 'festival_access', medalThresholds: { silver: 2, gold: 3 } },
    { id: 'cupcake_catch', title: 'Cupcake Catch', instructions: 'Move the basket with A/D or arrow keys and catch the cupcakes.', unlockFlag: 'world.nina_expanded_complete', medalThresholds: { silver: 4, gold: 7 } },
    { id: 'memory_match', title: 'Memory Match', instructions: 'Flip cards and match both pairs.', unlockFlag: 'world.theo_sprocket_complete', medalThresholds: { silver: 2, gold: 2 } },
    { id: 'mobi_dash', title: 'MOBI Dash', instructions: 'Dodge and collect five stars with the arrow keys.', unlockFlag: 'world.milo_presence_complete', medalThresholds: { silver: 4, gold: 7 } }
];

export const FESTIVAL_GUESTS = [
    { characterId: 'character.mayor', x: 800, y: 190 },
    { characterId: 'character.nina', x: 520, y: 420 },
    { characterId: 'character.devon', x: 820, y: 420 },
    { characterId: 'character.sarah', x: 1120, y: 420 },
    { characterId: 'character.grace', x: 1280, y: 720 },
    { characterId: 'character.milo', x: 420, y: 720 },
    { characterId: 'character.amara', x: 680, y: 720 },
    { characterId: 'character.theo', x: 940, y: 720 },
    { characterId: 'character.kai', x: 1120, y: 720 }
] as const;
