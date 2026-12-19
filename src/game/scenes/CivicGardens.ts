import { REGIONS } from '../state/WorldMap';
import { RegionScene } from './RegionScene';

export class CivicGardens extends RegionScene {
    constructor () { super(REGIONS.CivicGardens); }

    protected override drawObjects (): void {
        if (this.textures.exists('background.civic_gardens')) {
            this.addObstacle({ x: 130, y: 65, width: 390, height: 305 });
            this.addObstacle({ x: 1000, y: 60, width: 490, height: 320 });
            this.addObstacle({ x: 1200, y: 680, width: 330, height: 240 });
            this.addObstacle({ x: 0, y: 650, width: 230, height: 470 });
            return;
        }
        super.drawObjects();
        const buildings = this.add.graphics();
        buildings.fillStyle(0x69543e).fillRect(220, 255, 260, 130);
        buildings.fillStyle(0xe2c993).fillRect(220, 255, 260, 25);
        buildings.fillStyle(0x5d493b).fillRect(650, 235, 300, 150);
        buildings.fillStyle(0x80b5a4).fillRect(650, 235, 300, 25);
        buildings.fillStyle(0x75624b).fillRect(1110, 255, 270, 130);
        buildings.fillStyle(0xf0d98f).fillRect(1110, 255, 270, 25);
        buildings.fillStyle(0x738a55).fillEllipse(800, 720, 340, 125);
        this.objectLayer.add(buildings);
        this.addObstacle({ x: 220, y: 255, width: 260, height: 130 });
        this.addObstacle({ x: 650, y: 235, width: 300, height: 150 });
        this.addObstacle({ x: 1110, y: 255, width: 270, height: 130 });
    }
}