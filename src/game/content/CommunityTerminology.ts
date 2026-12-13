export const COMMUNITY_ROLE_LABELS = {
    supports: 'Local Supporters',
    businesses: 'Local Businesses',
    banks: 'Community Banks',
    partnerships: 'Community Partners'
} as const;

export type CommunityRoleId = keyof typeof COMMUNITY_ROLE_LABELS;
