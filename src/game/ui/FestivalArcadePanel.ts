import { GameObjects, Scene } from 'phaser';
import { FESTIVAL_ARCADE_DEFINITIONS, type FestivalArcadeDefinition } from '../content/FestivalContent';
import { gameSession } from '../state/GameSession';

type ArcadePhase = 'instructions' | 'playing' | 'finished';

export class FestivalArcadePanel {
    private objects: GameObjects.GameObject[] = [];
    private open = false;
    private game!: FestivalArcadeDefinition;
    private phase: ArcadePhase = 'instructions';
    private score = 0;
    private elapsed = 0;
    private round = 0;
    private throws = 0;
    private targetX = 480;
    private targetDirection = 1;
    private targetValue = 10;
    private basketX = 480;
    private fallingX = 480;
    private fallingY = 250;
    private fallingGood = true;
    private lane = 1;
    private hearts = 3;
    private dashTicks = 0;
    private memoryCards: string[] = [];
    private memoryFlipped: number[] = [];
    private memoryMatched = new Set<number>();
    private memoryMoves = 0;
    private memoryLocked = false;
    private lastRender = 0;
    private onClose: (() => void) | null = null;

    constructor (private readonly scene: Scene) {}

    show (gameId: FestivalArcadeDefinition['id'], onClose: () => void): void {
        const definition = FESTIVAL_ARCADE_DEFINITIONS.find((item) => item.id === gameId);
        if (!definition) return;
        this.game = definition;
        this.onClose = onClose;
        this.open = true;
        this.resetGame();
        this.render();
    }

    get isOpen (): boolean { return this.open; }

    update (time: number, delta: number): void {
        if (!this.open || this.phase !== 'playing') return;
        this.elapsed += delta / 1000;
        if (this.game.id === 'target_toss') {
            this.targetX += this.targetDirection * delta * 0.12;
            if (this.targetX < 270 || this.targetX > 690) this.targetDirection *= -1;
            if (this.elapsed >= 45 || this.throws >= 36) this.finishGame();
        } else if (this.game.id === 'cupcake_catch') {
            this.fallingY += delta * (0.12 + Math.min(this.elapsed, 45) * 0.001);
            if (this.fallingY > 430) this.spawnFallingObject();
            if (this.elapsed >= 45) this.finishGame();
        } else if (this.game.id === 'mobi_dash') {
            if (this.elapsed >= 45 || this.hearts <= 0) this.finishGame();
        } else if (this.game.id === 'memory_match' && this.memoryMatched.size === 12) {
            this.finishGame();
        }
        if (time - this.lastRender > 120) {
            this.lastRender = time;
            this.render();
        }
    }

    handleKey (event: KeyboardEvent): void {
        if (!this.open || this.phase !== 'playing') return;
        if (this.game.id === 'target_toss') {
            if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') this.targetX = Math.max(270, this.targetX - 30);
            if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') this.targetX = Math.min(690, this.targetX + 30);
            if (event.code === 'Space' || event.key === 'Enter') this.throwAtTarget();
        } else if (this.game.id === 'cupcake_catch') {
            if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') this.basketX = Math.max(280, this.basketX - 35);
            if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') this.basketX = Math.min(680, this.basketX + 35);
            if (event.code === 'Space' || event.key === 'Enter') this.catchFallingObject();
        } else if (this.game.id === 'memory_match') {
            if ((event.code === 'Space' || event.key === 'Enter') && !this.memoryLocked) {
                const next = this.memoryCards.findIndex((_card, index) => !this.memoryMatched.has(index) && !this.memoryFlipped.includes(index));
                if (next >= 0) this.flipMemory(next);
            }
        } else if (this.game.id === 'mobi_dash') {
            if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') this.lane = Math.max(0, this.lane - 1);
            if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') this.lane = Math.min(2, this.lane + 1);
            this.dashTicks += 1;
            if (this.dashTicks % 3 === 0) this.score += 10;
            if (this.dashTicks % 7 === 0) this.hearts -= 1;
        }
        this.render();
    }

    close (): void {
        if (!this.open) return;
        this.open = false;
        this.clear();
        const callback = this.onClose;
        this.onClose = null;
        callback?.();
    }

