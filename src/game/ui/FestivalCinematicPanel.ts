import { GameObjects, Scene } from 'phaser';
import { FESTIVAL_CINEMATIC_LINES } from '../content/FestivalContent';
import { gameSession } from '../state/GameSession';

export class FestivalCinematicPanel {
    private objects: GameObjects.GameObject[] = [];
    private open = false;
    private index = 0;
    private onComplete: (() => void) | null = null;

    constructor (private readonly scene: Scene) {}

    show (onComplete: () => void): void {
        this.clear();
        this.open = true;
        this.index = 0;
        this.onComplete = onComplete;
        this.render();
    }

    get isOpen (): boolean { return this.open; }

    advance (): void {
        if (!this.open) return;
        this.index += 1;
        if (this.index >= FESTIVAL_CINEMATIC_LINES.length) {
            this.open = false;
            gameSession.state.cinematicComplete = true;
            gameSession.state.festivalAccess = true;
            gameSession.state.worldFlags['festival_unlocked'] = true;
            gameSession.persist();
            const callback = this.onComplete;
            this.onComplete = null;
            this.clear();
            callback?.();
            return;
        }
        this.render();
    }

    close (): void {
        if (this.open) this.advance();
    }

    private render (): void {
        this.clear();
        const line = FESTIVAL_CINEMATIC_LINES[this.index];
        this.push(this.scene.add.rectangle(480, 320, 900, 600, 0x101d20, 0.96)
            .setScrollFactor(0).setDepth(140));
        this.push(this.scene.add.rectangle(480, 235, 760, 260, 0x263e39)
            .setStrokeStyle(3, 0xe8c878).setScrollFactor(0).setDepth(141));
        this.push(this.scene.add.text(480, 82, `COMMUNITY FESTIVAL  /  ${line.sceneLabel.toUpperCase()}`, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', color: '#f0d98f', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(142));
        this.push(this.scene.add.rectangle(270, 235, 180, 190, 0x314942)
            .setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(142));
        if (this.scene.textures.exists(line.portraitId)) {
            this.push(this.scene.add.image(270, 235, line.portraitId).setDisplaySize(120, 160)
                .setScrollFactor(0).setDepth(143));
        } else {
            const portrait = this.scene.add.graphics().setScrollFactor(0).setDepth(143);
            portrait.fillStyle(0xe4c89e).fillCircle(270, 215, 30);
            portrait.fillStyle(0x78a4a0).fillRoundedRect(225, 250, 90, 90, 12);
            this.push(portrait);
        }
        this.push(this.scene.add.text(270, 365, line.speaker, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5', align: 'center',
            wordWrap: { width: 160 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(143));
        this.push(this.scene.add.text(390, 175, line.text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '18px', color: '#fff4d5',
            wordWrap: { width: 470 }, lineSpacing: 8
        }).setScrollFactor(0).setDepth(143));
        this.push(this.scene.add.text(480, 515, 'Click or press Enter / Space to continue', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(143));
        const hit = this.scene.add.rectangle(480, 320, 900, 600, 0xffffff, 0.001)
            .setScrollFactor(0).setDepth(144).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => this.advance());
        this.push(hit);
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
