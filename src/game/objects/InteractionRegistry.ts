import { GameObjects } from 'phaser';

export interface InteractionTarget {
    x: number;
    y: number;
    label: string;
    id?: string;
    dialogue?: string;
    conversationId?: string;
    minigameId?: string;
    minigameReadyFlag?: string;
    minigameCompleteFlag?: string;
    bonusQuestId?: string;
    bonusMinigameId?: string;
    bonusMinigameReadyFlag?: string;
    bonusMinigameCompleteFlag?: string;
    isCharacter?: boolean;
    action?: () => void;
}

export class InteractionRegistry {
    private readonly targets: InteractionTarget[] = [];

    constructor (private readonly layer: GameObjects.Container) {}

    register (target: InteractionTarget): void {
        this.targets.push(target);
        const marker = this.layer.scene.add.graphics();
        marker.fillStyle(0xf3d57e, 0.95).fillCircle(target.x, target.y, 13);
        marker.lineStyle(3, 0x38483a).strokeCircle(target.x, target.y, 13);
        marker.fillStyle(0x38483a).fillRect(target.x - 2, target.y - 7, 4, 14);
        this.layer.add(marker);
        const label = this.layer.scene.add.text(target.x, target.y + 21, target.label, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 6, y: 3 }
        }).setOrigin(0.5, 0);
        this.layer.add(label);
    }

    nearest (x: number, y: number, range: number): InteractionTarget | null {
        let closest: InteractionTarget | null = null;
        let closestDistance = range;
        for (const target of this.targets) {
            const distance = Math.hypot(x - target.x, y - target.y);
            if (distance <= closestDistance) {
                closest = target;
                closestDistance = distance;
            }
        }
        return closest;
    }
}

export function canLaunchCharacterMinigame (
    hasQuest: boolean, questActive: boolean, ready: boolean, complete: boolean
): boolean {
    return ready && !complete && (!hasQuest || questActive);
}