export type SceneKey = 'TownSquare' | 'TownHall' | 'Riverside' | 'MainStreet' | 'FinancialDistrict' | 'CivicGardens';
import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';

export type Direction = 'left' | 'right' | 'top' | 'bottom';
export type SpawnSide = Direction | 'center';

export interface ExitLink {
    direction: Direction;
    target: SceneKey;
    spawn: SpawnSide;
}

export interface RegionConfig {
    key: SceneKey;
    name: string;
    subtitle: string;
    ground: number;
    accent: number;
    exits: ExitLink[];
}

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1120;
export const WORLD_SCENES: SceneKey[] = [
    'TownSquare', 'TownHall', 'Riverside', 'MainStreet', 'FinancialDistrict', 'CivicGardens'
];

export const REGIONS: Record<Exclude<SceneKey, 'TownSquare' | 'TownHall'>, RegionConfig> = {
    Riverside: {
        key: 'Riverside', name: 'Riverside', subtitle: COMMUNITY_ROLE_LABELS.supports,
        ground: 0x4b8b79, accent: 0x35afc8,
        exits: [{ direction: 'right', target: 'TownSquare', spawn: 'left' }]
    },
    MainStreet: {
        key: 'MainStreet', name: 'Main Street', subtitle: COMMUNITY_ROLE_LABELS.businesses,
        ground: 0x8c634f, accent: 0xd41e3d,
        exits: [{ direction: 'left', target: 'TownSquare', spawn: 'right' }]
    },
    FinancialDistrict: {
        key: 'FinancialDistrict', name: 'Financial District', subtitle: COMMUNITY_ROLE_LABELS.banks,
        ground: 0x625776, accent: 0x693eb0,
        exits: [{ direction: 'top', target: 'TownSquare', spawn: 'bottom' }]
    },
    CivicGardens: {
        key: 'CivicGardens', name: 'Civic Gardens', subtitle: COMMUNITY_ROLE_LABELS.partnerships,
        ground: 0x829458, accent: 0xf3be38,
        exits: [{ direction: 'bottom', target: 'TownSquare', spawn: 'top' }]
    }
};

export function spawnPosition (side: SpawnSide): { x: number; y: number } {
    const inset = 180;
    switch (side) {
        case 'left': return { x: inset, y: WORLD_HEIGHT / 2 };
        case 'right': return { x: WORLD_WIDTH - inset, y: WORLD_HEIGHT / 2 };
        case 'top': return { x: WORLD_WIDTH / 2, y: inset };
        case 'bottom': return { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT - inset };
        default: return { x: WORLD_WIDTH / 2 - 240, y: WORLD_HEIGHT / 2 };
    }
}