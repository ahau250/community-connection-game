import { REGIONS } from '../state/WorldMap';
import { RegionScene } from './RegionScene';

export class Riverside extends RegionScene {
    constructor () { super(REGIONS.Riverside); }

    protected override drawObjects (): void {
        if (this.textures.exists('background.riverside')) {
            this.addObstacle({ x: 240, y: 100, width: 230, height: 230 });
            this.addObstacle({ x: 600, y: 70, width: 430, height: 255 });
            this.addObstacle({ x: 1165, y: 65, width: 335, height: 255 });
            this.addObstacle({ x: 690, y: 420, width: 220, height: 185 });
            this.addObstacle({ x: 555, y: 650, width: 220, height: 180 });
            this.addObstacle({ x: 1080, y: 690, width: 320, height: 230 });
            this.addObstacle({ x: 0, y: 650, width: 255, height: 470 });
            return;
        }
        super.drawObjects();
        const park = this.add.graphics();
        park.fillStyle(0x6a483d).fillRect(740, 590, 120, 18);
        park.fillStyle(0xc48c5c).fillRect(752, 608, 12, 30).fillRect(836, 608, 12, 30);
        park.fillStyle(0x8eaa6a).fillCircle(410, 410, 44);
        park.fillStyle(0x8eaa6a).fillCircle(1240, 360, 50);
        park.fillStyle(0xc8ad7b).fillRect(1080, 395, 230, 120);
        park.fillStyle(0xe8c878).fillRect(1080, 395, 230, 18);
        park.fillStyle(0x8b684b).fillRect(270, 250, 90, 14);
        this.objectLayer.add(park);
        this.addObstacle({ x: 1080, y: 395, width: 230, height: 120 });
        this.addObstacle({ x: 740, y: 590, width: 120, height: 48 });
        this.addObstacle({ x: 260, y: 235, width: 110, height: 35 });
    }
}