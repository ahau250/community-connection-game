import { GameObjects, Scene } from 'phaser';

type Direction = 'down' | 'left' | 'right' | 'up';

const FRAME_START: Record<Direction, number> = {
    down: 0,
    left: 4,
    right: 8,
    up: 12
};

export class Mobi extends GameObjects.Container {
    readonly bodyWidth = 28;
    readonly bodyHeight = 38;
    private sprite: GameObjects.Sprite | null = null;
    private direction: Direction = 'down';

    constructor (scene: Scene, x: number, y: number) {
        super(scene, x, y);
        if (scene.textures.exists('character.mobi.walk')) {
            this.createAnimations(scene);
            this.sprite = scene.add.sprite(0, 24, 'character.mobi.walk', FRAME_START.down)
                .setOrigin(0.5, 1);
            this.add(this.sprite);
        } else {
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
        }
        scene.add.existing(this);
    }

    move (moveX: number, moveY: number): void {
        if (!this.sprite) return;
        this.direction = Math.abs(moveX) >= Math.abs(moveY)
            ? moveX < 0 ? 'left' : 'right'
            : moveY < 0 ? 'up' : 'down';
        this.sprite.play(`mobi.walk.${this.direction}`, true);
    }

    idle (): void {
        if (!this.sprite) return;
        this.sprite.anims.stop();
        this.sprite.setFrame(FRAME_START[this.direction]);
    }

    private createAnimations (scene: Scene): void {
        for (const direction of Object.keys(FRAME_START) as Direction[]) {
            const key = `mobi.walk.${direction}`;
            if (scene.anims.exists(key)) continue;
            const start = FRAME_START[direction];
            scene.anims.create({
                key,
                frames: scene.anims.generateFrameNumbers('character.mobi.walk', {
                    start,
                    end: start + 3
                }),
                frameRate: 6,
                repeat: -1
            });
        }
    }
}