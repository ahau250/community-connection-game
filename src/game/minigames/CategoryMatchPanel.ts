import { GameObjects, Scene } from 'phaser';
import { TEST_MINIGAME } from '../content/GameContent';
import type { MinigameFramework, MinigameResult } from '../systems/MinigameFramework';

export class CategoryMatchPanel {
    private objects: GameObjects.GameObject[] = [];
    private open = false;
    private onResult: ((result: MinigameResult) => void) | null = null;

    constructor (private readonly scene: Scene, private readonly engine: MinigameFramework) {}

    show (onResult: (result: MinigameResult) => void): void {
        this.clear();
        this.open = true;
        this.onResult = onResult;
        this.push(this.scene.add.rectangle(480, 320, 830, 540, 0x142522, 0.9)
            .setScrollFactor(0).setDepth(120));
        this.push(this.scene.add.rectangle(480, 320, 700, 450, 0x1d302d, 0.99)
            .setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(121));
        this.push(this.scene.add.text(480, 130, TEST_MINIGAME.displayName, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '21px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(122));
        this.push(this.scene.add.text(480, 185, TEST_MINIGAME.prompt, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', color: '#fff4d5',
            wordWrap: { width: 580 }, align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(122));

        TEST_MINIGAME.choices.forEach((choice, index) => {
            const y = 270 + index * 67;
            const button = this.scene.add.rectangle(480, y, 560, 52, 0x314942)
                .setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(122)
                .setInteractive({ useHandCursor: true });
            this.push(this.scene.add.text(480, y, `${index + 1}. ${choice.label}`, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', color: '#fff4d5'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(123));
            button.on('pointerdown', () => this.answer(choice.id));
            this.push(button);
        });
        this.push(this.scene.add.text(480, 500, 'ESC cancels. An incorrect card can be retried.', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(123));
    }

    answer (choiceId: string): void {
        if (!this.open) return;
        const result = this.engine.evaluate(TEST_MINIGAME, choiceId);
        if (result.status === 'retry') {
            this.push(this.scene.add.text(480, 460, result.reason ?? 'Try another choice.', {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#f0d98f'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(124));
            return;
        }
        this.finish(result);
    }

    cancel (): void { this.finish({ status: 'cancelled' }); }
    get isOpen (): boolean { return this.open; }

    private finish (result: MinigameResult): void {
        this.open = false;
        const callback = this.onResult;
        this.onResult = null;
        this.clear();
        callback?.(result);
    }

    private push<T extends GameObjects.GameObject> (object: T): T {
        this.objects.push(object);
        return object;
    }

    private clear (): void {
        for (const object of this.objects) object.destroy();
        this.objects = [];
    }
}