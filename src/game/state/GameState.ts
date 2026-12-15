import { WORLD_SCENES, type SceneKey } from './WorldMap';

export const SAVE_SCHEMA_VERSION = 2;

export type ModeId = 'mode.full' | 'mode.supports' | 'mode.businesses' | 'mode.banks' | 'mode.partnerships';
export type QuestStatus = 'locked' | 'available' | 'active' | 'completed';

export interface ConnectionState {
    supports: boolean;
    businesses: boolean;
    banks: boolean;
    partnerships: boolean;
}

export interface GameState {
    schemaVersion: number;
    modeId: ModeId;
    scene: string;
    player: { x: number; y: number };
    activeInteriorId: string | null;
    interiorReturn: { scene: SceneKey; x: number; y: number } | null;
    connections: ConnectionState;
    victoryShown: boolean;
    questStatus: Record<string, QuestStatus>;
    objectiveProgress: Record<string, boolean>;
    questItems: string[];
    selectedToolId: string | null;
    selectedToolModeId: string | null;
    unlockedToolModes: string[];
    discoveredLocations: string[];
    worldFlags: Record<string, boolean>;
    achievements: string[];
    festivalAccess: boolean;
    cinematicComplete: boolean;
    festivalBestScores: Record<string, number>;
    festivalMedals: Record<string, 'bronze' | 'silver' | 'gold'>;
    festivalDiscoveries: Record<string, boolean>;
}

export function createInitialGameState (modeId: ModeId = 'mode.full'): GameState {
    return {
        schemaVersion: SAVE_SCHEMA_VERSION,
        modeId,
        scene: 'TownSquare',
        player: { x: 560, y: 560 },
        activeInteriorId: null,
        interiorReturn: null,
        connections: { supports: false, businesses: false, banks: false, partnerships: false },
        victoryShown: false,
        questStatus: {},
        objectiveProgress: {},
        questItems: [],
        selectedToolId: null,
        selectedToolModeId: null,
        unlockedToolModes: [],
        discoveredLocations: ['location.town_square'],
        worldFlags: {},
        achievements: [],
        festivalAccess: false,
        cinematicComplete: false,
        festivalBestScores: {},
        festivalMedals: {},
        festivalDiscoveries: {}
    };
}

export function migrateGameState (input: unknown, modeId: ModeId = 'mode.full'): GameState {
    const initial = createInitialGameState(modeId);
    if (!input || typeof input !== 'object') return initial;
    const raw = input as Record<string, unknown>;

    if (typeof raw.schemaVersion !== 'number') {
        if (typeof raw.scene === 'string'
            && WORLD_SCENES.includes(raw.scene as typeof WORLD_SCENES[number])
            && typeof raw.x === 'number' && Number.isFinite(raw.x)
            && typeof raw.y === 'number' && Number.isFinite(raw.y)) {
            initial.scene = raw.scene;
            initial.player = { x: raw.x, y: raw.y };
        }
        return initial;
    }

    const player = raw.player && typeof raw.player === 'object'
        ? raw.player as Record<string, unknown> : {};
    const validStatus = (value: unknown): value is QuestStatus =>
        value === 'locked' || value === 'available' || value === 'active' || value === 'completed';
    const questStatus: Record<string, QuestStatus> = {};
    if (raw.questStatus && typeof raw.questStatus === 'object') {
        for (const [id, status] of Object.entries(raw.questStatus)) {
            if (validStatus(status)) questStatus[id] = status;
        }
    }
    const objectiveProgress: Record<string, boolean> = {};
    if (raw.objectiveProgress && typeof raw.objectiveProgress === 'object') {
        for (const [id, complete] of Object.entries(raw.objectiveProgress)) {
            if (typeof complete === 'boolean') objectiveProgress[id] = complete;
        }
    }
    const worldFlags: Record<string, boolean> = {};
    if (raw.worldFlags && typeof raw.worldFlags === 'object') {
        for (const [id, enabled] of Object.entries(raw.worldFlags)) {
            if (typeof enabled === 'boolean') worldFlags[id] = enabled;
        }
    }
    const strings = (value: unknown): string[] => Array.isArray(value)
        ? value.filter((item): item is string => typeof item === 'string') : [];
    const numberRecord = (value: unknown): Record<string, number> => value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).filter(([, score]) => typeof score === 'number' && Number.isFinite(score))) as Record<string, number>
        : {};
    const medalRecord = (value: unknown): Record<string, 'bronze' | 'silver' | 'gold'> => value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).filter(([, medal]) => medal === 'bronze' || medal === 'silver' || medal === 'gold')) as Record<string, 'bronze' | 'silver' | 'gold'>
        : {};
    const booleanRecord = (value: unknown): Record<string, boolean> => value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).filter(([, enabled]) => typeof enabled === 'boolean')) as Record<string, boolean>
        : {};

    const connectionsValue = raw.connections && typeof raw.connections === 'object'
        ? raw.connections as Record<string, unknown> : {};
    const connections: ConnectionState = {
        supports: connectionsValue.supports === true,
        businesses: connectionsValue.businesses === true,
        banks: connectionsValue.banks === true,
        partnerships: connectionsValue.partnerships === true
    };
    const rawReturn = raw.interiorReturn && typeof raw.interiorReturn === 'object'
        ? raw.interiorReturn as Record<string, unknown> : null;
    const interiorReturn = rawReturn
        && typeof rawReturn.scene === 'string'
        && WORLD_SCENES.includes(rawReturn.scene as SceneKey)
        && typeof rawReturn.x === 'number' && Number.isFinite(rawReturn.x)
        && typeof rawReturn.y === 'number' && Number.isFinite(rawReturn.y)
        ? { scene: rawReturn.scene as SceneKey, x: rawReturn.x, y: rawReturn.y }
        : null;

    return {
        schemaVersion: SAVE_SCHEMA_VERSION,
        modeId,
        scene: typeof raw.scene === 'string' && WORLD_SCENES.includes(raw.scene as typeof WORLD_SCENES[number])
            ? raw.scene : initial.scene,
        player: {
            x: typeof player.x === 'number' && Number.isFinite(player.x) ? player.x : initial.player.x,
            y: typeof player.y === 'number' && Number.isFinite(player.y) ? player.y : initial.player.y
        },
        activeInteriorId: typeof raw.activeInteriorId === 'string' ? raw.activeInteriorId : null,
        interiorReturn,
        connections,
        victoryShown: raw.victoryShown === true,
        questStatus,
        objectiveProgress,
        questItems: strings(raw.questItems),
        selectedToolId: typeof raw.selectedToolId === 'string' ? raw.selectedToolId : null,
        selectedToolModeId: typeof raw.selectedToolModeId === 'string' ? raw.selectedToolModeId : null,
        unlockedToolModes: strings(raw.unlockedToolModes),
        discoveredLocations: strings(raw.discoveredLocations).length
            ? strings(raw.discoveredLocations) : initial.discoveredLocations,
        worldFlags,
        achievements: strings(raw.achievements),
        festivalAccess: raw.festivalAccess === true || worldFlags.festival_unlocked === true,
        cinematicComplete: raw.cinematicComplete === true,
        festivalBestScores: numberRecord(raw.festivalBestScores),
        festivalMedals: medalRecord(raw.festivalMedals),
        festivalDiscoveries: booleanRecord(raw.festivalDiscoveries)
    };
}