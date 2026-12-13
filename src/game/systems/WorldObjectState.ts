import type { WorldObjectDefinition } from '../content/GameContent';
import type { GameState } from '../state/GameState';

export function isStateConditionMet (
    condition: { type: 'world_flag' | 'quest_completed'; id: string } | undefined,
    state: GameState
): boolean {
    if (!condition) return true;
    if (condition.type === 'world_flag') return state.worldFlags[condition.id] === true;
    return state.questStatus[condition.id] === 'completed';
}

export function isWorldObjectVisible (object: WorldObjectDefinition, state: GameState): boolean {
    return isStateConditionMet(object.visibility, state);
}