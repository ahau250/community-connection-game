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
