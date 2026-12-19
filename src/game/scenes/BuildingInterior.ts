import { BUILDING_INTERIORS, type InteriorDefinition } from '../content/Phase3Content';
import { gameSession } from '../state/GameSession';
import type { RegionConfig } from '../state/WorldMap';
import { WorldScene } from './WorldScene';

const DEFAULT_INTERIOR: RegionConfig = {
    key: 'BuildingInterior', name: 'Interior', subtitle: 'Placeholder room',
    ground: 0x665c4d, accent: 0xe8c878, width: 960, height: 640, exits: []
};

export class BuildingInterior extends WorldScene {
    private interiorId = '';
    private roomType: InteriorDefinition['roomType'] = 'chamber';

    constructor () { super(DEFAULT_INTERIOR); }

    override create (data: { interiorId?: string; x?: number; y?: number; spawn?: 'center' } = {}): void {
        const interiorId = data.interiorId ?? gameSession.state.activeInteriorId ?? '';
        const definition = BUILDING_INTERIORS[interiorId];
        if (!definition) {
            this.scene.start('TownSquare', { spawn: 'center' });
            return;
        }
        this.interiorId = interiorId;
        this.roomType = definition.roomType;
        this.config = definition;
        gameSession.state.activeInteriorId = interiorId;
        super.create(data.x !== undefined && data.y !== undefined
            ? { x: data.x, y: data.y }
            : { spawn: data.spawn ?? definition.entrySpawn ?? 'bottom' });
    }

    protected override drawEnvironment (): void {
        if (this.drawBackgroundImage()) {
            this.add.text(this.worldWidth / 2, 43, this.config.name.toUpperCase(), {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#fff4d5', fontStyle: 'bold'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(50);
            return;
        }
        const wall = this.add.graphics();
        wall.fillStyle(0x39453d).fillRect(0, 0, this.worldWidth, this.worldHeight);
        wall.fillStyle(this.config.ground).fillRect(24, 24, this.worldWidth - 48, this.worldHeight - 48);
        wall.fillStyle(this.config.accent, 0.6).fillRect(24, 24, this.worldWidth - 48, 34);
        wall.lineStyle(3, 0xe8c878).strokeRect(24, 24, this.worldWidth - 48, this.worldHeight - 48);
        this.backgroundLayer.add(wall);
        this.add.text(this.worldWidth / 2, 43, this.config.name.toUpperCase(), {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(50);
    }

    protected override drawObjects (): void {
        if (this.backgroundLayer && this.drawnBackgroundIsActive()) {
            if (this.roomType === 'bakery') {
                this.addObstacle({ x: 185, y: 95, width: 590, height: 205 });
                this.addObstacle({ x: 40, y: 430, width: 260, height: 135 });
                this.addObstacle({ x: 655, y: 430, width: 265, height: 135 });
                this.addObstacle({ x: 100, y: 125, width: 120, height: 105 });
                this.addObstacle({ x: 750, y: 125, width: 145, height: 105 });
            } else if (this.roomType === 'florist') {
                this.addObstacle({ x: 65, y: 145, width: 265, height: 90 });
                this.addObstacle({ x: 625, y: 125, width: 270, height: 110 });
                this.addObstacle({ x: 310, y: 260, width: 180, height: 185 });
                this.addObstacle({ x: 535, y: 245, width: 175, height: 195 });
                this.addObstacle({ x: 35, y: 430, width: 230, height: 130 });
                this.addObstacle({ x: 700, y: 400, width: 225, height: 160 });
            } else if (this.roomType === 'college') {
                this.addObstacle({ x: 70, y: 115, width: 290, height: 105 });
                this.addObstacle({ x: 600, y: 110, width: 290, height: 110 });
                this.addObstacle({ x: 175, y: 255, width: 185, height: 85 });
                this.addObstacle({ x: 175, y: 395, width: 185, height: 90 });
                this.addObstacle({ x: 600, y: 250, width: 185, height: 90 });
                this.addObstacle({ x: 600, y: 390, width: 185, height: 65 });
                this.addObstacle({ x: 385, y: 315, width: 190, height: 70 });
            } else if (this.roomType === 'chamber') {
                this.addObstacle({ x: 55, y: 105, width: 250, height: 175 });
                this.addObstacle({ x: 655, y: 105, width: 250, height: 175 });
                this.addObstacle({ x: 290, y: 180, width: 380, height: 140 });
                this.addObstacle({ x: 0, y: 520, width: 335, height: 100 });
                this.addObstacle({ x: 625, y: 520, width: 335, height: 100 });
            } else {
                this.addObstacle({ x: 55, y: 190, width: 240, height: 260 });
                this.addObstacle({ x: 690, y: 190, width: 220, height: 270 });
                this.addObstacle({ x: 310, y: 235, width: 340, height: 170 });
                this.addObstacle({ x: 0, y: 520, width: 310, height: 100 });
                this.addObstacle({ x: 650, y: 520, width: 310, height: 100 });
            }
            return;
        }
        const furnishings = this.add.graphics();
        if (this.roomType === 'bakery') {
            furnishings.fillStyle(0x6a483d).fillRect(120, 250, 250, 40);
            furnishings.fillStyle(0xc48c5c).fillRect(145, 290, 18, 75).fillRect(325, 290, 18, 75);
            furnishings.fillStyle(0xd58c64).fillRect(620, 170, 190, 110);
            this.addObstacle({ x: 120, y: 250, width: 250, height: 40 });
            this.addObstacle({ x: 620, y: 170, width: 190, height: 110 });
        } else if (this.roomType === 'florist') {
            furnishings.fillStyle(0x5c714b).fillRect(120, 250, 220, 42);
            furnishings.fillStyle(0x839d62).fillRect(630, 210, 170, 120);
            furnishings.fillStyle(0xd8bd7f).fillRect(670, 330, 88, 52);
            this.addObstacle({ x: 120, y: 250, width: 220, height: 42 });
            this.addObstacle({ x: 630, y: 210, width: 170, height: 120 });
        } else if (this.roomType === 'college') {
            furnishings.fillStyle(0x594b3d).fillRect(110, 220, 700, 34);
            furnishings.fillStyle(0x85745a).fillRect(230, 365, 500, 48);
            furnishings.fillStyle(0x314942).fillRect(300, 413, 20, 72).fillRect(640, 413, 20, 72);
            this.addObstacle({ x: 110, y: 220, width: 700, height: 34 });
            this.addObstacle({ x: 230, y: 365, width: 500, height: 48 });
        } else {
            furnishings.fillStyle(0x594b3d).fillRect(130, 270, 700, 42);
            furnishings.fillStyle(0x85745a).fillRect(200, 390, 560, 48);
            furnishings.fillStyle(this.config.accent, 0.7).fillRect(680, 180, 130, 70);
            this.addObstacle({ x: 130, y: 270, width: 700, height: 42 });
            this.addObstacle({ x: 200, y: 390, width: 560, height: 48 });
        }
        this.objectLayer.add(furnishings);
    }

    protected override registerInteractions (): void {
        super.registerInteractions();
        this.addInteraction({
            id: `object.${this.interiorId}.exit`, x: this.worldWidth / 2, y: this.worldHeight - 78,
            label: 'Exit to outside', action: () => this.exitInterior()
        });
    }
}
