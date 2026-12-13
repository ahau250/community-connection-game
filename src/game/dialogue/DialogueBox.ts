import { GameObjects, Scene } from 'phaser';

export interface DialogueOption {
    id: string;
    text: string;
}

export class DialogueBox {
    private objects: GameObjects.GameObject[] = [];
    private open = false;
    private selectedIndex = 0;
    private options: DialogueOption[] = [];
    private onChoose: ((choiceId: string) => void) | null = null;
    private onClose: (() => void) | null = null;

    constructor (private readonly scene: Scene) {}

    show (
        name: string,
        text: string,
        options: DialogueOption[],
        onChoose?: (choiceId: string) => void,
        onClose?: () => void
    ): void {
        this.destroyObjects();
        this.options = options;
        this.selectedIndex = 0;
        this.onChoose = onChoose ?? null;
        this.onClose = onClose ?? null;
        this.open = true;
        this.add(this.scene.add.rectangle(480, 320, 836, 438, 0x142522, 0.84)
            .setScrollFactor(0).setDepth(98));
        this.add(this.scene.add.rectangle(480, 365, 790, 320, 0x1d302d, 0.98)
            .setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(99));
        this.add(this.scene.add.text(110, 229, name, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#f0d98f',
            fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100));
        this.add(this.scene.add.text(110, 267, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#fff4d5',
            wordWrap: { width: 700 }, lineSpacing: 6
        }).setScrollFactor(0).setDepth(100));

        options.forEach((option, index) => {
            const y = 390 + index * 55;
            const button = this.scene.add.rectangle(480, y, 700, 44, 0x314942)
                .setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(100)
                .setInteractive({ useHandCursor: true });
            const label = this.scene.add.text(160, y, `${index + 1}. ${option.text}`, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '15px', color: '#fff4d5'
            }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(101);
            button.on('pointerover', () => button.setFillStyle(0x466354));
            button.on('pointerout', () => button.setFillStyle(0x314942));
            button.on('pointerdown', () => this.choose(index));
            this.add(button);
            this.add(label);
        });
        const close = this.scene.add.text(480, 570, 'ESC  Close', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
        this.add(close);
    }

    close (): void {
        if (!this.open) return;
        this.open = false;
        this.destroyObjects();
        const onClose = this.onClose;
        this.onClose = null;
        this.onChoose = null;
        this.options = [];
        onClose?.();
    }

    choose (index: number): void {
        const option = this.options[index];
        if (!option) return;
        this.onChoose?.(option.id);
    }

    moveSelection (direction: -1 | 1): void {
        if (!this.options.length) return;
        this.selectedIndex = (this.selectedIndex + direction + this.options.length) % this.options.length;
        this.options.forEach((_option, index) => {
            const button = this.objects[index * 2 + 4] as GameObjects.Rectangle | undefined;
            if (button) button.setFillStyle(index === this.selectedIndex ? 0x466354 : 0x314942);
        });
    }

    confirmSelection (): void {
        this.choose(this.selectedIndex);
    }

    get isOpen (): boolean {
        return this.open;
    }

    get currentChoiceCount (): number {
        return this.options.length;
    }

    private add<T extends GameObjects.GameObject> (object: T): T {
        this.objects.push(object);
        return object;
    }

    private destroyObjects (): void {
        for (const object of this.objects) object.destroy();
        this.objects = [];
    }
}