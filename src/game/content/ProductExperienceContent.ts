export interface TownicaBusiness {
    id: string;
    name: string;
    categoryId: string;
    neighborhood: string;
    description: string;
}

export const TOWNICA_CATEGORIES = [
    { id: 'food', label: 'Food', categories: ['bakeries', 'cafes', 'restaurants'] },
    { id: 'home', label: 'Home & Garden', categories: ['home_repair', 'florists'] },
    { id: 'services', label: 'Local Services', categories: ['professional_services'] }
] as const;

export const TOWNICA_SUBCATEGORIES = [
    { id: 'bakeries', label: 'Bakeries', parentId: 'food' },
    { id: 'cafes', label: 'Cafes', parentId: 'food' },
    { id: 'restaurants', label: 'Restaurants', parentId: 'food' },
    { id: 'home_repair', label: 'Home Repair', parentId: 'home' },
    { id: 'florists', label: 'Florists', parentId: 'home' },
    { id: 'professional_services', label: 'Professional Services', parentId: 'services' }
] as const;

export const TOWNICA_BUSINESSES: TownicaBusiness[] = [
    { id: 'business.willow', name: 'Willow Cupcakery', categoryId: 'bakeries', neighborhood: 'Riverside', description: 'A neighborhood bakery making cupcakes for celebrations.' },
    { id: 'business.honeycomb', name: 'Honeycomb Bakeshop', categoryId: 'bakeries', neighborhood: 'Main Street', description: 'A small fictional bakery with breads and pastries.' },
    { id: 'business.dockside_cafe', name: 'Dockside Cafe', categoryId: 'cafes', neighborhood: 'Riverside', description: 'A fictional cafe near the river walk.' },
    { id: 'business.harbor_hardware', name: 'Harbor Hardware', categoryId: 'home_repair', neighborhood: 'Main Street', description: 'A locally owned fictional hardware shop.' },
    { id: 'business.petal_pine', name: 'Petal & Pine', categoryId: 'florists', neighborhood: 'Civic Gardens', description: 'A fictional flower and garden shop.' }
];

export function filterTownicaBusinesses (categoryId: string): TownicaBusiness[] {
    return TOWNICA_BUSINESSES.filter((business) => business.categoryId === categoryId);
}

export interface MarketReportCard {
    id: 'population' | 'households' | 'spending';
    title: string;
    finding: string;
}

export const MARKET_MAKEUP_GEOGRAPHY = 'Main Street';

export const MARKET_MAKEUP_CARDS: MarketReportCard[] = [
    { id: 'population', title: 'Population characteristics', finding: 'Fictional demonstration: this scenario describes a growing presence of families with children.' },
    { id: 'households', title: 'Household characteristics', finding: 'Fictional demonstration: repeat requests for celebration cupcakes are increasing in this scenario.' },
    { id: 'spending', title: 'Spending potential', finding: 'Fictional demonstration: the scenario suggests local spending may support specialty treats; validate before planning.' }
];

export function getMarketReportProgress (revealedCardIds: Iterable<string>): {
    revealedCount: number;
    readyForConclusion: boolean;
} {
    const revealed = new Set(revealedCardIds);
    const revealedCount = MARKET_MAKEUP_CARDS.filter((card) => revealed.has(card.id)).length;
    return { revealedCount, readyForConclusion: revealedCount === MARKET_MAKEUP_CARDS.length };
}

export interface ProspectBusiness {
    id: string;
    name: string;
    industry: string;
    employeeCount: number;
    independent: boolean;
    geographicArea: string;
    salesInformation: string;
    mapX: number;
    mapY: number;
}

export const PROSPECT_BUSINESSES: ProspectBusiness[] = [
    { id: 'business.willow', name: 'Willow Cupcakery', industry: 'Food & Beverage', employeeCount: 8, independent: true, geographicArea: 'Riverside, ACC Town', salesInformation: 'Fictional annual sales range: $250,000-$500,000', mapX: 0.26, mapY: 0.63 },
    { id: 'business.harbor_hardware', name: 'Harbor Hardware', industry: 'Retail', employeeCount: 24, independent: true, geographicArea: 'Main Street, ACC Town', salesInformation: 'Fictional annual sales range: $1,000,000-$2,000,000', mapX: 0.68, mapY: 0.46 },
    { id: 'business.petal_pine', name: 'Petal & Pine', industry: 'Retail', employeeCount: 5, independent: true, geographicArea: 'Civic Gardens, ACC Town', salesInformation: 'Fictional annual sales range: $100,000-$250,000', mapX: 0.52, mapY: 0.22 },
    { id: 'business.neighbor_market', name: 'Northbank Market', industry: 'Food & Beverage', employeeCount: 42, independent: false, geographicArea: 'Northbank, Neighboring Area', salesInformation: 'Fictional annual sales range: $2,000,000-$5,000,000', mapX: 0.83, mapY: 0.78 }
];

export interface ProspectFilters {
    geography: string;
    industry: string;
    size: 'any' | 'small' | 'medium' | 'large';
    independent: 'any' | 'independent' | 'chain';
}

export const DEFAULT_PROSPECT_FILTERS: ProspectFilters = {
    geography: 'any', industry: 'any', size: 'any', independent: 'any'
};

export function filterProspectBusinesses (
    businesses: ProspectBusiness[], filters: ProspectFilters
): ProspectBusiness[] {
    return businesses.filter((business) => {
        const employeeCount = business.employeeCount;
        const matchesSize = filters.size === 'any'
            || (filters.size === 'small' && employeeCount <= 10)
            || (filters.size === 'medium' && employeeCount > 10 && employeeCount <= 50)
            || (filters.size === 'large' && employeeCount > 50);
        const matchesIndependent = filters.independent === 'any'
            || (filters.independent === 'independent' && business.independent)
            || (filters.independent === 'chain' && !business.independent);
        return (filters.geography === 'any' || business.geographicArea.endsWith(filters.geography))
            && (filters.industry === 'any' || business.industry === filters.industry)
            && matchesSize && matchesIndependent;
    });
}

export interface GivingStory {
    id: string;
    business: string;
    title: string;
    initiative: string;
    contribution: string;
    summary: string;
}

export const GIVING_STORIES: GivingStory[] = [
    { id: 'story.willow', business: 'Willow Cupcakery', title: 'A Sweet Surprise for Our Neighbors', initiative: 'Riverside Youth Welcome Day', contribution: 'Provided cupcakes for a neighborhood welcome gathering.', summary: 'Neighbors gathered to welcome new families with a shared afternoon treat.' },
    { id: 'story.petal_pine', business: 'Petal & Pine', title: 'Growing Something Beautiful', initiative: 'Riverside Community Garden', contribution: 'Contributed seedlings and gardening supplies for the shared beds.', summary: 'Volunteers planted the garden together, making space for neighbors to grow food and friendships.' },
    { id: 'story.harbor', business: 'Harbor Hardware', title: 'Helping Hands on Main Street', initiative: 'Main Street Cleanup Day', contribution: 'Donated gloves and cleanup supplies for local volunteers.', summary: 'Local volunteers worked together to care for their shared Main Street.' }
];

export function findGardenStory (storyId: string): GivingStory | undefined {
    return GIVING_STORIES.find((story) => story.id === storyId && story.initiative === 'Riverside Community Garden');
}