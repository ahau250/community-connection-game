import type { RegionConfig } from '../state/WorldMap';
import { WorldScene } from './WorldScene';

export class RegionScene extends WorldScene {
    constructor (config: RegionConfig) {
        super(config);
    }
}