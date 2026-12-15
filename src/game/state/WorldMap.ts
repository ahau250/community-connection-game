import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';

export type SceneKey = 'TownSquare' | 'TownHall' | 'Riverside' | 'MainStreet' | 'FinancialDistrict' | 'CivicGardens' | 'BuildingInterior' | 'FestivalGrounds';

export type Direction = 'left' | 'right' | 'top' | 'bottom';
export type SpawnSide = Direction | 'center';

export interface ExitLink {
    direction: Direction;
    target: SceneKey;
    spawn: SpawnSide;
}

export interface RegionConfig {
    key: SceneKey;
    locationId?: string;
    name: string;
    subtitle: string;
    ground: number;
    accent: number;
    exits: ExitLink[];
    width?: number;
    height?: number;
    entrySpawn?: SpawnSide;
}

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1120;
export const WORLD_SCENES: SceneKey[] = [
    'TownSquare', 'TownHall', 'Riverside', 'MainStreet', 'FinancialDistrict', 'CivicGardens', 'BuildingInterior', 'FestivalGrounds'
];

export const SCENE_DISPLAY_NAMES: Record<SceneKey, string> = {
    TownSquare: 'Town Square',
    TownHall: 'Town Hall',
    Riverside: 'Riverside',
    MainStreet: 'Main Street',
    FinancialDistrict: 'Harbor Community Bank',
    CivicGardens: 'Civic Gardens',
    BuildingInterior: 'Building Interior'
    ,FestivalGrounds: 'Festival Grounds'
};

export const REGIONS: Record<Exclude<SceneKey, 'TownSquare' | 'TownHall' | 'BuildingInterior' | 'FestivalGrounds'>, RegionConfig> = {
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
        key: 'FinancialDistrict', name: 'Harbor Community Bank', subtitle: COMMUNITY_ROLE_LABELS.banks,
        ground: 0x625776, accent: 0x693eb0,
        exits: [], width: 960, height: 640
    },
    CivicGardens: {
        key: 'CivicGardens', name: 'Civic Gardens', subtitle: COMMUNITY_ROLE_LABELS.partnerships,
        ground: 0x829458, accent: 0xf3be38,
        exits: [{ direction: 'bottom', target: 'TownSquare', spawn: 'top' }]
    }
};

export function spawnPosition (side: SpawnSide, width = WORLD_WIDTH, height = WORLD_HEIGHT): { x: number; y: number } {
    const inset = Math.min(180, width / 4, height / 4);
    switch (side) {
        case 'left': return { x: inset, y: height / 2 };
        case 'right': return { x: width - inset, y: height / 2 };
        case 'top': return { x: width / 2, y: inset };
        case 'bottom': return { x: width / 2, y: height - inset };
        default: return { x: width / 2 - Math.min(240, width / 4), y: height / 2 };
    }
}