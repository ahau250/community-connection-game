import { GameObjects, Scene } from 'phaser';

export type VictoryActions = {
    explore: () => void;
    toolkit: () => void;
    replay: () => void;
    full?: () => void;
};

export class VictoryPanel {
    private objects: GameObjects.GameObject[] = [];
    private open = false;

    constructor (private readonly scene: Scene) {}

    showFull (actions: VictoryActions): void {
        this.show('COMMUNITY CHAMPION', 'Four community roles. One stronger community.', actions);
    }

    showJourney (title: string, accomplishments: string, actions: VictoryActions): void {
        this.show(title, accomplishments, actions, true);
    }

    close (): void {
        if (!this.open) return;
        this.open = false;
        this.clear();
    }

    get isOpen (): boolean { return this.open; }

    private show (title: string, subtitle: string, actions: VictoryActions, journey = false): void {
        this.clear();
        this.open = true;
        this.push(this.scene.add.rectangle(480, 320, 830, 540, 0x142522, 0.92).setScrollFactor(0).setDepth(130));
        this.push(this.scene.add.rectangle(480, 320, 700, 450, 0x1d302d, 0.99).setStrokeStyle(5, 0xe8c878).setScrollFactor(0).setDepth(131));
        this.push(this.scene.add.text(480, 150, title, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '28px', color: '#fff1c9', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(132));
        this.push(this.scene.add.text(480, 205, subtitle, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#d9edbd',
            wordWrap: { width: 590 }, align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(132));

        if (journey) {
            const labels: { label: string; action: () => void }[] = [
                { label: 'Try Community Connection', action: actions.full ?? actions.replay },
                { label: 'Choose Another Journey', action: actions.replay }
            ];
            labels.forEach((buttonData, index) => this.addButton(480, 410 + index * 58, buttonData.label, buttonData.action));
        } else {
            this.addButton(480, 320, 'Enter Festival Grounds', actions.explore);
            this.addButton(480, 378, "MOBI's Toolkit", actions.toolkit);
            this.addButton(480, 436, 'Play Again', actions.replay);
        }
    }

    private addButton (x: number, y: number, label: string, action: () => void): void {
        const button = this.scene.add.rectangle(x, y, 430, 48, 0xe9c879)
            .setStrokeStyle(2, 0x443d2b).setScrollFactor(0).setDepth(132)
            .setInteractive({ useHandCursor: true });
        const text = this.scene.add.text(x, y, label, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '15px', color: '#26372e', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(133);
        button.on('pointerdown', () => { this.close(); action(); });
        text.setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.close(); action(); });
        this.push(button);
        this.push(text);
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
