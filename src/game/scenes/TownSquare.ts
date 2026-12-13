import { RegionConfig } from '../state/WorldMap';
import { gameSession } from '../state/GameSession';
import { WorldScene } from './WorldScene';

const SQUARE: RegionConfig = {
    key: 'TownSquare', name: 'Town Square', subtitle: 'The heart of ACC Town',
    ground: 0x527e62, accent: 0xe8c878,
    exits: [
        { direction: 'left', target: 'Riverside', spawn: 'right' },
        { direction: 'right', target: 'MainStreet', spawn: 'left' },
        { direction: 'top', target: 'CivicGardens', spawn: 'bottom' },
        { direction: 'bottom', target: 'FinancialDistrict', spawn: 'top' }
    ]
};

export class TownSquare extends WorldScene {
    constructor () {
        super(SQUARE);
    }

    create (data: { spawn?: 'left' | 'right' | 'top' | 'bottom' | 'center'; x?: number; y?: number } = {}): void {
        super.create(data);
        if (!gameSession.state.worldFlags['world.mayor_intro_seen']
            && !gameSession.state.victoryShown
            && gameSession.state.scene === 'TownSquare') {
            this.startConversation('conversation.mayor');
        }
    }

    protected override drawObjects (): void {
        super.drawObjects();
        const art = this.add.graphics();
        art.fillStyle(0x71604c).fillRect(650, 155, 300, 195);
        art.fillStyle(0x9b624c).fillRect(620, 130, 360, 48);
        art.fillStyle(0xe4c580).fillRect(772, 250, 56, 100);
        art.fillStyle(0x5c9b8a).fillCircle(800, 598, 82);
        art.fillStyle(0x80c7b2).fillCircle(800, 598, 56);
        art.fillStyle(0xe3ce99).fillCircle(800, 598, 25);
        art.fillStyle(0x6a483d).fillRect(1160, 720, 155, 22);
        art.fillStyle(0xc48c5c).fillRect(1174, 742, 13, 35);
        art.fillStyle(0xc48c5c).fillRect(1288, 742, 13, 35);
        art.fillStyle(0x6a483d).fillRect(548, 728, 112, 16);
        art.fillStyle(0xc48c5c).fillRect(558, 744, 12, 30);
        art.fillStyle(0xc48c5c).fillRect(638, 744, 12, 30);
        this.objectLayer.add(art);
        if (gameSession.state.worldFlags['world.festival_ready']) this.showFestivalDecorations();
        const removeListener = gameSession.events.on((event) => {
            if (event.type === 'world_flag_changed'
                && (event.flagId === 'world.festival_ready' || event.flagId === 'festival_unlocked')
                && event.value) this.showFestivalDecorations();
        });
        this.events.once('shutdown', removeListener, this);

        this.addObstacle({ x: 620, y: 285, width: 152, height: 52 });
        this.addObstacle({ x: 828, y: 285, width: 152, height: 52 });
        this.addObstacle({ x: 730, y: 530, width: 140, height: 136 });
        this.addObstacle({ x: 1160, y: 720, width: 155, height: 57 });
    }

    protected override registerInteractions (): void {
        this.addInteraction({
            x: 800, y: 355, label: 'Town Hall',
            dialogue: 'Your home and progress hub. Step inside?',
            action: () => this.scene.start('TownHall', { spawn: 'bottom' })
        });
        this.addInteraction({
            x: 1235, y: 690, label: 'Festival board',
            dialogue: 'The festival is just getting started. New community activities will appear here as the town grows.'
        });
        this.addInteraction({
            x: 800, y: 598, label: 'Town fountain',
            dialogue: 'A quiet spot at the center of town. The paths lead to every neighborhood.'
        });
        this.addInteraction({
            x: 1370, y: 670, id: 'object.festival.stage', label: 'Festival stage',
            action: () => {
                if (!gameSession.unlockFestival()) {
                    this.showFeedback('FESTIVAL STAGE', 'The finale unlocks when the four borough main stories are complete. Those story packages have not been authored yet.');
                    return;
                }
                this.showFeedback('COMMUNITY FESTIVAL', 'The celebration is ready. This simple test finale stays in the world so you can keep exploring.');
            }
        });
    }

    private showFestivalDecorations (): void {
        if (!this.objectLayer || this.objectLayer.getByName('festival-placeholder-decorations')) return;
        const decorations = this.add.container(0, 0).setName('festival-placeholder-decorations');
        const bunting = this.add.graphics();
        const colors = [0x35afc8, 0xd41e3d, 0x693eb0, 0xf3be38];
        colors.forEach((color, index) => {
            const x = 680 + index * 64;
            bunting.fillStyle(color).fillTriangle(x, 408, x + 24, 408, x + 12, 432);
            bunting.fillStyle(color).fillRect(1180 + index * 28, 672, 16, 54);
        });
        decorations.add(bunting);
        decorations.add(this.add.text(800, 390, 'COMMUNITY FESTIVAL  /  TEST DECORATIONS', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 8, y: 4 }
        }).setOrigin(0.5));
        this.objectLayer.add(decorations);
    }
}