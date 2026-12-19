import { ALL_ACHIEVEMENTS } from '../content/GameContent';
import { COMMUNITY_ROLE_BY_BOROUGH } from '../content/CommunityTerminology';
import { RegionConfig } from '../state/WorldMap';
import { gameSession } from '../state/GameSession';
import { getCommunityProgress } from '../systems/CommunityProgress';
import { WorldScene } from './WorldScene';

const HALL: RegionConfig = {
    key: 'TownHall', name: 'Town Hall', subtitle: 'Home and progress hub',
    ground: 0x8b7654, accent: 0xe8c878, exits: [], width: 960, height: 640
};

export class TownHall extends WorldScene {
    constructor () { super(HALL); }

    protected override drawEnvironment (): void {
        const room = this.add.graphics();
        room.fillStyle(0x594b3d).fillRect(0, 0, this.worldWidth, this.worldHeight);
        room.fillStyle(0xc7a779).fillRect(42, 42, this.worldWidth - 84, this.worldHeight - 84);
        room.fillStyle(0xa48660).fillRect(42, 42, this.worldWidth - 84, 48);
        room.lineStyle(3, 0xe8c878).strokeRect(42, 42, this.worldWidth - 84, this.worldHeight - 84);
        this.backgroundLayer.add(room);
    }

    protected override drawObjects (): void {
        super.drawObjects();
        const interior = this.add.graphics();
        interior.fillStyle(0x90614b).fillRect(355, 145, 250, 78);
        interior.fillStyle(0x745a42).fillRect(375, 223, 18, 42).fillRect(565, 223, 18, 42);
        interior.fillStyle(0x614d3a).fillRect(110, 425, 190, 70);
        interior.fillStyle(0x4f634b).fillRect(670, 275, 210, 170);
        interior.fillStyle(0xe4c580).fillRect(682, 289, 186, 16);
        interior.fillStyle(0x594b3d).fillRect(640, 220, 230, 22);
        interior.fillStyle(0x8c7458).fillRect(655, 242, 16, 24).fillRect(838, 242, 16, 24);
        interior.fillStyle(0x594b3d).fillRect(310, 320, 340, 24);
        interior.fillStyle(0x8c7458).fillRect(332, 344, 18, 48).fillRect(610, 344, 18, 48);
        interior.fillStyle(0x594b3d).fillRect(650, 485, 140, 22);
        interior.fillStyle(0xc48c5c).fillRect(666, 507, 18, 30).fillRect(758, 507, 18, 30);
        this.objectLayer.add(interior);
        const progress = this.add.graphics();
        const boroughLabels = this.add.container(0, 0);
        getCommunityProgress(gameSession.quests).forEach((borough, index) => {
            const color = Number.parseInt(borough.color.slice(1), 16);
            const x = 730 + index % 2 * 100;
            const y = 340 + Math.floor(index / 2) * 58;
            progress.fillStyle(color);
            if (borough.symbol === 'heart') {
                progress.fillCircle(x - 7, y - 3, 7);
                progress.fillCircle(x + 7, y - 3, 7);
                progress.fillTriangle(x - 14, y, x + 14, y, x, y + 18);
            } else if (borough.symbol === 'storefront') {
                progress.fillRect(x - 13, y - 5, 26, 18);
                progress.fillRect(x - 15, y - 12, 30, 7);
                progress.fillStyle(0x263b37).fillRect(x - 3, y + 3, 7, 10);
            } else if (borough.symbol === 'columns') {
                progress.fillTriangle(x - 16, y - 7, x + 16, y - 7, x, y - 17);
                progress.fillRect(x - 14, y - 5, 28, 4);
                progress.fillRect(x - 12, y - 1, 5, 16);
                progress.fillRect(x - 2, y - 1, 5, 16);
                progress.fillRect(x + 7, y - 1, 5, 16);
                progress.fillRect(x - 15, y + 15, 30, 4);
            } else {
                progress.lineStyle(4, color).strokeCircle(x - 6, y, 11);
                progress.lineStyle(4, color).strokeCircle(x + 6, y, 11);
            }
            const label = this.add.text(x, y + 21, COMMUNITY_ROLE_BY_BOROUGH[borough.id], {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '8px', color: borough.color,
                align: 'center'
            }).setOrigin(0.5);
            boroughLabels.add(label);
        });
        this.objectLayer.add(progress);
        this.objectLayer.add(boroughLabels);
        this.addObstacle({ x: 355, y: 145, width: 250, height: 120 });
        this.addObstacle({ x: 110, y: 425, width: 190, height: 70 });
        this.addObstacle({ x: 670, y: 275, width: 210, height: 170 });
        this.addObstacle({ x: 310, y: 320, width: 340, height: 72 });
        this.addObstacle({ x: 640, y: 220, width: 230, height: 46 });
        this.addObstacle({ x: 650, y: 485, width: 140, height: 52 });
    }

    protected override registerInteractions (): void {
        super.registerInteractions();
        this.addInteraction({
            x: 480, y: 480, label: 'Return to Town Square',
            dialogue: 'Head back to Town Square?',
            action: () => this.scene.start('TownSquare', { spawn: 'center' })
        });
        this.addInteraction({
            x: 770, y: 565, id: 'object.town_hall.progress_board', label: 'Festival progress board',
            action: () => this.showFeedback('FESTIVAL PROGRESS', getCommunityProgress(gameSession.quests)
                .map((borough) => `${borough.id}: ${borough.status}`).join('\n'))
        });
        this.addInteraction({
            x: 480, y: 410, id: 'object.town_hall.journal', label: 'Community journal',
            action: () => this.openJournal()
        });
        this.addInteraction({
            x: 180, y: 520, id: 'object.town_hall.tool_cabinet', label: 'Tool cabinet',
            action: () => this.openUtilityBelt()
        });
        this.addInteraction({
            x: 900, y: 565, id: 'object.town_hall.trophy_shelf', label: 'Trophy shelf',
            action: () => {
                const unlocked = ALL_ACHIEVEMENTS.filter((item) => gameSession.state.achievements.includes(item.id));
                this.showFeedback('ACHIEVEMENTS', unlocked.length
                    ? unlocked.map((item) => `${item.name}\n${item.description}`).join('\n\n')
                    : 'No achievements unlocked yet.');
            }
        });
    }
}