import { REGIONS } from '../state/WorldMap';
import { RegionScene } from './RegionScene';

export class Riverside extends RegionScene {
    constructor () { super(REGIONS.Riverside); }

    protected override drawObjects (): void {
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
    }
}