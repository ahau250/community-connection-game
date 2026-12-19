import { ALL_CHARACTERS, ALL_CONVERSATIONS, ALL_LOCATIONS, ALL_QUESTS, FOCUSED_BONUS_QUESTS } from '../content/GameContent';
import { AchievementSystem } from '../systems/AchievementSystem';
import { festivalReady as checkFestivalReady } from '../systems/CommunityProgress';
import { DialogueEngine } from '../systems/DialogueEngine';
import { GameEventBus } from '../systems/GameEvents';
import { MinigameFramework } from '../systems/MinigameFramework';
import { QuestEngine } from '../systems/QuestEngine';
import { ToolSelection } from '../systems/ToolCatalog';
import { createInitialGameState, type GameState, type ModeId } from './GameState';
import { WorldSave } from './WorldSave';
import type { SceneKey } from './WorldMap';

export class GameSession {
    private developmentFestivalAccess = false;
    state: GameState = WorldSave.loadState('mode.full');
    readonly events = new GameEventBus();
    readonly quests = new QuestEngine(ALL_QUESTS, this.state, this.events);
    readonly dialogue = new DialogueEngine(ALL_CONVERSATIONS, ALL_CHARACTERS, this.state, this.events, this.quests);
    readonly tools = new ToolSelection(this.state, this.events);
    readonly minigames = new MinigameFramework();
    readonly achievements = new AchievementSystem(this.state, this.events);

    constructor () {
        this.visitLocation(this.locationId(this.state.scene));
    }

    visitLocation (locationId: string): void {
        const isNew = !this.state.discoveredLocations.includes(locationId);
        if (isNew) this.state.discoveredLocations.push(locationId);
        this.events.emit({ type: 'location_visited', locationId });
        if (isNew) this.events.emit({ type: 'discovery_unlocked', discoveryId: locationId });
    }

    setPosition (scene: string, x: number, y: number): void {
        this.state.scene = scene;
        this.state.player = { x, y };
        this.persist();
    }

    enterInterior (interiorId: string, scene: SceneKey, x: number, y: number): void {
        this.state.activeInteriorId = interiorId;
        this.state.interiorReturn = { scene, x, y };
        this.persist();
    }

    leaveInterior (): GameState['interiorReturn'] {
        const returnPoint = this.state.interiorReturn;
        this.state.activeInteriorId = null;
        this.state.interiorReturn = null;
        this.persist();
        return returnPoint;
    }

    setMode (modeId: ModeId): GameState {
        const loaded = WorldSave.loadState(modeId);
        Object.assign(this.state, loaded);
        this.prepareModeProgress(modeId);
        this.persist();
        return this.state;
    }

    resetMode (modeId: ModeId): void {
        this.minigames.cancel();
        Object.assign(this.state, createInitialGameState(modeId));
        this.prepareModeProgress(modeId);
        this.persist();
    }

    focusedBonusComplete (): boolean {
        if (this.state.modeId === 'mode.full') return false;
        return this.quests.status(FOCUSED_BONUS_QUESTS[this.state.modeId]) === 'completed';
    }

    persist (): void {
        const saved = WorldSave.storeState(this.state);
        this.events.emit({ type: saved ? 'save_completed' : 'save_failed' });
    }

    festivalReady (): boolean {
        return checkFestivalReady(this.state);
    }

    unlockFestival (): boolean {
        if (!this.festivalReady()) return false;
        if (!this.state.worldFlags.festival_unlocked) {
            this.state.worldFlags.festival_unlocked = true;
            this.state.festivalAccess = true;
            this.events.emit({ type: 'world_flag_changed', flagId: 'festival_unlocked', value: true });
        }
        this.persist();
        return true;
    }

    recordFestivalScore (gameId: string, score: number, medal: 'bronze' | 'silver' | 'gold'): void {
        this.state.festivalBestScores[gameId] = Math.max(this.state.festivalBestScores[gameId] ?? 0, score);
        const rank = { bronze: 1, silver: 2, gold: 3 };
        const current = this.state.festivalMedals[gameId];
        if (!current || rank[medal] > rank[current]) this.state.festivalMedals[gameId] = medal;
        this.persist();
    }

    enableDevelopmentFestival (): void {
        this.developmentFestivalAccess = true;
    }

    resetDevelopmentArcade (): void {
        this.state.festivalBestScores = {};
        this.state.festivalMedals = {};
    }

    isDevelopmentFestivalAccessEnabled (): boolean {
        return this.developmentFestivalAccess;
    }

    reset (): void {
        Object.assign(this.state, createInitialGameState());
        this.minigames.cancel();
        this.quests.refreshAvailability();
        WorldSave.clear();
        this.visitLocation('location.town_square');
        this.persist();
    }

    locationId (scene: string): string {
        if (scene === 'BuildingInterior' && this.state.activeInteriorId) return this.state.activeInteriorId;
        return ALL_LOCATIONS.find((location) => location.sceneId === scene)?.id
            ?? `location.${scene.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase()}`;
    }

    private prepareModeProgress (modeId: ModeId): void {
        this.quests.refreshAvailability();
        if (modeId === 'mode.full') return;
        this.quests.start(FOCUSED_BONUS_QUESTS[modeId]);
        const routes: Record<Exclude<ModeId, 'mode.full'>, { scene: SceneKey; x: number; y: number; interiors?: string[] }> = {
            'mode.supports': { scene: 'Riverside', x: 560, y: 560 },
            'mode.businesses': { scene: 'MainStreet', x: 1060, y: 650, interiors: ['interior.willow_cupcakery', 'interior.petal_pine'] },
            'mode.banks': { scene: 'FinancialDistrict', x: 640, y: 480 },
            'mode.partnerships': { scene: 'CivicGardens', x: 800, y: 470, interiors: ['interior.chamber_house', 'interior.community_college', 'interior.giving_house'] }
        };
        const route = routes[modeId];
        const inMatchingInterior = this.state.scene === 'BuildingInterior'
            && Boolean(this.state.activeInteriorId && route.interiors?.includes(this.state.activeInteriorId));
        if (this.state.scene !== route.scene && !inMatchingInterior) {
            this.state.scene = route.scene;
            this.state.player = { x: route.x, y: route.y };
            this.state.activeInteriorId = null;
            this.state.interiorReturn = null;
        }
    }
}

export const gameSession = new GameSession();