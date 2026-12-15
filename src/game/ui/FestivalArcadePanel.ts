import { GameObjects, Scene } from 'phaser';
import { FESTIVAL_ARCADE_DEFINITIONS, type FestivalArcadeDefinition } from '../content/FestivalContent';
import { gameSession } from '../state/GameSession';

export class FestivalArcadePanel {
    private objects: GameObjects.GameObject[] = [];
    private open = false;
    private game!: FestivalArcadeDefinition;
    private phase: 'instructions' | 'playing' | 'finished' = 'instructions';
    private score = 0;
    private round = 0;
    private firstMemory = '';
    private matchedMemory = new Set<string>();
    private onClose: (() => void) | null = null;

    constructor (private readonly scene: Scene) {}

    show (gameId: FestivalArcadeDefinition['id'], onClose: () => void): void {
        const definition = FESTIVAL_ARCADE_DEFINITIONS.find((item) => item.id === gameId);
        if (!definition) return;
        this.game = definition;
        this.onClose = onClose;
        this.open = true;
        this.phase = 'instructions';
        this.score = 0;
        this.round = 0;
        this.firstMemory = '';
        this.matchedMemory.clear();
        this.render();
    }

    get isOpen (): boolean { return this.open; }

    close (): void {
        if (!this.open) return;
        this.open = false;
        this.clear();
        const callback = this.onClose;
        this.onClose = null;
        callback?.();
    }

