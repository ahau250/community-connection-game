import { GameObjects, Scene } from 'phaser';
import { TOOLS } from '../systems/ToolCatalog';

export class UtilityBelt {
    private readonly hud: GameObjects.GameObject[] = [];
    private overlay: GameObjects.GameObject[] = [];
    private open = false;
    private saveStatus!: GameObjects.Text;

    constructor (
        private readonly scene: Scene,
        private readonly selectedTool: () => string | null,
        private readonly selectedMode: () => string | null,
        private readonly onSelect: (toolId: string, modeId?: string) => void
    ) {
        this.hud.push(scene.add.text(22, 20, 'MOBI  /  TEMP SPRITE', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 8, y: 5 }
        }).setScrollFactor(0).setDepth(50));
        this.saveStatus = scene.add.text(938, 20, 'SAVE: LOCAL', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#f0d98f',
            backgroundColor: '#263b37', padding: { x: 7, y: 4 }
        }).setOrigin(1, 0).setScrollFactor(0).setDepth(50);
        this.hud.push(this.saveStatus);
        this.hud.push(scene.add.text(22, 568, 'UTILITY BELT  [I]', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#f0d98f',
            backgroundColor: '#263b37', padding: { x: 6, y: 4 }
        }).setScrollFactor(0).setDepth(50));
        for (let index = 0; index < TOOLS.length; index += 1) {
            this.hud.push(scene.add.rectangle(114 + index * 45, 590, 38, 38, 0x314942, 0.95)
                .setStrokeStyle(2, 0xe8c878).setScrollFactor(0).setDepth(50));
            this.hud.push(scene.add.text(114 + index * 45, 590, `${index + 1}`, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#fff4d5'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(51));
        }
        this.hud.push(scene.add.text(938, 599, 'WASD / ARROWS MOVE   E INTERACT   J JOURNAL   I TOOLS', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 8, y: 5 }
        }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(50));
    }

    toggle (): void {
        if (this.open) this.close();
        else this.show();
    }

    selectIndex (index: number): void {
        if (!this.open || index < 0 || index >= TOOLS.length) return;
        const tool = TOOLS[index];
        const currentMode = tool.modes.find((mode) => mode.id === this.selectedMode()) ?? tool.modes[0];
        this.selectModeIndex(index, tool.modes.indexOf(currentMode));
    }

    selectNextMode (index: number): void {
        if (!this.open || index < 0 || index >= TOOLS.length) return;
        const tool = TOOLS[index];
        const currentIndex = tool.modes.findIndex((mode) => mode.id === this.selectedMode());
        this.selectModeIndex(index, (currentIndex + 1) % tool.modes.length);
    }

    private selectModeIndex (toolIndex: number, modeIndex: number): void {
        const tool = TOOLS[toolIndex];
        const mode = tool?.modes[modeIndex];
        if (!mode) return;
        this.onSelect(tool.id, mode.id);
        this.close();
    }

    close (): void {
        this.open = false;
        this.clearOverlay();
    }

    get isOpen (): boolean { return this.open; }

    setSaved (saved: boolean): void {
        this.saveStatus.setText(saved ? 'SAVED LOCALLY' : 'SAVE UNAVAILABLE');
        this.saveStatus.setColor(saved ? '#d9edbd' : '#f0a69b');
    }

    private show (): void {
        this.open = true;
        this.push(this.scene.add.rectangle(480, 320, 820, 540, 0x142522, 0.88)
            .setScrollFactor(0).setDepth(105));
        this.push(this.scene.add.rectangle(480, 320, 670, 470, 0x1d302d, 0.99)
            .setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(106));
        this.push(this.scene.add.text(480, 112, 'MOBI\'S UTILITY BELT', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '22px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(107));
        TOOLS.forEach((tool, index) => {
            const y = 178 + index * 60;
            const row = this.scene.add.rectangle(480, y, 560, 50,
                this.selectedTool() === tool.id ? 0x527e62 : 0x314942)
                .setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(107)
                .setInteractive({ useHandCursor: true });
            const label = this.scene.add.text(228, y, `${index + 1}. ${tool.displayName}`, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '15px', color: '#fff4d5'
            }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(108)
                .setInteractive({ useHandCursor: true });
            this.push(row);
            this.push(label);
            if (tool.modes.length === 1) {
                this.push(this.scene.add.text(720, y, tool.modes[0].displayName, {
                    fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#c6e8d1'
                }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(108));
            } else {
                tool.modes.forEach((mode, modeIndex) => {
                    const modeButton = this.scene.add.rectangle(564 + modeIndex * 63, y, 58, 28,
                        this.selectedMode() === mode.id ? 0x527e62 : 0x293d39)
                        .setStrokeStyle(1, 0x9cae83).setScrollFactor(0).setDepth(108)
                        .setInteractive({ useHandCursor: true });
                    const modeLabel = this.scene.add.text(564 + modeIndex * 63, y, mode.displayName, {
                        fontFamily: 'Trebuchet MS, sans-serif', fontSize: '9px', color: '#fff4d5',
                        wordWrap: { width: 52 }, align: 'center'
                    }).setOrigin(0.5).setScrollFactor(0).setDepth(109).setInteractive({ useHandCursor: true });
                    const selectMode = (_pointer: unknown, _x: number, _y: number, event: { stopPropagation: () => void }): void => {
                        event.stopPropagation();
                        this.selectModeIndex(index, modeIndex);
                    };
                    modeButton.on('pointerdown', selectMode);
                    modeLabel.on('pointerdown', selectMode);
                    this.push(modeButton);
                    this.push(modeLabel);
                });
            }
            this.push(this.scene.add.text(732, y, 'PLACEHOLDER', {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '10px', color: '#f0d98f'
            }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(108));
            row.on('pointerdown', () => this.selectIndex(index));
            label.on('pointerdown', () => this.selectIndex(index));
        });
        this.push(this.scene.add.text(480, 500, 'Choose with mouse or 1-5. SHIFT+1-5 cycles modes. ESC closes.', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(108));
    }

    private push<T extends GameObjects.GameObject> (object: T): T {
        this.overlay.push(object);
        return object;
    }

    private clearOverlay (): void {
        for (const object of this.overlay) object.destroy();
        this.overlay = [];
    }
}