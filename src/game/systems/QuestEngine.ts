import type { QuestDefinition, QuestObjectiveDefinition } from '../content/GameContent';
import type { GameState, QuestStatus } from '../state/GameState';
import { GameEventBus, type GameEvent } from './GameEvents';

const OBJECTIVE_EVENT: Record<QuestObjectiveDefinition['type'], GameEvent['type']> = {
    talk_to_character: 'character_interacted',
    visit_location: 'location_visited',
    interact_object: 'object_interacted',
    dialogue_choice: 'dialogue_choice_selected',
    select_tool: 'tool_selected',
    complete_minigame: 'minigame_completed',
    discover_location: 'discovery_unlocked',
    obtain_item: 'item_obtained',
    complete_quest: 'quest_completed'
};

function eventTarget (event: GameEvent): string | null {
    switch (event.type) {
        case 'character_interacted': return event.characterId;
        case 'location_visited': return event.locationId;
        case 'object_interacted': return event.objectId;
        case 'item_obtained': return event.itemId;
        case 'dialogue_choice_selected': return event.choiceId;
        case 'tool_selected': return event.toolId;
        case 'minigame_completed': return event.minigameId;
        case 'discovery_unlocked': return event.discoveryId;
        case 'quest_completed': return event.questId;
        default: return null;
    }
}

export class QuestEngine {
    private readonly questsById: Map<string, QuestDefinition>;

    constructor (
        private readonly definitions: QuestDefinition[],
        private readonly state: GameState,
        private readonly events: GameEventBus
    ) {
        this.questsById = new Map(definitions.map((quest) => [quest.id, quest]));
        this.refreshAvailability();
        events.on((event) => this.handleEvent(event));
    }

    start (questId: string): boolean {
        const quest = this.questsById.get(questId);
        if (!quest) return false;
        if (!this.isQuestAvailableInMode(questId)) return false;
        this.refreshAvailability();
        if (this.state.questStatus[questId] !== 'available') return false;
        this.state.questStatus[questId] = 'active';
        this.events.emit({ type: 'quest_started', questId });
        return true;
    }

    status (questId: string): QuestStatus {
        return this.state.questStatus[questId] ?? 'locked';
    }

    has (questId: string): boolean {
        return this.questsById.has(questId);
    }

    list (status?: string): QuestDefinition[] {
        return this.definitions.filter((quest) => this.isQuestAvailableInMode(quest.id)
            && (!status || this.status(quest.id) === status));
    }

    objectiveComplete (objectiveId: string): boolean {
        return this.state.objectiveProgress[objectiveId] === true;
    }

    festivalReady (boroughQuestIds: string[]): boolean {
        return boroughQuestIds.length === 4
            && boroughQuestIds.every((questId) => this.status(questId) === 'completed');
    }

