import { GameObjects, Scene } from 'phaser';
import type { GameSession } from '../state/GameSession';
import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';

export class QuestJournal {
    private objects: GameObjects.GameObject[] = [];
    private open = false;

    constructor (private readonly scene: Scene, private readonly session: GameSession) {}

    toggle (): void {
        if (this.open) this.close();
        else this.show();
    }

    close (): void {
        this.open = false;
        this.clear();
    }

    get isOpen (): boolean { return this.open; }

    private show (): void {
        this.open = true;
        this.push(this.scene.add.rectangle(480, 320, 820, 540, 0x142522, 0.88)
            .setScrollFactor(0).setDepth(105));
        this.push(this.scene.add.rectangle(480, 320, 700, 470, 0x1d302d, 0.99)
            .setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(106));
        this.push(this.scene.add.text(480, 112, 'COMMUNITY JOURNAL', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '22px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(107));

        const active = this.session.quests.list('active');
        const available = this.session.quests.list('available');
        const completed = this.session.quests.list('completed');
        const lines: string[] = [`COMMUNITY FESTIVAL: Connect ${COMMUNITY_ROLE_LABELS.supports}, ${COMMUNITY_ROLE_LABELS.businesses}, ${COMMUNITY_ROLE_LABELS.banks}, and ${COMMUNITY_ROLE_LABELS.partnerships}.`, '', 'ACTIVE'];
        if (!active.length) lines.push('No active quests.');
        for (const quest of active) {
            lines.push(quest.title);
            for (const objective of quest.objectives) {
                const done = this.session.state.objectiveProgress[objective.id] === true;
                lines.push(`${done ? '[x]' : '[ ]'} ${objective.description}`);
            }
        }
        lines.push('', 'AVAILABLE');
        for (const quest of available) lines.push(quest.title);
        if (!available.length) lines.push('No new quests.');
        lines.push('', 'COMPLETED');
        for (const quest of completed) lines.push(quest.title);
        if (!completed.length) lines.push('No completed quests.');
        lines.push('', `DISCOVERIES: ${this.session.state.discoveredLocations.length}`);
        this.push(this.scene.add.text(160, 155, lines.join('\n'), {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#fff4d5',
            lineSpacing: 4, wordWrap: { width: 640 }
        }).setScrollFactor(0).setDepth(107));
        this.push(this.scene.add.text(480, 532, 'ESC or J closes', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(108));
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