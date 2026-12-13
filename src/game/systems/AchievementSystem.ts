import type { GameState } from '../state/GameState';
import { ALL_ACHIEVEMENTS, type AchievementDefinition } from '../content/GameContent';
import { GameEventBus, type GameEvent } from './GameEvents';

function targetOf (event: GameEvent): string | null {
    if (event.type === 'quest_completed') return event.questId;
    if (event.type === 'discovery_unlocked') return event.discoveryId;
    if (event.type === 'world_flag_changed' && event.value) return event.flagId;
    return null;
}

export class AchievementSystem {
    constructor (
        private readonly state: GameState,
        events: GameEventBus,
        private readonly definitions: AchievementDefinition[] = ALL_ACHIEVEMENTS
    ) {
        events.on((event) => this.onEvent(event));
    }

    list (): AchievementDefinition[] { return this.definitions; }

    private onEvent (event: GameEvent): void {
        const target = targetOf(event);
        if (!target) return;
        for (const achievement of this.definitions) {
            if (achievement.eventType !== event.type || achievement.targetId !== target) continue;
            if (!this.state.achievements.includes(achievement.id)) this.state.achievements.push(achievement.id);
        }
    }
}

export function isAchievementUnlocked (state: GameState, achievementId: string): boolean {
    return state.achievements.includes(achievementId);
}