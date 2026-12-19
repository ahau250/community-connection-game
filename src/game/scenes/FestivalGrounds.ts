import { ALL_CHARACTERS } from '../content/GameContent';
import { FESTIVAL_ARCADE_DEFINITIONS, FESTIVAL_GUESTS } from '../content/FestivalContent';
import { gameSession } from '../state/GameSession';
import type { RegionConfig } from '../state/WorldMap';
import { FestivalArcadePanel } from '../ui/FestivalArcadePanel';
import { WorldScene } from './WorldScene';

const GROUNDS: RegionConfig = {
    key: 'FestivalGrounds', locationId: 'location.festival_grounds', name: 'Festival Grounds', subtitle: 'The Community Festival is open',
    ground: 0x527e62, accent: 0xe8c878, width: 1600, height: 1120, exits: []
};

export class FestivalGrounds extends WorldScene {
    private arcade!: FestivalArcadePanel;
    private removeArcadeKeyboard: (() => void) | null = null;

    constructor () { super(GROUNDS); }

    protected override additionalModalOpen (): boolean { return this.arcade?.isOpen === true; }

    override create (data: { spawn?: 'top' | 'bottom'; x?: number; y?: number } = {}): void {
        if (!gameSession.state.festivalAccess && gameSession.state.worldFlags['festival_unlocked'] !== true
            && !gameSession.isDevelopmentFestivalAccessEnabled()) {
            this.scene.start('TownSquare', { spawn: 'center' });
            return;
        }
        super.create(data);
        this.arcade = new FestivalArcadePanel(this);
        const arcadeKeyboard = (event: KeyboardEvent): void => {
            if (event.key === 'Escape' && this.arcade.isOpen) this.arcade.close();
            else this.arcade.handleKey(event);
        };
        this.input.keyboard!.on('keydown', arcadeKeyboard);
        this.removeArcadeKeyboard = () => this.input.keyboard!.off('keydown', arcadeKeyboard);
        const removeGuestDiscovery = gameSession.events.on((event) => {
            if (event.type === 'character_interacted') {
                gameSession.state.festivalDiscoveries[event.characterId] = true;
                gameSession.persist();
            }
        });
        this.events.once('shutdown', () => {
            this.removeArcadeKeyboard?.();
            this.removeArcadeKeyboard = null;
            removeGuestDiscovery();
        });
    }