    handleKey (event: KeyboardEvent): void {
        if (!this.open || this.phase !== 'playing') return;
        if (this.game.id === 'cupcake_catch') {
            if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') this.score = Math.max(0, this.score - 1);
            if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') this.score += 1;
            if (event.key === 'Enter' || event.code === 'Space') this.advanceRound();
            this.render();
        } else if (this.game.id === 'mobi_dash' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key.toLowerCase() === 'a' || event.key.toLowerCase() === 'd')) {
            this.score += 1;
            if (this.score >= 5) this.finishGame();
            else this.render();
        }
    }

    private render (): void {
        this.clear();
        this.push(this.scene.add.rectangle(480, 320, 850, 540, 0x142522, 0.94).setScrollFactor(0).setDepth(150));
        this.push(this.scene.add.rectangle(480, 320, 720, 450, 0x1d302d, 0.99).setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(151));
        this.push(this.scene.add.text(480, 120, `FESTIVAL ARCADE  /  ${this.game.title.toUpperCase()}`, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '20px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152));
        this.push(this.scene.add.text(480, 165, 'Entertainment activity  /  No effect on the main adventure', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#c6e8d1'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152));

        if (!this.isUnlocked()) {
            this.pushMessage(`LOCKED\n${this.unlockMessage()}`, 270);
            this.addButton(480, 475, 'Return to Festival Grounds', () => this.close());
            return;
        }
        if (this.phase === 'instructions') this.renderInstructions();
        else if (this.phase === 'playing') this.renderGame();
        else this.renderFinished();
    }

    private renderInstructions (): void {
        this.pushMessage(this.game.instructions, 270);
        this.addButton(480, 390, 'Start', () => {
            this.phase = 'playing';
            this.render();
        });
        this.addButton(480, 455, 'Return to Festival Grounds', () => this.close());
    }

    private renderGame (): void {
        this.push(this.scene.add.text(480, 205, `Score: ${this.score}    Round: ${this.round + 1}`, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '15px', color: '#f0d98f'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152));
        if (this.game.id === 'target_toss') this.renderTargetToss();
        else if (this.game.id === 'cupcake_catch') this.renderCupcakeCatch();
        else if (this.game.id === 'memory_match') this.renderMemoryMatch();
        else this.renderMobiDash();
        this.addButton(480, 510, 'Exit Activity', () => this.close());
    }

    private renderTargetToss (): void {
        [300, 480, 660].forEach((x, index) => {
            if (index < this.round) return;
            const target = this.scene.add.circle(x, 330, 48, 0xd41e3d).setStrokeStyle(4, 0xf3be38)
                .setScrollFactor(0).setDepth(153).setInteractive({ useHandCursor: true });
            target.on('pointerdown', () => this.advanceRound());
            this.push(target);
            this.push(this.scene.add.circle(x, 330, 20, 0xf3be38).setScrollFactor(0).setDepth(154));
        });
    }

    private renderCupcakeCatch (): void {
        this.pushMessage('Move the basket with A/D or arrows. Press Enter/Space to catch.', 300);
        this.push(this.scene.add.rectangle(480 + (this.score - 1) * 24, 390, 120, 35, 0x80b5a4)
            .setStrokeStyle(3, 0xe8c878).setScrollFactor(0).setDepth(153));
        this.push(this.scene.add.text(480, 280, 'CUPCAKE', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '22px', color: '#f3be38'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
    }

    private renderMemoryMatch (): void {
        const cards = ['mayor', 'biscuit', 'mayor', 'biscuit'];
        cards.forEach((card, index) => {
            const x = 360 + (index % 2) * 240;
            const y = 300 + Math.floor(index / 2) * 90;
            const visible = this.matchedMemory.has(`${index}`) || this.firstMemory === `${index}`;
            const tile = this.scene.add.rectangle(x, y, 150, 60, visible ? 0x527e62 : 0x314942)
                .setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(153).setInteractive({ useHandCursor: true });
            tile.on('pointerdown', () => this.flipMemory(`${index}`, card));
            this.push(tile);
            this.push(this.scene.add.text(x, y, visible ? card.toUpperCase() : '?', {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', color: '#fff4d5'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(154));
        });
    }

    private renderMobiDash (): void {
        this.pushMessage('Use A/D or arrows to dodge and collect stars.', 300);
        this.push(this.scene.add.text(480, 390, '★  ★  ★  ★  ★', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '30px', color: '#f3be38'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
    }

    private flipMemory (index: string, card: string): void {
        if (!this.firstMemory) {
            this.firstMemory = index;
            this.render();
            return;
        }
        const firstCard = ['mayor', 'biscuit', 'mayor', 'biscuit'][Number(this.firstMemory)];
        if (firstCard === card && this.firstMemory !== index) {
            this.matchedMemory.add(this.firstMemory);
            this.matchedMemory.add(index);
            this.score += 1;
            if (this.matchedMemory.size === 4) this.finishGame();
        }
        this.firstMemory = '';
        this.render();
    }

    private advanceRound (): void {
        this.score += 1;
        this.round += 1;
        if (this.round >= (this.game.id === 'target_toss' ? 3 : 7)) this.finishGame();
        else this.render();
    }

    private finishGame (): void {
        this.phase = 'finished';
        const medal = this.score >= this.game.medalThresholds.gold ? 'gold'
            : this.score >= this.game.medalThresholds.silver ? 'silver' : 'bronze';
        gameSession.recordFestivalScore(this.game.id, this.score, medal);
        this.render();
    }

    private renderFinished (): void {
        this.pushMessage(`${this.game.title} complete!\nScore: ${this.score}\nMedal: ${gameSession.state.festivalMedals[this.game.id]?.toUpperCase() ?? 'BRONZE'}`, 280);
        this.addButton(480, 420, 'Retry', () => {
            this.phase = 'instructions';
            this.score = 0;
            this.round = 0;
            this.firstMemory = '';
            this.matchedMemory.clear();
            this.render();
        });
        this.addButton(480, 485, 'Return to Festival Grounds', () => this.close());
    }

    private isUnlocked (): boolean {
        if (this.game.unlockFlag === 'festival_access') return gameSession.state.festivalAccess || gameSession.state.worldFlags['festival_unlocked'] === true;
        return gameSession.state.worldFlags[this.game.unlockFlag ?? ''] === true;
    }

    private unlockMessage (): string {
        if (this.game.id === 'cupcake_catch') return 'Complete Nina’s expanded website-interest storyline.';
        if (this.game.id === 'memory_match') return 'Complete Theo’s Sprocket/college storyline.';
        if (this.game.id === 'mobi_dash') return 'Complete Milo’s food-truck storyline.';
        return 'Complete the Community Connection adventure.';
    }

    private pushMessage (text: string, y: number): void {
        this.push(this.scene.add.text(480, y, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#fff4d5',
            wordWrap: { width: 580 }, align: 'center', lineSpacing: 8
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152));
    }

    private addButton (x: number, y: number, label: string, action: () => void): void {
        const button = this.scene.add.rectangle(x, y, 360, 42, 0xe9c879)
            .setStrokeStyle(2, 0x443d2b).setScrollFactor(0).setDepth(153)
            .setInteractive({ useHandCursor: true });
        const text = this.scene.add.text(x, y, label, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#26372e', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(154);
        button.on('pointerdown', action);
        text.setInteractive({ useHandCursor: true }).on('pointerdown', action);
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
