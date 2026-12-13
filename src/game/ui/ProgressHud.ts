import { GameObjects, Geom, Scene } from 'phaser';
import type { GameState, ModeId } from '../state/GameState';
import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';

const indicators = [
    { id: 'supports', name: COMMUNITY_ROLE_LABELS.supports, color: 0x35afc8, symbol: 'heart' },
    { id: 'businesses', name: COMMUNITY_ROLE_LABELS.businesses, color: 0xd41e3d, symbol: 'storefront' },
    { id: 'banks', name: COMMUNITY_ROLE_LABELS.banks, color: 0x693eb0, symbol: 'columns' },
    { id: 'partnerships', name: COMMUNITY_ROLE_LABELS.partnerships, color: 0xf3be38, symbol: 'rings' }
] as const;

export class ProgressHud {
    private readonly icons: GameObjects.Container[] = [];
    private readonly countText: GameObjects.Text;
    private readonly objectiveText: GameObjects.Text;

    constructor (
        private readonly scene: Scene,
        private readonly state: () => GameState,
        private readonly currentScene: () => string
    ) {
        const startX = 710;
        for (let index = 0; index < indicators.length; index += 1) {
            const indicator = indicators[index];
            const x = startX + index * 48;
            const container = scene.add.container(x, 42).setScrollFactor(0).setDepth(55);
            const circle = scene.add.graphics();
            circle.fillStyle(0x263b37, 0.95).fillCircle(0, 0, 18);
            circle.lineStyle(2, indicator.color).strokeCircle(0, 0, 18);
            container.add(circle);

            const symbol = scene.add.graphics();
            this.drawSymbol(symbol, indicator.symbol, indicator.color);
            container.add(symbol);
            container.setName(indicator.id);
            container.setInteractive(new Geom.Circle(0, 0, 22), Geom.Circle.Contains);
            const label = scene.add.text(x, 68, indicator.name, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '10px', color: '#fff4d5',
                backgroundColor: '#263b37', padding: { x: 5, y: 3 }
            }).setOrigin(0.5).setScrollFactor(0).setDepth(56).setVisible(false);
            container.on('pointerover', () => label.setVisible(true));
            container.on('pointerout', () => label.setVisible(false));
            this.icons.push(container);
        }

