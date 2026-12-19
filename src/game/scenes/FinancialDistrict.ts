import { REGIONS } from '../state/WorldMap';
import { WorldScene } from './WorldScene';

export class FinancialDistrict extends WorldScene {
    constructor () { super(REGIONS.FinancialDistrict); }

    protected override drawEnvironment (): void {
        if (this.drawBackgroundImage()) {
            this.add.text(this.worldWidth / 2, 70, this.config.name.toUpperCase(), {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '18px', color: '#fff4d5', fontStyle: 'bold'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(50);
            return;
        }
        const room = this.add.graphics();
        room.fillStyle(0x443d50).fillRect(0, 0, this.worldWidth, this.worldHeight);
        room.fillStyle(0x766b7d).fillRect(28, 28, this.worldWidth - 56, this.worldHeight - 56);
        room.fillStyle(0x5d5364).fillRect(30, 30, this.worldWidth - 60, 120);
        room.fillStyle(0xe8c878).fillRect(370, 560, 220, 34);
        room.lineStyle(3, 0xe8c878).strokeRect(28, 28, this.worldWidth - 56, this.worldHeight - 56);
        this.backgroundLayer.add(room);
        this.add.text(this.worldWidth / 2, 70, this.config.name.toUpperCase(), {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '18px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(50);
    }

    protected override drawObjects (): void {
        if (this.textures.exists('background.harbor_community_bank')) {
            this.addObstacle({ x: 35, y: 190, width: 255, height: 160 });
            this.addObstacle({ x: 340, y: 170, width: 285, height: 130 });
            this.addObstacle({ x: 685, y: 185, width: 240, height: 155 });
            this.addObstacle({ x: 35, y: 350, width: 120, height: 75 });
            this.addObstacle({ x: 805, y: 350, width: 120, height: 75 });
            return;
        }
        const furniture = this.add.graphics();
        furniture.fillStyle(0x594b3d).fillRect(80, 320, 220, 54);
        furniture.fillStyle(0x8c7458).fillRect(100, 374, 18, 68).fillRect(260, 374, 18, 68);
        furniture.fillStyle(0x594b3d).fillRect(385, 280, 240, 46);
        furniture.fillStyle(0x8c7458).fillRect(410, 326, 18, 70).fillRect(580, 326, 18, 70);
        furniture.fillStyle(0x594b3d).fillRect(730, 275, 160, 62);
        furniture.fillStyle(0x8c7458).fillRect(748, 337, 18, 76).fillRect(855, 337, 18, 76);
        furniture.fillStyle(0x6a483d).fillRect(430, 560, 100, 32);
        this.objectLayer.add(furniture);
        this.addObstacle({ x: 80, y: 320, width: 220, height: 54 });
        this.addObstacle({ x: 385, y: 280, width: 240, height: 46 });
        this.addObstacle({ x: 730, y: 275, width: 160, height: 62 });
    }

    protected override registerInteractions (): void {
        super.registerInteractions();
        this.addInteraction({
            id: 'object.harbor_bank.exit', x: 480, y: 555,
            label: 'Return to Town Square',
            action: () => this.scene.start('TownSquare', { spawn: 'bottom' })
        });
    }
}