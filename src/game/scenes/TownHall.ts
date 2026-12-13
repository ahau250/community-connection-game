import { ALL_ACHIEVEMENTS } from '../content/GameContent';
import { RegionConfig } from '../state/WorldMap';
import { gameSession } from '../state/GameSession';
import { getCommunityProgress } from '../systems/CommunityProgress';
import { WorldScene } from './WorldScene';

const HALL: RegionConfig = {
    key: 'TownHall', name: 'Town Hall', subtitle: 'Home and progress hub',
    ground: 0x8b7654, accent: 0xe8c878, exits: []
};

export class TownHall extends WorldScene {
    constructor () { super(HALL); }

    protected override drawObjects (): void {
        super.drawObjects();
        const interior = this.add.graphics();
        interior.fillStyle(0x5d493b).fillRect(465, 280, 670, 520);
        interior.fillStyle(0xc7a779).fillRect(510, 325, 580, 430);
        interior.fillStyle(0x90614b).fillRect(695, 325, 210, 105);
        interior.fillStyle(0x614d3a).fillRect(565, 485, 190, 96);
        interior.fillStyle(0x745a42).fillRect(588, 581, 14, 54);
        interior.fillStyle(0x745a42).fillRect(718, 581, 14, 54);
        interior.fillStyle(0x4f634b).fillRect(850, 500, 198, 155);
        interior.fillStyle(0xe4c580).fillRect(862, 514, 174, 16);
        interior.fillStyle(0x795b43).fillRect(540, 675, 90, 50);
        interior.fillStyle(0x795b43).fillRect(945, 675, 90, 50);
        this.objectLayer.add(interior);
        const progress = this.add.graphics();
        const boroughLabels = this.add.container(0, 0);
        getCommunityProgress(gameSession.quests).forEach((borough, index) => {
            const color = Number.parseInt(borough.color.slice(1), 16);
            const x = 896 + index % 2 * 84;
            const y = 558 + Math.floor(index / 2) * 54;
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
            const label = this.add.text(x, y + 21, borough.id.toUpperCase(), {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '8px', color: borough.color,
                align: 'center'
            }).setOrigin(0.5);
            boroughLabels.add(label);
        });
        this.objectLayer.add(progress);
        this.objectLayer.add(boroughLabels);
        this.addObstacle({ x: 465, y: 280, width: 670, height: 48 });
        this.addObstacle({ x: 465, y: 280, width: 45, height: 520 });
        this.addObstacle({ x: 1090, y: 280, width: 45, height: 520 });
        this.addObstacle({ x: 465, y: 755, width: 260, height: 45 });
        this.addObstacle({ x: 870, y: 755, width: 265, height: 45 });
    }

    protected override registerInteractions (): void {
        this.addInteraction({
            x: 800, y: 800, label: 'Return to Town Square',
            dialogue: 'Head back to Town Square?',
            action: () => this.scene.start('TownSquare', { spawn: 'center' })
        });
        this.addInteraction({
            x: 675, y: 625, id: 'object.town_hall.progress_board', label: 'Festival progress board',
            action: () => this.showFeedback('FESTIVAL PROGRESS', getCommunityProgress(gameSession.quests)
                .map((borough) => `${borough.id}: ${borough.status}`).join('\n'))
        });
        this.addInteraction({
            x: 800, y: 465, id: 'object.town_hall.journal', label: 'Community journal',
            action: () => this.openJournal()
        });
        this.addInteraction({
            x: 585, y: 655, id: 'object.town_hall.tool_cabinet', label: 'Tool cabinet',
            action: () => this.openUtilityBelt()
        });
        this.addInteraction({
            x: 990, y: 650, id: 'object.town_hall.achievements', label: 'Achievement display',
            action: () => {
                const unlocked = ALL_ACHIEVEMENTS.filter((item) => gameSession.state.achievements.includes(item.id));
                this.showFeedback('ACHIEVEMENTS', unlocked.length
                    ? unlocked.map((item) => `${item.name}\n${item.description}`).join('\n\n')
                    : 'No achievements unlocked yet.');
            }
        });
    }
}