        this.countText = scene.add.text(938, 70, '0/4', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 7, y: 4 }
        }).setOrigin(1, 0).setScrollFactor(0).setDepth(55);
        this.objectiveText = scene.add.text(480, 108, '', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 8, y: 5 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(55);
        this.update();
    }

    update (paused = false): void {
        const state = this.state();
        const mode = state.modeId;
        const completed = indicators.filter((indicator) => state.connections[indicator.id]).length;
        if (mode === 'mode.full') this.countText.setText(`${completed}/4`);
        else {
            const selected = this.focusedIndex(mode);
            this.countText.setText(selected >= 0 && state.connections[indicators[selected].id] ? '1/1' : '0/1');
        }

        this.icons.forEach((container, index) => {
            const indicator = indicators[index];
            const selected = mode === 'mode.full' || this.focusedIndex(mode) === index;
            const complete = state.connections[indicator.id];
            container.setAlpha(selected ? 1 : 0.38);
            container.setScale(complete ? 1.12 : 1);
        });

        if (paused) {
            this.countText.setVisible(false);
            this.objectiveText.setVisible(false);
            return;
        }
        this.countText.setVisible(true);
        this.objectiveText.setVisible(true);

        if (mode === 'mode.full') {
            this.objectiveText.setText(this.fullObjective(state));
        } else {
            this.objectiveText.setText(this.focusedObjectiveForScene(mode, state));
        }
    }

    pulse (boroughId: 'supports' | 'businesses' | 'banks' | 'partnerships'): void {
        const index = indicators.findIndex((indicator) => indicator.id === boroughId);
        if (index < 0) return;
        const icon = this.icons[index];
        this.scene.tweens.add({ targets: icon, scale: 1.35, duration: 220, yoyo: true, repeat: 1 });
    }

    private focusedIndex (mode: ModeId): number {
        if (mode === 'mode.supports') return 0;
        if (mode === 'mode.businesses') return 1;
        if (mode === 'mode.banks') return 2;
        if (mode === 'mode.partnerships') return 3;
        return -1;
    }

    private nextFullObjective (state: GameState): string | null {
        if (!state.connections.supports) return 'Walk west to Riverside';
        if (!state.connections.businesses) return 'Walk east to Main Street';
        if (!state.connections.banks) return 'Walk south to the Financial District';
        if (!state.connections.partnerships) return 'Walk north to Civic Gardens';
        return null;
    }

    private fullObjective (state: GameState): string {
        if (this.currentScene() === 'TownHall') return 'TOWN HALL  /  Review progress, then return to Town Square';
        const sceneTargets = ['Riverside', 'MainStreet', 'FinancialDistrict', 'CivicGardens'];
        const target = sceneTargets.find((scene) => !state.connections[this.connectionForScene(scene)]);
        if (target && this.currentScene() === target) return this.boroughAction(target);
        const route = this.nextFullObjective(state);
        return route ? `OBJECTIVE  /  ${route}` : 'RETURN TO THE MAYOR  /  TOWN SQUARE';
    }

    private focusedObjectiveForScene (mode: ModeId, state: GameState): string {
        const index = this.focusedIndex(mode);
        const targetScene = indicators[index]?.id === 'supports' ? 'Riverside'
            : indicators[index]?.id === 'businesses' ? 'MainStreet'
                : indicators[index]?.id === 'banks' ? 'FinancialDistrict'
                    : 'CivicGardens';
        if (state.connections[indicators[index].id]) return 'JOURNEY COMPLETE  /  Return to Town Square';
        if (this.currentScene() === 'TownHall') return 'TOWN HALL  /  Review progress, then return to Town Square';
        if (this.currentScene() === targetScene) return this.boroughAction(targetScene);
        return `OBJECTIVE  /  ${this.focusedObjective(mode)}`;
    }

    private connectionForScene (scene: string): 'supports' | 'businesses' | 'banks' | 'partnerships' {
        if (scene === 'Riverside') return 'supports';
        if (scene === 'MainStreet') return 'businesses';
        if (scene === 'FinancialDistrict') return 'banks';
        return 'partnerships';
    }

    private boroughAction (scene: string): string {
        const actions: Record<string, string> = {
            Riverside: 'MEET ELEANOR  /  Discover a local business with Townica',
            MainStreet: 'VISIT WILLOW CUPCAKERY  /  Review the Market Make-Up report with Nina',
            FinancialDistrict: 'ENTER HARBOR COMMUNITY BANK  /  Explore the Commercial Prospecting report',
            CivicGardens: 'MEET SARAH AND GRACE  /  Discover a community story'
        };
        return actions[scene] ?? 'Continue your community connection';
    }

    private focusedObjective (mode: ModeId): string {
        if (mode === 'mode.supports') return 'Walk west to Riverside';
        if (mode === 'mode.businesses') return 'Walk east to Main Street';
        if (mode === 'mode.banks') return 'Walk south to the Financial District';
        if (mode === 'mode.partnerships') return 'Walk north to Civic Gardens';
        return 'Community Connection';
    }

    private drawSymbol (graphics: GameObjects.Graphics, symbol: string, color: number): void {
        graphics.fillStyle(color);
        if (symbol === 'heart') {
            graphics.fillCircle(-6, -3, 5);
            graphics.fillCircle(6, -3, 5);
            graphics.fillTriangle(-11, 0, 11, 0, 0, 12);
        } else if (symbol === 'storefront') {
            graphics.fillRect(-10, -5, 20, 13);
            graphics.fillRect(-12, -11, 24, 5);
        } else if (symbol === 'columns') {
            graphics.fillTriangle(-10, -8, 10, -8, 0, -14);
            graphics.fillRect(-9, -5, 18, 3);
            graphics.fillRect(-7, -2, 4, 10);
            graphics.fillRect(3, -2, 4, 10);
        } else {
            graphics.lineStyle(3, color).strokeCircle(-5, 0, 7);
            graphics.lineStyle(3, color).strokeCircle(5, 0, 7);
        }
    }
}
