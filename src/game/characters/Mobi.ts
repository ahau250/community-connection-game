import { GameObjects, Scene } from 'phaser';

export class Mobi extends GameObjects.Container {
    readonly bodyWidth = 28;
    readonly bodyHeight = 38;

    constructor (scene: Scene, x: number, y: number) {
        super(scene, x, y);
        const pixels = scene.add.graphics();
        pixels.fillStyle(0x263b37).fillRect(-16, 13, 32, 7);
        pixels.fillStyle(0xf0c69a).fillRect(-11, -16, 22, 18);
        pixels.fillStyle(0x263b37).fillRect(-13, -20, 26, 8);
        pixels.fillStyle(0x273b42).fillRect(-12, 2, 24, 19);
        pixels.fillStyle(0x69c7bd).fillRect(-12, 5, 24, 10);
        pixels.fillStyle(0xe8c878).fillRect(-15, 20, 12, 6);
        pixels.fillStyle(0xe8c878).fillRect(3, 20, 12, 6);
        pixels.fillStyle(0x243b3a).fillRect(-7, -9, 3, 3);
        pixels.fillStyle(0x243b3a).fillRect(4, -9, 3, 3);
        this.add(pixels);
        scene.add.existing(this);
    }
}