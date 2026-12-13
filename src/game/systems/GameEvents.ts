export type GameEvent =
    | { type: 'character_interacted'; characterId: string; locationId: string }
    | { type: 'location_visited'; locationId: string }
    | { type: 'object_interacted'; objectId: string; locationId: string }
    | { type: 'item_obtained'; itemId: string }
    | { type: 'dialogue_choice_selected'; choiceId: string }
    | { type: 'tool_selected'; toolId: string; modeId?: string }
    | { type: 'minigame_completed'; minigameId: string; result: 'success' | 'retry' | 'cancelled' }
    | { type: 'quest_started'; questId: string }
    | { type: 'quest_completed'; questId: string }
    | { type: 'quest_objective_completed'; objectiveId: string; questId: string }
    | { type: 'connection_completed'; boroughId: 'supports' | 'businesses' | 'banks' | 'partnerships' }
    | { type: 'festival_ready' }
    | { type: 'journey_complete'; modeId: string }
    | { type: 'discovery_unlocked'; discoveryId: string }
    | { type: 'world_flag_changed'; flagId: string; value: boolean }
    | { type: 'save_completed' }
    | { type: 'save_failed' };

export class GameEventBus {
    private readonly listeners = new Set<(event: GameEvent) => void>();

    on (listener: (event: GameEvent) => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    emit (event: GameEvent): void {
        for (const listener of [...this.listeners]) listener(event);
    }
}