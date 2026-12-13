export const COMMUNITY_ROLE_LABELS = {
    supports: 'Local Supporters',
    businesses: 'Local Businesses',
    banks: 'Community Banks',
    partnerships: 'Community Partners'
} as const;

export type CommunityRoleId = keyof typeof COMMUNITY_ROLE_LABELS;

export const COMMUNITY_ROLE_BY_BOROUGH = {
    Riverside: COMMUNITY_ROLE_LABELS.supports,
    MainStreet: COMMUNITY_ROLE_LABELS.businesses,
    FinancialDistrict: COMMUNITY_ROLE_LABELS.banks,
    CivicGardens: COMMUNITY_ROLE_LABELS.partnerships
} as const;