    private handleEvent (event: GameEvent): void {
        if (event.type === 'minigame_completed' && event.result !== 'success') return;
        if (event.type === 'quest_started') {
            this.start(event.questId);
            return;
        }
        const target = eventTarget(event);
        if (target === null) return;

        for (const quest of this.definitions) {
            if (this.status(quest.id) !== 'active') continue;
            for (const objective of quest.objectives) {
                if (this.objectiveComplete(objective.id)) continue;
                if (OBJECTIVE_EVENT[objective.type] !== event.type) continue;
                if (objective.targetId !== '*' && objective.targetId !== target) continue;
                this.state.objectiveProgress[objective.id] = true;
                this.events.emit({ type: 'quest_objective_completed', objectiveId: objective.id, questId: quest.id });
            }
            if (quest.objectives.every((objective) => this.objectiveComplete(objective.id))) {
                this.state.questStatus[quest.id] = 'completed';
                this.grantRewards(quest.rewardIds);
                for (const unlockId of quest.unlockIds) {
                    if (unlockId.startsWith('connection.')) {
                        const boroughId = unlockId.replace('connection.', '') as 'supports' | 'businesses' | 'banks' | 'partnerships';
                        if (boroughId === 'supports' || boroughId === 'businesses' || boroughId === 'banks' || boroughId === 'partnerships') {
                            if (!this.state.connections[boroughId]) {
                                this.state.connections[boroughId] = true;
                                this.events.emit({ type: 'connection_completed', boroughId });
                            }
                        }
                    }
                    this.state.worldFlags[unlockId] = true;
                    this.events.emit({ type: 'world_flag_changed', flagId: unlockId, value: true });
                }
                this.events.emit({ type: 'quest_completed', questId: quest.id });

                if (this.state.modeId === 'mode.full'
                    && this.state.connections.supports
                    && this.state.connections.businesses
                    && this.state.connections.banks
                    && this.state.connections.partnerships) {
                    this.state.worldFlags['world.festival_ready'] = true;
                    this.events.emit({ type: 'festival_ready' });
                    this.events.emit({ type: 'world_flag_changed', flagId: 'world.festival_ready', value: true });
                } else if (this.state.modeId !== 'mode.full') {
                    const focusedMatches: Record<string, 'supports' | 'businesses' | 'banks' | 'partnerships'> = {
                        'mode.supports': 'supports',
                        'mode.businesses': 'businesses',
                        'mode.banks': 'banks',
                        'mode.partnerships': 'partnerships'
                    };
                    const boroughId = focusedMatches[this.state.modeId];
                    if (boroughId && this.state.connections[boroughId]) {
                        this.events.emit({ type: 'journey_complete', modeId: this.state.modeId });
                    }
                }
                this.refreshAvailability();
            }
        }
    }

    refreshAvailability (): void {
        for (const quest of this.definitions) {
            if (!this.isQuestAvailableInMode(quest.id)) {
                this.state.questStatus[quest.id] = 'locked';
                continue;
            }
            if (this.status(quest.id) === 'completed' || this.status(quest.id) === 'active') continue;
            const available = quest.prerequisites.every((id) => this.status(id) === 'completed');
            this.state.questStatus[quest.id] = available ? 'available' : 'locked';
        }
    }

    private isQuestAvailableInMode (questId: string): boolean {
        if (this.state.modeId === 'mode.full') return true;
        const focusedQuest: Record<string, string> = {
            'mode.supports': 'quest.supports',
            'mode.businesses': 'quest.businesses',
            'mode.banks': 'quest.banks',
            'mode.partnerships': 'quest.partnerships'
        };
        return focusedQuest[this.state.modeId] === questId;
    }

    private grantRewards (rewardIds: string[]): void {
        for (const rewardId of rewardIds) {
            if (rewardId.startsWith('achievement.') && !this.state.achievements.includes(rewardId)) {
                this.state.achievements.push(rewardId);
            } else if (rewardId.startsWith('item.') && !this.state.questItems.includes(rewardId)) {
                this.state.questItems.push(rewardId);
            } else if (rewardId.startsWith('mode.') && !this.state.unlockedToolModes.includes(rewardId)) {
                this.state.unlockedToolModes.push(rewardId);
            } else if (rewardId.startsWith('world.') && !this.state.worldFlags[rewardId]) {
                this.state.worldFlags[rewardId] = true;
                this.events.emit({ type: 'world_flag_changed', flagId: rewardId, value: true });
            } else if (rewardId.startsWith('connection.') || rewardId.startsWith('world.connection.')) {
                const boroughId = rewardId.replace('world.', '').replace('connection.', '') as 'supports' | 'businesses' | 'banks' | 'partnerships';
                if (boroughId === 'supports' || boroughId === 'businesses' || boroughId === 'banks' || boroughId === 'partnerships') {
                    if (!this.state.connections[boroughId]) {
                        this.state.connections[boroughId] = true;
                        this.events.emit({ type: 'connection_completed', boroughId });
                    }
                    this.state.worldFlags[`connection.${boroughId}`] = true;
                    this.events.emit({ type: 'world_flag_changed', flagId: `connection.${boroughId}`, value: true });
                }
            }
        }
    }
}