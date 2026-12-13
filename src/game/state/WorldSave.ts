import { WORLD_SCENES, type SceneKey } from './WorldMap';
import { createInitialGameState, migrateGameState, type GameState, type ModeId } from './GameState';

export function modeSaveKey (modeId: ModeId): string {
    return `cc:v2:${modeId}`;
}

const LEGACY_APP_SAVE_KEY = 'acc-town-save-v2';
const LEGACY_SAVE_KEY = 'acc-town-save-v1';

export interface SavedWorld {
    scene: SceneKey;
    x: number;
    y: number;
}

export const WorldSave = {
    loadState (modeId: ModeId = 'mode.full'): GameState {
        try {
            const raw = window.localStorage.getItem(modeSaveKey(modeId));
            if (raw) return migrateGameState(JSON.parse(raw), modeId);
            const appLegacy = window.localStorage.getItem(LEGACY_APP_SAVE_KEY);
            if (modeId === 'mode.full' && appLegacy) return migrateGameState(JSON.parse(appLegacy), modeId);
            const legacy = window.localStorage.getItem(LEGACY_SAVE_KEY);
            return legacy && modeId === 'mode.full'
                ? migrateGameState(JSON.parse(legacy), modeId)
                : createInitialGameState(modeId);
        } catch {
            return createInitialGameState(modeId);
        }
    },

    load (): SavedWorld | null {
        if (!this.hasSave()) return null;
        const state = this.loadState();
        if (!WORLD_SCENES.includes(state.scene as SceneKey)) return null;
        return { scene: state.scene as SceneKey, x: state.player.x, y: state.player.y };
    },

    store (save: SavedWorld): void {
        const state = this.loadState();
        state.scene = save.scene;
        state.player = { x: save.x, y: save.y };
        this.storeState(state);
    },

    storeState (state: GameState): boolean {
        try {
            window.localStorage.setItem(modeSaveKey(state.modeId), JSON.stringify(state));
            return true;
        } catch {
            // The game remains playable when browser storage is unavailable.
            return false;
        }
    },

    hasSave (modeId?: ModeId): boolean {
        try {
            if (modeId) {
                return window.localStorage.getItem(modeSaveKey(modeId)) !== null
                    || (modeId === 'mode.full'
                        && (window.localStorage.getItem(LEGACY_APP_SAVE_KEY) !== null
                            || window.localStorage.getItem(LEGACY_SAVE_KEY) !== null));
            }
            return window.localStorage.getItem(modeSaveKey('mode.full')) !== null
                || window.localStorage.getItem(LEGACY_APP_SAVE_KEY) !== null
                || window.localStorage.getItem(LEGACY_SAVE_KEY) !== null;
        } catch {
            return false;
        }
    },

    clearMode (modeId: ModeId): void {
        try {
            window.localStorage.removeItem(modeSaveKey(modeId));
        } catch {
            // Clearing one mode is best-effort in restricted browser contexts.
        }
    },

    clear (): void {
        try {
            window.localStorage.removeItem(LEGACY_APP_SAVE_KEY);
            window.localStorage.removeItem(LEGACY_SAVE_KEY);
            for (const modeId of ['mode.full', 'mode.supports', 'mode.businesses', 'mode.banks', 'mode.partnerships'] as ModeId[]) {
                window.localStorage.removeItem(modeSaveKey(modeId));
            }
        } catch {
            // Clearing progress is best-effort in restricted browser contexts.
        }
    }
};