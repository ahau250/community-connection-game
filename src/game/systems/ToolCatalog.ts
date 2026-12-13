import { ALL_TOOLS } from '../content/GameContent';
import type { GameState } from '../state/GameState';
import { GameEventBus } from './GameEvents';

export const TOOLS = ALL_TOOLS;

export class ToolSelection {
    constructor (private readonly state: GameState, private readonly events: GameEventBus) {}

    select (toolId: string, modeId?: string): boolean {
        const tool = TOOLS.find((item) => item.id === toolId);
        if (!tool) return false;
        const mode = modeId ? tool.modes.find((item) => item.id === modeId) : undefined;
        if (modeId && !mode) return false;
        if (mode?.unlockFlag && !this.state.worldFlags[mode.unlockFlag]) return false;
        this.state.selectedToolId = toolId;
        this.state.selectedToolModeId = mode?.id ?? null;
        if (mode) this.state.unlockedToolModes = [...new Set([...this.state.unlockedToolModes, mode.id])];
        this.events.emit({ type: 'tool_selected', toolId, modeId: mode?.id });
        return true;
    }

    isCompatible (toolId: string | null, compatibleToolIds?: string[]): boolean {
        if (!toolId || !TOOLS.some((tool) => tool.id === toolId)) return false;
        return !compatibleToolIds || compatibleToolIds.includes(toolId);
    }
}