    private resetGame (): void {
        this.phase = 'instructions';
        this.score = 0;
        this.elapsed = 0;
        this.round = 0;
        this.throws = 0;
        this.targetX = 480;
        this.targetDirection = 1;
        this.targetValue = 10;
        this.basketX = 480;
        this.fallingX = 480;
        this.fallingY = 250;
        this.fallingGood = true;
        this.lane = 1;
        this.hearts = 3;
        this.dashTicks = 0;
        this.memoryCards = ['cupcake', 'flower', 'mobi', 'food truck', 'ticket', 'heart', 'cupcake', 'flower', 'mobi', 'food truck', 'ticket', 'heart'];
        this.memoryFlipped = [];
        this.memoryMatched.clear();
        this.memoryMoves = 0;
        this.memoryLocked = false;
    }

    private render (): void {
        this.clear();
        this.push(this.scene.add.rectangle(480, 320, 850, 540, 0x142522, 0.94).setScrollFactor(0).setDepth(150));
        this.push(this.scene.add.rectangle(480, 320, 720, 450, 0x1d302d, 0.99).setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(151));
        this.push(this.scene.add.text(480, 112, `FESTIVAL ARCADE  /  ${this.game.title.toUpperCase()}`, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '20px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152));
        this.push(this.scene.add.text(480, 151, 'Entertainment activity  /  No effect on the main adventure', {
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
        this.pushMessage(`${this.game.instructions}\n\nMouse and keyboard controls are supported.`, 270);
        this.addButton(480, 390, 'Start', () => { this.phase = 'playing'; this.lastRender = 0; this.render(); });
        this.addButton(480, 455, 'Return to Festival Grounds', () => this.close());
    }

    private renderGame (): void {
        const timer = this.game.id === 'memory_match' ? `Moves: ${this.memoryMoves}` : `Time: ${Math.max(0, Math.ceil(45 - this.elapsed))}`;
        const extra = this.game.id === 'target_toss' ? `Throws: ${this.throws}/36` : this.game.id === 'mobi_dash' ? `Hearts: ${this.hearts}` : '';
        this.push(this.scene.add.text(480, 190, `Score: ${this.score}    ${timer}    ${extra}`, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#f0d98f'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(152));
        if (this.game.id === 'target_toss') this.renderTargetToss();
        else if (this.game.id === 'cupcake_catch') this.renderCupcakeCatch();
        else if (this.game.id === 'memory_match') this.renderMemoryMatch();
        else this.renderMobiDash();
        this.addButton(480, 535, 'Return to Festival', () => this.close());
    }

    private renderTargetToss (): void {
        const target = this.scene.add.circle(this.targetX, 320, 42, 0xd41e3d).setStrokeStyle(4, 0xf3be38)
            .setScrollFactor(0).setDepth(153).setInteractive({ useHandCursor: true });
        target.on('pointerdown', () => this.throwAtTarget());
        this.push(target);
        this.push(this.scene.add.circle(this.targetX, 320, 17, 0xf3be38).setScrollFactor(0).setDepth(154));
        this.push(this.scene.add.text(480, 420, 'Aim with arrows/A-D or click the moving target. Space throws.', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
    }

    private renderCupcakeCatch (): void {
        this.push(this.scene.add.rectangle(this.basketX, 430, 120, 35, 0x80b5a4).setStrokeStyle(3, 0xe8c878).setScrollFactor(0).setDepth(153));
        this.push(this.scene.add.text(this.fallingX, this.fallingY, this.fallingGood ? 'CUPCAKE' : 'BURNT', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: this.fallingGood ? '#f3be38' : '#d41e3d'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
        this.push(this.scene.add.text(480, 475, 'Move the basket with A/D or arrows. Space catches the item.', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
    }

    private renderMemoryMatch (): void {
        this.memoryCards.forEach((card, index) => {
            const x = 285 + (index % 4) * 130;
            const y = 270 + Math.floor(index / 4) * 72;
            const visible = this.memoryMatched.has(index) || this.memoryFlipped.includes(index);
            const tile = this.scene.add.rectangle(x, y, 108, 52, visible ? 0x527e62 : 0x314942).setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(153).setInteractive({ useHandCursor: true });
            tile.on('pointerdown', () => this.flipMemory(index));
            this.push(tile);
            this.push(this.scene.add.text(x, y, visible ? card.toUpperCase() : '?', { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#fff4d5', wordWrap: { width: 96 }, align: 'center' }).setOrigin(0.5).setScrollFactor(0).setDepth(154));
        });
    }

    private renderMobiDash (): void {
        this.push(this.scene.add.text(480, 290, `Lane ${['LEFT', 'CENTER', 'RIGHT'][this.lane]}`, { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px', color: '#f3be38' }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
        this.push(this.scene.add.text(480, 350, '★  ★  ★  ★  ★  ★  ★  ★  ★  ★', { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '24px', color: '#f3be38' }).setOrigin(0.5).setScrollFactor(0).setDepth(153));
        this.pushMessage('A/D or arrows change lanes. Avoid obstacles and collect stars.', 435);
    }

    private throwAtTarget (): void {
        if (this.throws >= 36) return;
        this.throws += 1;
        if (Math.abs(this.targetX - 480) < 70) this.score += this.targetValue;
        if (this.throws % 12 === 0) {
            this.round += 1;
            this.targetValue = this.round === 1 ? 20 : 30;
        }
        if (this.throws >= 36) this.finishGame(); else this.render();
    }

    private catchFallingObject (): void {
        if (Math.abs(this.fallingX - this.basketX) < 90) this.score += this.fallingGood ? 10 : -15;
        this.spawnFallingObject();
        this.render();
    }

    private spawnFallingObject (): void {
        this.fallingX = 300 + Math.floor(Math.random() * 360);
        this.fallingY = 250;
        this.fallingGood = Math.random() > 0.2;
    }

    private flipMemory (index: number): void {
        if (this.memoryLocked || this.memoryMatched.has(index) || this.memoryFlipped.includes(index)) return;
        this.memoryFlipped.push(index);
        if (this.memoryFlipped.length === 2) {
            this.memoryMoves += 1;
            const [first, second] = this.memoryFlipped;
            if (this.memoryCards[first] === this.memoryCards[second]) {
                this.memoryMatched.add(first); this.memoryMatched.add(second); this.memoryFlipped = [];
                if (this.memoryMatched.size === 12) this.finishGame(); else this.render();
            } else {
                this.memoryLocked = true; this.render();
                this.scene.time.delayedCall(800, () => { this.memoryFlipped = []; this.memoryLocked = false; this.render(); });
            }
        } else this.render();
    }

    private finishGame (): void {
        this.phase = 'finished';
        const result = this.game.medalMetric === 'moves' ? this.memoryMoves : this.score;
        const goldEligible = this.game.minimumGoldHearts === undefined || this.hearts >= this.game.minimumGoldHearts;
        const medal = this.game.medalMetric === 'moves'
            ? result <= this.game.medalThresholds.gold ? 'gold' : result <= this.game.medalThresholds.silver ? 'silver' : 'bronze'
            : goldEligible && result >= this.game.medalThresholds.gold ? 'gold' : result >= this.game.medalThresholds.silver ? 'silver' : 'bronze';
        this.score = result;
        gameSession.recordFestivalScore(this.game.id, result, medal);
        this.render();
    }

    private renderFinished (): void {
        this.pushMessage(`${this.game.title} complete!\nScore: ${this.score}\nMedal: ${gameSession.state.festivalMedals[this.game.id]?.toUpperCase() ?? 'BRONZE'}`, 280);
        this.addButton(480, 420, 'Retry', () => { this.resetGame(); this.render(); });
        this.addButton(480, 485, 'Return to Festival', () => this.close());
    }

    private isUnlocked (): boolean {
        if (gameSession.isDevelopmentFestivalAccessEnabled()) return true;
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
        this.push(this.scene.add.text(480, y, text, { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#fff4d5', wordWrap: { width: 580 }, align: 'center', lineSpacing: 8 }).setOrigin(0.5).setScrollFactor(0).setDepth(152));
    }

    private addButton (x: number, y: number, label: string, action: () => void): void {
        const button = this.scene.add.rectangle(x, y, 360, 42, 0xe9c879).setStrokeStyle(2, 0x443d2b).setScrollFactor(0).setDepth(153).setInteractive({ useHandCursor: true });
        const text = this.scene.add.text(x, y, label, { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#26372e', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(154);
        button.on('pointerdown', action); text.setInteractive({ useHandCursor: true }).on('pointerdown', action); this.push(button); this.push(text);
    }

    private push<T extends GameObjects.GameObject> (object: T): T { this.objects.push(object); return object; }
    private clear (): void { for (const object of this.objects) object.destroy(); this.objects = []; }
}
