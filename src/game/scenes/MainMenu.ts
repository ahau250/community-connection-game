import { Scene } from 'phaser';
import { gameSession } from '../state/GameSession';
import { WorldSave } from '../state/WorldSave';
import type { ModeId } from '../state/GameState';
import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor('#1e3530');
        if (this.textures.exists('background.main_menu')) {
            this.add.image(480, 320, 'background.main_menu').setDisplaySize(960, 640);
        } else {
        const art = this.add.graphics();
        art.fillStyle(0x24483d).fillRect(0, 0, 960, 640);
        art.fillStyle(0x315747).fillRect(0, 355, 960, 285);
        art.fillStyle(0x9b704d).fillRect(0, 448, 960, 72);
        art.fillStyle(0xb78a5b).fillRect(0, 472, 960, 24);
        art.fillStyle(0x457a62).fillRect(95, 300, 58, 112);
        art.fillStyle(0x76a66d).fillRect(68, 274, 112, 52);
        art.fillStyle(0x457a62).fillRect(812, 298, 58, 112);
        art.fillStyle(0x76a66d).fillRect(784, 270, 114, 55);
        art.fillStyle(0xefd08a).fillRect(460, 319, 40, 74);
        art.fillStyle(0x24483d).fillRect(450, 302, 60, 22);
        }

        this.add.text(480, 132, 'ACC TOWN', {
            fontFamily: 'Georgia, serif', fontSize: '64px', color: '#fff1c9',
            stroke: '#18332c', strokeThickness: 8, align: 'center'
        }).setOrigin(0.5);
        this.add.text(480, 191, 'Community Connection', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '19px', color: '#f1d88e',
            letterSpacing: 4, align: 'center'
        }).setOrigin(0.5);
        this.add.text(480, 246, 'A PLACE TO MEET, WANDER, AND GROW TOGETHER', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '15px', color: '#d8e6c6',
            align: 'center'
        }).setOrigin(0.5);

        const modes: { id: ModeId; label: string; y: number }[] = [
            { id: 'mode.full', label: 'Community Connection', y: 320 },
            { id: 'mode.supports', label: COMMUNITY_ROLE_LABELS.supports, y: 368 },
            { id: 'mode.businesses', label: COMMUNITY_ROLE_LABELS.businesses, y: 416 },
            { id: 'mode.banks', label: COMMUNITY_ROLE_LABELS.banks, y: 464 },
            { id: 'mode.partnerships', label: COMMUNITY_ROLE_LABELS.partnerships, y: 512 }
        ];
        modes.forEach((mode) => {
            const hasSave = WorldSave.hasSave(mode.id);
            this.addButton(480, mode.y, hasSave ? `${mode.label}  /  CONTINUE` : mode.label, () => {
                this.startMode(mode.id);
            });
        });
        if (import.meta.env.DEV) {
            this.addDevButton(370, 565, 'DEV: FESTIVAL ARCADE', () => {
                gameSession.enableDevelopmentFestival();
                this.scene.start('FestivalGrounds', { spawn: 'bottom' });
            });
            this.addDevButton(590, 565, 'DEV: RESET ARCADE TEST', () => {
                gameSession.resetDevelopmentArcade();
            });
        }
        this.add.text(480, 600, 'PROTOTYPE  /  PLACEHOLDER ART', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#bdd0b1',
            align: 'center'
        }).setOrigin(0.5);
    }

    private addDevButton (x: number, y: number, label: string, action: () => void): void {
        const button = this.add.rectangle(x, y, 190, 28, 0x314942)
            .setStrokeStyle(1, 0xf0d98f).setInteractive({ useHandCursor: true });
        const text = this.add.text(x, y, label, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '9px', color: '#f0d98f', align: 'center'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        button.on('pointerdown', action);
        text.on('pointerdown', action);
    }

    private addButton (x: number, y: number, label: string, action: () => void): void
    {
        const button = this.add.rectangle(x, y, 420, 42, 0xe9c879)
            .setStrokeStyle(3, 0x443d2b)
            .setInteractive({ useHandCursor: true });
        const text = this.add.text(x, y, label, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '16px',
            color: '#26372e', fontStyle: 'bold', align: 'center'
        }).setOrigin(0.5);
        button.on('pointerover', () => button.setFillStyle(0xf5df9e));
        button.on('pointerout', () => button.setFillStyle(0xe9c879));
        button.on('pointerdown', action);
        text.setInteractive().on('pointerdown', action);
    }

    private startMode (modeId: ModeId): void
    {
        const hasSave = WorldSave.hasSave(modeId);
        if (hasSave) {
            this.showModeConfirmation(modeId);
        } else {
            gameSession.resetMode(modeId);
            this.scene.start(gameSession.state.scene, { x: gameSession.state.player.x, y: gameSession.state.player.y });
        }
    }

    private showModeConfirmation (modeId: ModeId): void
    {
        const panel = this.add.rectangle(480, 320, 540, 230, 0x1d302d, 0.98)
            .setStrokeStyle(4, 0xe8c878).setDepth(20);
        const message = this.add.text(480, 278, 'Resume this journey or start a new game?', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '18px', color: '#fff4d5',
            wordWrap: { width: 430 }, align: 'center'
        }).setOrigin(0.5).setDepth(21);
        const resume = this.add.rectangle(370, 365, 180, 44, 0xe9c879)
            .setStrokeStyle(2, 0x443d2b).setInteractive({ useHandCursor: true }).setDepth(21);
        const resumeLabel = this.add.text(370, 365, 'RESUME', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#26372e', fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive().setDepth(22);
        const reset = this.add.rectangle(590, 365, 150, 44, 0x314942)
            .setStrokeStyle(2, 0x9cae83).setInteractive({ useHandCursor: true }).setDepth(21);
        const resetLabel = this.add.text(590, 365, 'NEW GAME', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5'
        }).setOrigin(0.5).setInteractive().setDepth(22);
        const close = (): void => {
            panel.destroy(); message.destroy(); resume.destroy(); resumeLabel.destroy(); reset.destroy(); resetLabel.destroy();
        };
        resume.on('pointerdown', () => {
            close();
            gameSession.setMode(modeId);
            this.scene.start(gameSession.state.scene, { x: gameSession.state.player.x, y: gameSession.state.player.y });
        });
        resumeLabel.on('pointerdown', () => {
            close();
            gameSession.setMode(modeId);
            this.scene.start(gameSession.state.scene, { x: gameSession.state.player.x, y: gameSession.state.player.y });
        });
        reset.on('pointerdown', () => {
            close();
            gameSession.resetMode(modeId);
            this.scene.start(gameSession.state.scene, { x: gameSession.state.player.x, y: gameSession.state.player.y });
        });
        resetLabel.on('pointerdown', () => {
            close();
            gameSession.resetMode(modeId);
            this.scene.start(gameSession.state.scene, { x: gameSession.state.player.x, y: gameSession.state.player.y });
        });
    }
}
