import { BOROUGH_MAIN_QUESTS } from '../content/GameContent';
import type { GameState } from '../state/GameState';
import type { QuestEngine } from './QuestEngine';

export type BoroughId = keyof typeof BOROUGH_MAIN_QUESTS;

export interface BoroughProgress {
    id: BoroughId;
    color: string;
    symbol: 'heart' | 'storefront' | 'columns' | 'rings';
    mainQuestId: string;
    status: 'not-authored' | 'locked' | 'active' | 'completed';
}

const COLORS: Record<BoroughId, string> = {
    Riverside: '#35AFC8',
    MainStreet: '#D41E3D',
    FinancialDistrict: '#693EB0',
    CivicGardens: '#F3BE38'
};

const SYMBOLS: Record<BoroughId, BoroughProgress['symbol']> = {
    Riverside: 'heart',
    MainStreet: 'storefront',
    FinancialDistrict: 'columns',
    CivicGardens: 'rings'
};

export function getCommunityProgress (quests: QuestEngine): BoroughProgress[] {
    return (Object.entries(BOROUGH_MAIN_QUESTS) as [BoroughId, string][]).map(([id, mainQuestId]) => {
        const questStatus = quests.status(mainQuestId);
        const status: BoroughProgress['status'] = !quests.has(mainQuestId)
            ? 'not-authored'
            : questStatus as 'locked' | 'active' | 'completed';
        return {
            id,
            color: COLORS[id],
            symbol: SYMBOLS[id],
            mainQuestId,
            status
        };
    });
}

export function festivalReady (state: GameState): boolean {
    return Object.values(BOROUGH_MAIN_QUESTS).every((questId) => state.questStatus[questId] === 'completed');
}