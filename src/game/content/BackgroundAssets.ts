import type { SceneKey } from '../state/WorldMap';

export interface BackgroundAssetDefinition {
    id: string;
    path: string;
    sceneId: SceneKey | 'MainMenu';
    locationId?: string;
}

export const ACTIVE_BACKGROUND_ASSETS: BackgroundAssetDefinition[] = [
    { id: 'background.main_menu', path: 'assets/backgrounds/background.main_menu.png', sceneId: 'MainMenu' },
    { id: 'background.town_square', path: 'assets/backgrounds/background.town_square.png', sceneId: 'TownSquare' },
    { id: 'background.riverside', path: 'assets/backgrounds/background.riverside.png', sceneId: 'Riverside' },
    { id: 'background.main_street', path: 'assets/backgrounds/background.main_street.png', sceneId: 'MainStreet' },
    { id: 'background.civic_gardens', path: 'assets/backgrounds/background.civic_gardens.png', sceneId: 'CivicGardens' },
    { id: 'background.festival_grounds', path: 'assets/backgrounds/background.festival_grounds.png', sceneId: 'FestivalGrounds' },
    { id: 'background.harbor_community_bank', path: 'assets/backgrounds/background.harbor_community_bank.png', sceneId: 'FinancialDistrict' },
    { id: 'background.willow_cupcakery', path: 'assets/backgrounds/background.willow_cupcakery.png', sceneId: 'BuildingInterior', locationId: 'location.willow_cupcakery' },
    { id: 'background.petal_pine', path: 'assets/backgrounds/background.petal_pine.png', sceneId: 'BuildingInterior', locationId: 'location.petal_pine' },
    { id: 'background.chamber_house', path: 'assets/backgrounds/background.chamber_house.png', sceneId: 'BuildingInterior', locationId: 'location.chamber_house' },
    { id: 'background.community_college', path: 'assets/backgrounds/background.community_college.png', sceneId: 'BuildingInterior', locationId: 'location.community_college' },
    { id: 'background.giving_house', path: 'assets/backgrounds/background.giving_house.png', sceneId: 'BuildingInterior', locationId: 'location.giving_house' }
];

export function backgroundAssetForLocation (
    sceneId: SceneKey, locationId: string
): BackgroundAssetDefinition | undefined {
    return ACTIVE_BACKGROUND_ASSETS.find((asset) =>
        asset.sceneId === sceneId && (!asset.locationId || asset.locationId === locationId));
}
