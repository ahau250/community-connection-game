import type { CharacterDefinition, ConversationDefinition, DialogueChoice, DialogueCondition, DialogueEffect, DialogueNode } from '../content/GameContent';
import type { GameState } from '../state/GameState';
import { GameEventBus } from './GameEvents';
import { QuestEngine } from './QuestEngine';

export class DialogueEngine {
    private conversation: ConversationDefinition | null = null;
    private node: DialogueNode | null = null;

    constructor (
        private readonly conversations: ConversationDefinition[],
        private readonly characters: CharacterDefinition[],
        private readonly state: GameState,
        private readonly events: GameEventBus,
        private readonly quests: QuestEngine
    ) {}

    start (conversationId: string): DialogueNode | null {
        this.conversation = this.conversations.find((item) => item.id === conversationId) ?? null;
        if (!this.conversation) return null;
        const conditionalNode = Object.values(this.conversation.nodes).find((node) =>
            Boolean(node.conditions?.length) && this.conditionsMet(node.conditions)
        );
        this.node = conditionalNode ?? this.conversation.nodes[this.conversation.startNodeId] ?? null;
        if (this.node && !this.conditionsMet(this.node.conditions)) {
            const fallbackNode = Object.values(this.conversation.nodes)
                .find((node) => this.conditionsMet(node.conditions));
            this.node = fallbackNode ?? this.node;
        }
        return this.node;
    }

    current (): DialogueNode | null { return this.node; }

    currentCharacterName (): string {
        return this.characters.find((character) => character.id === this.node?.characterId)?.displayName
            ?? this.node?.characterId ?? 'Unknown character';
    }

    choices (): DialogueChoice[] {
        return (this.node?.choices ?? []).filter((choice) => this.conditionsMet(choice.conditions));
    }

    choose (choiceId: string): { node: DialogueNode | null; closed: boolean } {
        const choice = this.choices().find((item) => item.id === choiceId);
        if (!choice || !this.conversation) return { node: this.node, closed: false };
        for (const effect of choice.effects ?? []) this.applyEffect(effect);
        this.events.emit({ type: 'dialogue_choice_selected', choiceId });
        if (choice.close) {
            this.close();
            return { node: null, closed: true };
        }
        if (choice.nextNodeId) this.node = this.conversation.nodes[choice.nextNodeId] ?? null;
        return { node: this.node, closed: this.node === null };
    }

    close (): void {
        this.node = null;
        this.conversation = null;
    }

    private conditionsMet (conditions: DialogueCondition[] = []): boolean {
        return conditions.every((condition) => {
            if (condition.type === 'quest_completed') return this.quests.status(condition.id) === 'completed';
            if (condition.type === 'quest_active') return this.quests.status(condition.id) === 'active';
            if (condition.type === 'quest_available') return this.quests.status(condition.id) === 'available';
            if (condition.type === 'world_flag') return this.state.worldFlags[condition.id] === true;
            return this.state.selectedToolId === condition.id;
        });
    }

    private applyEffect (effect: DialogueEffect): void {
        if (effect.type === 'start_quest') this.quests.start(effect.questId);
        if (effect.type === 'start_mode_quest') {
            if (this.state.modeId === 'mode.full') this.quests.start('quest.festival');
            else {
                const journeyQuest: Record<string, string> = {
                    'mode.supports': 'quest.bonus.supports',
                    'mode.businesses': 'quest.bonus.businesses',
                    'mode.banks': 'quest.bonus.banks',
                    'mode.partnerships': 'quest.bonus.partnerships'
                };
                const questId = journeyQuest[this.state.modeId];
                if (questId) this.quests.start(questId);
            }
        }
        if (effect.type === 'set_world_flag') {
            this.state.worldFlags[effect.flagId] = effect.value;
            this.events.emit({ type: 'world_flag_changed', flagId: effect.flagId, value: effect.value });
        }
        if (effect.type === 'unlock_discovery') {
            if (!this.state.discoveredLocations.includes(effect.discoveryId)) {
                this.state.discoveredLocations.push(effect.discoveryId);
                this.events.emit({ type: 'discovery_unlocked', discoveryId: effect.discoveryId });
            }
        }
    }
}