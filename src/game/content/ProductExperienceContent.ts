import { SPROCKET_COMPONENTS } from './Phase3Content';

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
    { id: 'population', title: 'Population characteristics', finding: 'Fictional demonstration: some residents in this scenario search online for local businesses before visiting.' },
    { id: 'households', title: 'Household characteristics', finding: 'Fictional demonstration: some customers say a business website would help them check basic information before a visit.' },
    { id: 'spending', title: 'Spending potential', finding: 'Fictional demonstration: no actual report values, demand estimate, or business outcome is provided.' }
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

export interface ProductExperienceCard {
    id: string;
    title: string;
    detail: string;
    size?: 'largest' | 'second-largest' | 'smallest';
}

export interface ProductExperienceContent {
    title: string;
    notice: string;
    layout: 'cards' | 'gears';
    cards: ProductExperienceCard[];
    finishLabel: string;
}

export const ADDITIONAL_PRODUCT_EXPERIENCES: Record<string, ProductExperienceContent> = {
    'minigame.townica_milo_presence': {
        title: 'TOWNICA  /  LOCATION AND EVENT PREVIEW',
        notice: 'Fictional demonstration. Preview location and event information; nothing is published or sent.',
        layout: 'cards', finishLabel: 'Preview selected update',
        cards: [
            { id: 'milo.location', title: 'Today’s location', detail: 'Fictional update: Milo’s food truck is at Main Street Plaza today.' },
            { id: 'milo.event', title: 'Upcoming event', detail: 'Fictional update: Milo plans to join the Community Festival.' }
        ]
    },
    'minigame.competition_clarity': {
        title: 'COMPETITION CLARITY  /  LOCATION COMPARISON',
        notice: 'Fictional demonstration only. Compare context for Amara’s possible second location; no outcome is guaranteed.',
        layout: 'cards', finishLabel: 'Review another planning question',
        cards: [
            { id: 'amara.nearby', title: 'Nearby florist presence', detail: 'Fictional demonstration: a few florists appear in public listings around this candidate area.' },
            { id: 'amara.access', title: 'Customer access', detail: 'Fictional demonstration: compare transit, parking, and nearby destinations during further investigation.' },
            { id: 'amara.market', title: 'Market Make-Up', detail: 'Fictional demonstration: review area characteristics alongside direct research before deciding.' }
        ]
    },
    'minigame.townica_bank_branches': {
        title: 'TOWNICA  /  BRANCH DIRECTORY PAMPHLET',
        notice: 'Fictional branch records in a placeholder Townica directory.',
        layout: 'cards', finishLabel: 'Review selected branch',
        cards: [
            { id: 'branch.harbor_main', title: 'Harbor Community Bank  /  Main Branch', detail: 'Fictional listing: 10 Harbor Way, ACC Town. Hours and contact information are demonstration text.' },
            { id: 'branch.harbor_garden', title: 'Harbor Community Bank  /  Garden Branch', detail: 'Fictional listing: 2 Garden Lane, ACC Town. Hours and contact information are demonstration text.' }
        ]
    },
    'minigame.townica_private_directory': {
        title: 'PROPOSED  /  PRIVATE TOWNICA DIRECTORY',
        notice: 'Concept preview only. A private chamber directory is proposed; this product capability is not confirmed.',
        layout: 'cards', finishLabel: 'Close proposal preview',
        cards: [
            { id: 'directory.member', title: 'Member listing concept', detail: 'A mock entry for a chamber member. No private directory is created or published.' },
            { id: 'directory.category', title: 'Member category concept', detail: 'A mock category filter for discussion. Availability requires product approval.' }
        ]
    },
    'minigame.retail_banking_market': {
        title: 'RETAIL BANKING MARKET REPORT',
        notice: 'Fictional demonstration interface. No actual report values or branch recommendation is shown.',
        layout: 'cards', finishLabel: 'Continue research planning',
        cards: [
            { id: 'retail.geography', title: 'Geographic patterns', detail: 'Review how branch locations relate to a selected area; demonstration data only.' },
            { id: 'retail.behavior', title: 'Retail banking behavior', detail: 'Explore a fictional summary of behavior categories; validate with approved report data.' },
            { id: 'retail.next', title: 'Further investigation', detail: 'Compare additional evidence before considering a location. This interface makes no recommendation.' }
        ]
    },
    'minigame.sprocket_components': {
        title: 'SPROCKET  /  FIVE INTERCONNECTED COMPONENTS',
        notice: 'Placeholder model. Component descriptions and functionality await approved content.',
        layout: 'gears', finishLabel: 'Close Sprocket overview',
        cards: SPROCKET_COMPONENTS.map((component) => ({
            id: component.id, title: component.label, detail: component.description, size: component.size
        }))
    },
    'minigame.viziwebs_context': {
        title: 'VIZIWEBS  /  WEBSITE CONTEXT',
        notice: 'Fictional customer-interest notes only. This is not a website builder and does not publish a site.',
        layout: 'cards', finishLabel: 'Review selected question',
        cards: [
            { id: 'website.hours', title: 'Hours and location', detail: 'Fictional demonstration: a customer asks where to find current business hours.' },
            { id: 'website.information', title: 'Business information', detail: 'Fictional demonstration: a customer wants to read about a local business before visiting.' }
        ]
    }
};