    protected override drawEnvironment (): void {
        if (this.drawBackgroundImage()) {
            this.add.text(this.worldWidth / 2, 35, 'FESTIVAL GROUNDS  /  THE COMMUNITY FESTIVAL IS OPEN', {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#fff4d5', fontStyle: 'bold',
                backgroundColor: '#263b37', padding: { x: 10, y: 6 }
            }).setOrigin(0.5).setScrollFactor(0).setDepth(50);
            return;
        }
        const ground = this.add.graphics();
        ground.fillStyle(0x527e62).fillRect(0, 0, this.worldWidth, this.worldHeight);
        ground.fillStyle(0xc8ad7b).fillRect(0, 500, this.worldWidth, 120);
        ground.fillStyle(0xe2c993, 0.6).fillRect(0, 555, this.worldWidth, 10);
        ground.fillStyle(0xc8ad7b).fillRect(700, 0, 120, this.worldHeight);
        ground.fillStyle(0xe2c993, 0.6).fillRect(755, 0, 10, this.worldHeight);
        this.backgroundLayer.add(ground);
        this.add.text(this.worldWidth / 2, 35, 'FESTIVAL GROUNDS  /  THE COMMUNITY FESTIVAL IS OPEN', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '17px', color: '#fff4d5', fontStyle: 'bold',
            backgroundColor: '#263b37', padding: { x: 10, y: 6 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(50);
    }

    protected override drawObjects (): void {
        if (this.textures.exists('background.festival_grounds')) {
            this.addObstacle({ x: 660, y: 25, width: 280, height: 180 });
            this.addObstacle({ x: 125, y: 70, width: 310, height: 190 });
            this.addObstacle({ x: 1160, y: 70, width: 315, height: 190 });
            this.addObstacle({ x: 155, y: 680, width: 370, height: 235 });
            this.addObstacle({ x: 1040, y: 690, width: 430, height: 235 });
            this.addObstacle({ x: 690, y: 445, width: 220, height: 170 });
            this.addObstacle({ x: 360, y: 690, width: 205, height: 175 });
            this.addObstacle({ x: 980, y: 690, width: 110, height: 175 });
            return;
        }
        const objects = this.add.graphics();
        objects.fillStyle(0x594b3d).fillRect(640, 120, 320, 130);
        objects.fillStyle(0xd41e3d).fillTriangle(600, 120, 1000, 120, 800, 40);
        objects.fillStyle(0xe8c878).fillRect(710, 175, 180, 34);
        objects.fillStyle(0x754f42).fillRect(170, 350, 190, 110);
        objects.fillStyle(0xd58c64).fillRect(150, 330, 230, 24);
        objects.fillStyle(0x6a483d).fillRect(450, 760, 190, 110);
        objects.fillStyle(0xd41e3d).fillRect(430, 740, 230, 24);
        objects.fillStyle(0x594b3d).fillRect(1040, 760, 200, 110);
        objects.fillStyle(0x693eb0).fillRect(1020, 740, 240, 24);
        objects.fillStyle(0x5c714b).fillRect(1280, 350, 170, 120);
        objects.fillStyle(0xf3be38).fillRect(1260, 330, 210, 24);
        objects.fillStyle(0x7b684b).fillRect(1230, 760, 180, 90);
        objects.fillStyle(0xf0d98f).fillRect(1210, 740, 220, 22);
        this.objectLayer.add(objects);
        this.addObstacle({ x: 640, y: 120, width: 320, height: 130 });
        this.addObstacle({ x: 170, y: 350, width: 190, height: 110 });
        this.addObstacle({ x: 450, y: 760, width: 190, height: 110 });
        this.addObstacle({ x: 1040, y: 760, width: 200, height: 110 });
        this.addObstacle({ x: 1280, y: 350, width: 170, height: 120 });
        this.addObstacle({ x: 1230, y: 760, width: 180, height: 90 });
    }

    protected override registerInteractions (): void {
        this.addInteraction({ id: 'object.festival.exit', x: 800, y: 1040, label: 'Return to Town Square', action: () => this.scene.start('TownSquare', { spawn: 'center' }) });
        this.addInteraction({ id: 'object.festival.stage', x: 800, y: 285, label: 'Main stage', dialogue: 'The stage is ready for festival announcements.' });
        this.addInteraction({ id: 'object.festival.prize_booth', x: 1320, y: 700, label: 'Prize booth', action: () => this.showPrizeBooth() });
        const arcadePositions: Record<string, { x: number; y: number }> = {
            target_toss: { x: 250, y: 300 }, cupcake_catch: { x: 540, y: 700 }, memory_match: { x: 920, y: 700 }, mobi_dash: { x: 1380, y: 300 }
        };
        for (const definition of FESTIVAL_ARCADE_DEFINITIONS) {
            const position = arcadePositions[definition.id];
            this.addInteraction({
                id: `object.festival.arcade.${definition.id}`, x: position.x, y: position.y,
                label: definition.title, action: () => this.openArcade(definition.id)
            });
        }
        for (const guest of FESTIVAL_GUESTS) {
            const character = ALL_CHARACTERS.find((item) => item.id === guest.characterId);
            if (!character) continue;
            if ((character.assetStatus === 'approved' || character.assetStatus === 'provisional')
                && character.assetRef && this.textures.exists(character.id)) {
                this.characterLayer.add(this.add.image(guest.x, guest.y, character.id)
                    .setOrigin(0.5, 1)
                    .setDisplaySize(character.displayWidth ?? 64, character.displayHeight ?? 96));
            } else {
                const guestGraphic = this.add.graphics();
                guestGraphic.fillStyle(0x263b37).fillRect(guest.x - 20, guest.y + 1, 40, 7);
                guestGraphic.fillStyle(0xe4c89e).fillRect(guest.x - 16, guest.y - 44, 32, 18);
                guestGraphic.fillStyle(0x78a4a0).fillRect(guest.x - 22, guest.y - 25, 44, 28);
                this.characterLayer.add(guestGraphic);
            }
            const name = this.add.text(guest.x, guest.y + 19, character.interactionLabel, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#fff4d5', backgroundColor: '#263b37', padding: { x: 5, y: 3 }
            }).setOrigin(0.5, 0);
            this.characterLayer.add(name);
            if (character.conversationId) this.interactions.register({
                id: character.id, x: guest.x, y: guest.y, label: character.interactionLabel,
                isCharacter: true, conversationId: character.conversationId
            });
        }
    }

    update (time: number, delta: number): void {
        if (this.arcade?.isOpen) {
            this.arcade.update(time, delta);
            return;
        }
        super.update(time, delta);
    }

    private openArcade (gameId: 'target_toss' | 'cupcake_catch' | 'memory_match' | 'mobi_dash'): void {
        this.arcade.show(gameId, () => gameSession.persist());
    }

    private showPrizeBooth (): void {
        const medals = Object.entries(gameSession.state.festivalMedals);
        const text = medals.length
            ? medals.map(([id, medal]) => `${id.replace(/_/g, ' ')}: ${medal.toUpperCase()} (${gameSession.state.festivalBestScores[id] ?? 0})`).join('\n')
            : 'No arcade medals earned yet. Play a game to earn a prize.';
        this.showFeedback('PRIZE BOOTH', text);
    }
}
