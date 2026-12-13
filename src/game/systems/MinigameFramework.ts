import type { CategoryMinigameDefinition, MinigameDefinition } from '../content/GameContent';

export type MinigameResult =
    | { status: 'success'; score?: number }
    | { status: 'retry'; reason?: string }
    | { status: 'cancelled' };

export interface MinigameLaunch {
    minigameId: string;
    toolId: string;
    modeId?: string;
}

export class MinigameFramework {
    private active: MinigameLaunch | null = null;

    launch (definition: MinigameDefinition, toolId: string | null, modeId?: string): MinigameLaunch | null {
        if (!toolId || this.active) return null;
        this.active = { minigameId: definition.id, toolId, modeId };
        return this.active;
    }

    evaluate (definition: CategoryMinigameDefinition, choiceId: string): MinigameResult {
        if (!this.active || this.active.minigameId !== definition.id) return { status: 'cancelled' };
        return choiceId === definition.expectedChoiceId
            ? { status: 'success', score: 1 }
            : { status: 'retry', reason: 'Try another card.' };
    }

    close (): MinigameLaunch | null {
        const launch = this.active;
        this.active = null;
        return launch;
    }

    cancel (): MinigameResult {
        this.close();
        return { status: 'cancelled' };
    }

    get isActive (): boolean { return this.active !== null; }

    complete (result: MinigameResult): { launch: MinigameLaunch; result: MinigameResult } | null {
        const launch = this.close();
        return launch ? { launch, result } : null;
    }
}