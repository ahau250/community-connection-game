import { REGIONS } from '../state/WorldMap';
import { RegionScene } from './RegionScene';

export class MainStreet extends RegionScene {
    constructor () { super(REGIONS.MainStreet); }

    protected override drawObjects (): void {
        super.drawObjects();
        const storefronts = this.add.graphics();
        storefronts.fillStyle(0x754f42).fillRect(620, 250, 260, 145);
        storefronts.fillStyle(0xc78167).fillRect(620, 250, 260, 28);
        storefronts.fillStyle(0x342f2b).fillRect(700, 310, 88, 85);
        storefronts.fillStyle(0x7b684b).fillRect(900, 250, 230, 145);
        storefronts.fillStyle(0x7f9b68).fillRect(900, 250, 230, 28);
        storefronts.fillStyle(0x342f2b).fillRect(970, 310, 88, 85);
        storefronts.fillStyle(0x384950).fillRect(1140, 590, 220, 92);
        storefronts.fillStyle(0xe8c878).fillRect(1160, 570, 180, 22);
        this.objectLayer.add(storefronts);
        this.addObstacle({ x: 620, y: 250, width: 260, height: 72 });
        this.addObstacle({ x: 900, y: 250, width: 230, height: 72 });
        this.addObstacle({ x: 1140, y: 590, width: 220, height: 30 });
    }
}