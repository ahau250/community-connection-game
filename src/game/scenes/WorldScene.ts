import { Scene, GameObjects, Input } from 'phaser';
import { Mobi } from '../characters/Mobi';
import { backgroundAssetForLocation } from '../content/BackgroundAssets';
import { ALL_CHARACTERS, ALL_QUESTS } from '../content/GameContent';
import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';
import { BONUS_MINIGAME_BASE_IDS, COMMUNITY_BOARD_COPY, PHASE3_WORLD_INTERACTIONS } from '../content/Phase3Content';
import { DialogueBox } from '../dialogue/DialogueBox';
import { CommunityConnectionMinigamePanel } from '../minigames/CommunityConnectionMinigamePanel';
import { canLaunchCharacterMinigame, InteractionRegistry, type InteractionTarget } from '../objects/InteractionRegistry';
import { gameSession } from '../state/GameSession';
import {
    SCENE_DISPLAY_NAMES, WORLD_HEIGHT, WORLD_WIDTH, spawnPosition,
    type Direction, type ExitLink, type RegionConfig, type SpawnSide
} from '../state/WorldMap';
import { UtilityBelt } from '../ui/UtilityBelt';
import { QuestJournal } from '../ui/QuestJournal';
import { ProgressHud } from '../ui/ProgressHud';
import { VictoryPanel } from '../ui/VictoryPanel';
import { FestivalCinematicPanel } from '../ui/FestivalCinematicPanel';
import { isStateConditionMet } from '../systems/WorldObjectState';

interface SceneStartData {
    spawn?: SpawnSide;
    x?: number;
    y?: number;
    interiorId?: string;
}

interface Obstacle {
    x: number;
    y: number;
    width: number;
    height: number;
}

export abstract class WorldScene extends Scene {
    protected config: RegionConfig;
    protected backgroundLayer!: GameObjects.Container;
    protected objectLayer!: GameObjects.Container;
    protected characterLayer!: GameObjects.Container;
    protected interactions!: InteractionRegistry;
    protected dialogue!: DialogueBox;
    protected mobi!: Mobi;
    protected readonly obstacles: Obstacle[] = [];
    private keys!: Record<string, Input.Keyboard.Key>;
    private lastSaveAt = 0;
    private prompt!: GameObjects.Text;
    private utilityBelt!: UtilityBelt;
    private journal!: QuestJournal;
    private minigamePanel!: CommunityConnectionMinigamePanel;
    private progressHud!: ProgressHud;
    private victoryPanel!: VictoryPanel;
    private cinematicPanel!: FestivalCinematicPanel;
    private removeEventListener: (() => void) | null = null;
    private removeKeyboardListener: (() => void) | null = null;

    protected constructor (config: RegionConfig) {
        super(config.key);
        this.config = config;
    }

    protected get worldWidth (): number { return this.config.width ?? WORLD_WIDTH; }
    protected get worldHeight (): number { return this.config.height ?? WORLD_HEIGHT; }
    protected get currentLocationId (): string { return this.config.locationId ?? gameSession.locationId(this.config.key); }
    protected additionalModalOpen (): boolean { return false; }

    create (data: SceneStartData = {}): void {
        this.obstacles.length = 0;
        this.backgroundLayer = this.add.container(0, 0).setDepth(0);
        this.objectLayer = this.add.container(0, 0).setDepth(10);
        this.characterLayer = this.add.container(0, 0).setDepth(20);
        this.drawEnvironment();
        this.drawObjects();
        this.interactions = new InteractionRegistry(this.objectLayer);
        this.registerContentCharacters();
        this.registerInteractions();

        const saved = gameSession.state.scene === this.config.key
            ? gameSession.state.player : null;
        const requestedStart = data.x !== undefined && data.y !== undefined
            ? { x: data.x, y: data.y }
            : saved
                ? { x: saved.x, y: saved.y }
                : spawnPosition(data.spawn ?? 'center', this.worldWidth, this.worldHeight);
        const start = this.nearestWalkablePosition(requestedStart.x, requestedStart.y);
        this.mobi = new Mobi(this, start.x, start.y);
        this.characterLayer.add(this.mobi);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.startFollow(this.mobi, true, 0.09, 0.09);
        this.cameras.main.setZoom(1);

        this.dialogue = new DialogueBox(this);
        this.utilityBelt = new UtilityBelt(
            this,
            () => gameSession.state.selectedToolId,
            () => gameSession.state.selectedToolModeId,
            (toolId, modeId) => {
                gameSession.tools.select(toolId, modeId);
                gameSession.persist();
            }
        );
        this.journal = new QuestJournal(this, gameSession);
        this.minigamePanel = new CommunityConnectionMinigamePanel(this, gameSession.minigames);
        this.progressHud = new ProgressHud(this, () => gameSession.state, () => this.config.key);
        this.victoryPanel = new VictoryPanel(this);
        this.cinematicPanel = new FestivalCinematicPanel(this);
        this.prompt = this.add.text(this.scale.width / 2, 78, '', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 9, y: 6 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(60).setVisible(false);
        this.keys = this.input.keyboard!.addKeys({
            up: 'W', down: 'S', left: 'A', right: 'D', interact: 'E', escape: 'ESC', shift: 'SHIFT',
            journal: 'J', belt: 'I', confirm: 'ENTER', upArrow: 'UP', downArrow: 'DOWN',
            leftArrow: 'LEFT', rightArrow: 'RIGHT', digit1: 'ONE', digit2: 'TWO',
            digit3: 'THREE', digit4: 'FOUR', digit5: 'FIVE'
        }) as Record<string, Input.Keyboard.Key>;
        this.input.keyboard!.on('keydown', this.handleKeyboardInput, this);
        this.removeKeyboardListener = () => this.input.keyboard!.off('keydown', this.handleKeyboardInput, this);
        this.removeEventListener = gameSession.events.on((event) => {
            if (event.type === 'save_completed' || event.type === 'save_failed') {
                this.utilityBelt.setSaved(event.type === 'save_completed');
                return;
            }
            if (event.type === 'connection_completed') {
                this.progressHud.pulse(event.boroughId);
                gameSession.persist();
            }
            if (event.type === 'journey_complete') this.showJourneyVictory(event.modeId);
            if (event.type === 'festival_ready') {
                gameSession.persist();
                this.progressHud.update();
            }
            if (event.type === 'quest_completed' || event.type === 'world_flag_changed') {
                gameSession.persist();
                this.progressHud.update();
            }
        });
        gameSession.visitLocation(this.currentLocationId);
        this.events.once('shutdown', this.onShutdown, this);
        this.savePosition();
        if (gameSession.focusedBonusComplete()) this.showJourneyVictory(gameSession.state.modeId);
    }

    update (time: number, delta: number): void {
        if (Input.Keyboard.JustDown(this.keys.escape)) {
            this.mobi.idle();
            if (this.cinematicPanel.isOpen) this.cinematicPanel.close();
            else if (this.minigamePanel.isOpen) this.minigamePanel.cancel();
            else if (this.utilityBelt.isOpen) this.utilityBelt.close();
            else if (this.journal.isOpen) this.journal.close();
            else if (this.dialogue.isOpen) this.dialogue.close();
            else if (this.victoryPanel.isOpen) this.victoryPanel.close();
            return;
        }
        if (this.victoryPanel.isOpen) {
            this.mobi.idle();
            return;
        }
        if (this.cinematicPanel.isOpen) {
            this.mobi.idle();
            this.progressHud.update(true);
            return;
        }
        if (this.minigamePanel.isOpen) {
            this.mobi.idle();
            return;
        }
        if (this.utilityBelt.isOpen) {
            this.mobi.idle();
            this.progressHud.update(true);
            return;
        }
        if (this.dialogue.isOpen) {
            this.mobi.idle();
            if (Input.Keyboard.JustDown(this.keys.upArrow)) this.dialogue.moveSelection(-1);
            else if (Input.Keyboard.JustDown(this.keys.downArrow)) this.dialogue.moveSelection(1);
            this.progressHud.update(true);
            return;
        }
        if (this.journal.isOpen) {
            this.mobi.idle();
            this.progressHud.update(true);
            return;
        }
        this.progressHud.update(false);

        const keyboard = this.input.keyboard!;
        const up = this.keys.up.isDown || keyboard.keys[Input.Keyboard.KeyCodes.UP]?.isDown;
        const down = this.keys.down.isDown || keyboard.keys[Input.Keyboard.KeyCodes.DOWN]?.isDown;
        const left = this.keys.left.isDown || keyboard.keys[Input.Keyboard.KeyCodes.LEFT]?.isDown;
        const right = this.keys.right.isDown || keyboard.keys[Input.Keyboard.KeyCodes.RIGHT]?.isDown;
        let moveX = Number(right) - Number(left);
        let moveY = Number(down) - Number(up);
        if (moveX !== 0 || moveY !== 0) {
            const length = Math.hypot(moveX, moveY);
            moveX /= length;
            moveY /= length;
            const step = Math.min(delta, 50) * 0.19;
            const previousX = this.mobi.x;
            const previousY = this.mobi.y;
            this.moveMobi(moveX * step, moveY * step);
            const actualX = this.mobi.x - previousX;
            const actualY = this.mobi.y - previousY;
            if (actualX !== 0 || actualY !== 0) this.mobi.move(actualX, actualY);
            else this.mobi.idle();
        } else {
            this.mobi.idle();
        }

        this.tryExit();
        this.updateInteractionPrompt();
        if (time - this.lastSaveAt > 1800) this.savePosition();
    }

    private handleKeyboardInput (event: KeyboardEvent): void {
        if (event.key === 'Escape') {
            if (this.cinematicPanel.isOpen) this.cinematicPanel.close();
            else if (this.minigamePanel.isOpen) this.minigamePanel.cancel();
            else if (this.utilityBelt.isOpen) this.utilityBelt.close();
            else if (this.journal.isOpen) this.journal.close();
            else if (this.dialogue.isOpen) this.dialogue.close();
            else if (this.victoryPanel.isOpen) this.victoryPanel.close();
            return;
        }
        if (this.victoryPanel.isOpen) return;
        if (this.additionalModalOpen()) return;
        if (this.cinematicPanel.isOpen) {
            if (event.key === 'Enter' || event.code === 'Space') this.cinematicPanel.advance();
            return;
        }
        const digitMatch = event.code.match(/(?:Digit|Numpad)([1-5])/);
        const digitIndex = digitMatch ? Number(digitMatch[1]) - 1 : Number(event.key) - 1;
        if (this.minigamePanel.isOpen) {
            if (digitIndex >= 0 && digitIndex <= 3) this.minigamePanel.answerIndex(digitIndex);
            return;
        }
        if (this.utilityBelt.isOpen) {
            if (digitIndex >= 0 && digitIndex <= 4) {
                if (event.shiftKey) this.utilityBelt.selectNextMode(digitIndex);
                else this.utilityBelt.selectIndex(digitIndex);
            } else if (event.key.toLowerCase() === 'i') {
                this.utilityBelt.close();
            }
            return;
        }
        if (this.dialogue.isOpen) {
            if (event.key.toLowerCase() === 'i') {
                this.utilityBelt.toggle();
            } else if (event.key === 'Enter' || event.code === 'Space') {
                if (this.dialogue.currentChoiceCount > 0) this.dialogue.confirmSelection();
            } else if (digitIndex >= 0 && digitIndex <= 3) {
                this.dialogue.choose(digitIndex);
            } else if (event.key.toLowerCase() === 'e' && this.dialogue.currentChoiceCount === 0) {
                this.dialogue.close();
            }
            return;
        }
        if (this.journal.isOpen) {
            if (event.key.toLowerCase() === 'j') this.journal.close();
            return;
        }
        if (event.key.toLowerCase() === 'j') { this.journal.toggle(); return; }
        if (event.key.toLowerCase() === 'i') { this.utilityBelt.toggle(); return; }
        if (event.key.toLowerCase() === 'e') this.interact();
    }

    protected drawnBackgroundIsActive (): boolean {
        const background = backgroundAssetForLocation(this.config.key, this.currentLocationId);
        return Boolean(background && this.textures.exists(background.id));
    }

    protected drawBackgroundImage (): boolean {
        const background = backgroundAssetForLocation(this.config.key, this.currentLocationId);
        if (!background || !this.textures.exists(background.id)) return false;
        this.backgroundLayer.add(this.add.image(
            this.worldWidth / 2, this.worldHeight / 2, background.id
        ).setDisplaySize(this.worldWidth, this.worldHeight));
        return true;
    }

    protected drawEnvironment (): void {
        if (this.drawBackgroundImage()) {
            this.drawExitLabels();
            this.addRegionHeading();
            return;
        }
        const tiles = this.add.graphics();
        const tileSize = 64;
        tiles.fillStyle(this.config.ground).fillRect(0, 0, this.worldWidth, this.worldHeight);
        for (let y = 0; y < this.worldHeight; y += tileSize) {
            for (let x = 0; x < this.worldWidth; x += tileSize) {
                if ((x / tileSize + y / tileSize) % 2 === 0) {
                    tiles.fillStyle(0xffffff, 0.035).fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
                }
            }
        }
        this.backgroundLayer.add(tiles);
        const path = this.add.graphics();
        path.fillStyle(0xc8ad7b, 0.88).fillRect(0, this.worldHeight / 2 - 54, this.worldWidth, 108);
        path.fillStyle(0xc8ad7b, 0.88).fillRect(this.worldWidth / 2 - 54, 0, 108, this.worldHeight);
        path.fillStyle(0xe2c993, 0.52).fillRect(0, this.worldHeight / 2 - 5, this.worldWidth, 10);
        path.fillStyle(0xe2c993, 0.52).fillRect(this.worldWidth / 2 - 5, 0, 10, this.worldHeight);
        this.backgroundLayer.add(path);
        this.drawExitLabels();
        this.addRegionHeading();
    }

    protected drawObjects (): void {
        const trim = this.add.graphics();
        trim.fillStyle(this.config.accent).fillRect(100, 100, 9, 180);
        trim.fillStyle(this.config.accent).fillRect(this.worldWidth - 109, this.worldHeight - 280, 9, 180);
        trim.fillStyle(0x263b37).fillRect(1120, 455, 122, 18);
        trim.fillStyle(0x8b684b).fillRect(1132, 473, 14, 38);
        trim.fillStyle(0x8b684b).fillRect(1216, 473, 14, 38);
        this.objectLayer.add(trim);
    }

    protected registerInteractions (): void {
        this.interactions.register({
            x: this.worldWidth / 2 + 150, y: this.worldHeight / 2 + 90,
            id: `object.${this.config.key}.community_board`,
            label: 'Community board',
            dialogue: COMMUNITY_BOARD_COPY
        });
        for (const definition of PHASE3_WORLD_INTERACTIONS.filter((item) =>
            item.locationId === this.currentLocationId
            && (!item.visibleFlag || gameSession.state.worldFlags[item.visibleFlag] === true))) {
            let action: (() => void) | undefined;
            if (definition.kind === 'enter_interior' && definition.interiorId) {
                action = () => this.enterInterior(definition.interiorId!);
            } else if (definition.kind === 'set_flag' && definition.flagId) {
                action = () => {
                    gameSession.state.worldFlags[definition.flagId!] = true;
                    gameSession.events.emit({ type: 'world_flag_changed', flagId: definition.flagId!, value: true });
                    gameSession.persist();
                    const callbackText = definition.callbackFlag
                        && gameSession.state.worldFlags[definition.callbackFlag] === true
                        ? ` ${definition.callbackText ?? ''}` : '';
                    this.showFeedback(definition.title ?? definition.label, `${definition.text ?? 'Discovery recorded.'}${callbackText}`);
                };
            } else if (definition.kind === 'feedback') {
                action = () => this.showFeedback(definition.title ?? definition.label, definition.text ?? 'This placeholder is ready for approved content.');
            } else if (definition.kind === 'scrapbook') {
                action = () => {
                    if (definition.flagId) {
                        gameSession.state.worldFlags[definition.flagId] = true;
                        gameSession.events.emit({ type: 'world_flag_changed', flagId: definition.flagId, value: true });
                        gameSession.persist();
                    }
                    const memories = (definition.memories ?? [])
                        .filter((memory) => gameSession.state.worldFlags[memory.flagId] === true)
                        .map((memory) => `• ${memory.text}`);
                    const text = memories.length ? `${definition.text ?? ''}\n\n${memories.join('\n')}`
                        : 'The scrapbook is ready for the town’s first shared memories.';
                    this.showFeedback(definition.title ?? definition.label, text);
                };
            } else if (definition.kind === 'start_minigame' && definition.minigameId) {
                action = () => {
                    const bonusActive = Boolean(definition.bonusQuestId
                        && gameSession.quests.status(definition.bonusQuestId) === 'active');
                    if (bonusActive) {
                        if (definition.bonusReadyFlag
                            && gameSession.state.worldFlags[definition.bonusReadyFlag] !== true) {
                            this.showFeedback('BONUS STORY', 'Talk with the local guide first to prepare this activity.');
                            return;
                        }
                        this.startMinigame(definition.bonusMinigameId!, definition.bonusReturnConversationId,
                            definition.bonusCompletionFlag);
                        return;
                    }
                    this.startMinigame(definition.minigameId!, undefined, definition.completionFlag);
                };
            } else if (definition.kind === 'open_tool_belt') {
                action = () => this.openUtilityBelt();
            }
            this.interactions.register({
                id: definition.id, x: definition.x, y: definition.y,
                label: definition.label, action
            });
        }
    }

    private registerContentCharacters (): void {
        const currentLocation = this.currentLocationId;
        for (const character of ALL_CHARACTERS) {
            const alternatePosition = character.locationOverrides?.[currentLocation];
            const alternateFlag = character.locationOverrideFlags?.[currentLocation];
            if (character.locationId !== currentLocation && !alternatePosition) continue;
            if (alternateFlag && gameSession.state.worldFlags[alternateFlag] !== true) continue;
            if (character.hideWhenWorldFlag && gameSession.state.worldFlags[character.hideWhenWorldFlag] === true) continue;
            if (!isStateConditionMet(character.visibility, gameSession.state)) continue;
            const x = alternatePosition?.x ?? character.x;
            const y = alternatePosition?.y ?? character.y;
            if ((character.assetStatus === 'approved' || character.assetStatus === 'provisional')
                && character.assetRef && this.textures.exists(character.id)) {
                this.characterLayer.add(this.add.image(x, y, character.id)
                    .setOrigin(0.5, 1)
                    .setDisplaySize(character.displayWidth ?? 64, character.displayHeight ?? 96));
            } else {
                const placeholder = this.add.graphics();
                placeholder.fillStyle(0x263b37).fillRect(x - 20, y + 1, 40, 7);
                placeholder.fillStyle(0xe4c89e).fillRect(x - 16, y - 44, 32, 18);
                placeholder.fillStyle(0x78a4a0).fillRect(x - 22, y - 25, 44, 28);
                placeholder.fillStyle(0x30463f).fillRect(x - 20, y - 48, 40, 8);
                this.characterLayer.add(placeholder);
            }
            const name = this.add.text(x, y + 19, character.interactionLabel, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '12px', color: '#fff4d5',
                backgroundColor: '#263b37', padding: { x: 5, y: 3 }
            }).setOrigin(0.5, 0);
            this.characterLayer.add(name);
            if (character.conversationId) {
                this.interactions.register({
                    x,
                    y,
                    id: character.id,
                    label: character.interactionLabel,
                    isCharacter: true,
                    conversationId: character.conversationId,
                    minigameId: character.minigameId,
                    minigameReadyFlag: character.minigameReadyFlag,
                    minigameCompleteFlag: character.minigameCompleteFlag,
                    bonusQuestId: character.bonusQuestId,
                    bonusMinigameId: character.bonusMinigameId,
                    bonusMinigameReadyFlag: character.bonusMinigameReadyFlag,
                    bonusMinigameCompleteFlag: character.bonusMinigameCompleteFlag
                });
            }
        }
    }

    protected addObstacle (obstacle: Obstacle): void {
        this.obstacles.push(obstacle);
    }

    protected addInteraction (target: InteractionTarget): void {
        this.interactions.register(target);
    }

    protected showFeedback (name: string, text: string): void {
        this.dialogue.show(name, text, [], () => {}, () => gameSession.persist());
    }

    protected openUtilityBelt (): void {
        this.utilityBelt.toggle();
    }

    protected openJournal (): void {
        this.journal.toggle();
    }

    protected enterInterior (interiorId: string): void {
        if (this.config.key === 'BuildingInterior') return;
        gameSession.enterInterior(interiorId, this.config.key, this.mobi.x, this.mobi.y);
        this.scene.start('BuildingInterior', { interiorId });
    }

    protected exitInterior (): void {
        const returnPoint = gameSession.leaveInterior();
        this.scene.start(returnPoint?.scene ?? 'TownSquare', returnPoint
            ? { x: returnPoint.x, y: returnPoint.y }
            : { spawn: 'center' });
    }

    private drawExitLabels (): void {
        const labels: Record<Direction, { x: number; y: number; text: string }> = {
            left: { x: 60, y: this.worldHeight / 2, text: '' },
            right: { x: this.worldWidth - 60, y: this.worldHeight / 2, text: '' },
            top: { x: this.worldWidth / 2, y: 50, text: '' },
            bottom: { x: this.worldWidth / 2, y: this.worldHeight - 50, text: '' }
        };
        for (const exit of this.config.exits) {
            const label = labels[exit.direction];
            label.text = SCENE_DISPLAY_NAMES[exit.target].toUpperCase();
        }
        const text = this.add.container(0, 0);
        for (const direction of Object.keys(labels) as Direction[]) {
            const label = labels[direction];
            if (!label.text) continue;
            const heading = this.add.text(label.x, label.y, label.text, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5',
                backgroundColor: '#263b37', padding: { x: 7, y: 4 }
            }).setOrigin(0.5);
            text.add(heading);
        }
        this.objectLayer.add(text);
    }

    private addRegionHeading (): void {
        this.add.text(this.scale.width / 2, 24, `${this.config.name.toUpperCase()}  /  ${this.config.subtitle}`, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '15px', color: '#fff4d5',
            backgroundColor: '#263b37', padding: { x: 10, y: 6 }
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(50);
    }

    private moveMobi (dx: number, dy: number): void {
        const nextX = this.mobi.x + dx;
        if (!this.isBlocked(nextX, this.mobi.y)) this.mobi.x = nextX;
        const nextY = this.mobi.y + dy;
        if (!this.isBlocked(this.mobi.x, nextY)) this.mobi.y = nextY;
    }

    private isBlocked (x: number, y: number): boolean {
        const radius = 17;
        if (x < radius || x > this.worldWidth - radius || y < radius || y > this.worldHeight - radius) return false;
        return this.obstacles.some((item) =>
            x + radius > item.x && x - radius < item.x + item.width
            && y + radius > item.y && y - radius < item.y + item.height
        );
    }

    private nearestWalkablePosition (x: number, y: number): { x: number; y: number } {
        if (!this.isBlocked(x, y)) return { x, y };
        const radius = 17;
        const padding = 2;
        const candidates = this.obstacles.flatMap((item) => [
            { x: item.x - radius - padding, y },
            { x: item.x + item.width + radius + padding, y },
            { x, y: item.y - radius - padding },
            { x, y: item.y + item.height + radius + padding },
            { x: item.x - radius - padding, y: item.y - radius - padding },
            { x: item.x + item.width + radius + padding, y: item.y - radius - padding },
            { x: item.x - radius - padding, y: item.y + item.height + radius + padding },
            { x: item.x + item.width + radius + padding, y: item.y + item.height + radius + padding }
        ]).filter((candidate) =>
            candidate.x >= radius && candidate.x <= this.worldWidth - radius
            && candidate.y >= radius && candidate.y <= this.worldHeight - radius
            && !this.isBlocked(candidate.x, candidate.y));
        candidates.sort((left, right) =>
            Math.hypot(left.x - x, left.y - y) - Math.hypot(right.x - x, right.y - y));
        return candidates[0] ?? spawnPosition('center', this.worldWidth, this.worldHeight);
    }

    private interact (): void {
        const target = this.interactions.nearest(this.mobi.x, this.mobi.y, 76);
        if (!target) return;
        if (target.isCharacter) {
            const characterId = target.id ?? 'character.unknown';
            gameSession.events.emit({
                type: 'character_interacted',
                characterId,
                locationId: this.currentLocationId
            });
            const interactionFlag = `world.character_interacted.${characterId}`;
            if (gameSession.state.worldFlags[interactionFlag] !== true) {
                gameSession.state.worldFlags[interactionFlag] = true;
                gameSession.events.emit({ type: 'world_flag_changed', flagId: interactionFlag, value: true });
                gameSession.persist();
            }
        } else if (target.id) {
            gameSession.events.emit({
                type: 'object_interacted', objectId: target.id,
                locationId: this.currentLocationId
            });
        }
        const associatedQuests = target.id
            ? ALL_QUESTS.filter((quest) => quest.characterIds.includes(target.id!)) : [];
        const baseQuests = associatedQuests.filter((quest) => quest.id !== target.bonusQuestId);
        const bonusQuestActive = Boolean(target.bonusQuestId
            && gameSession.quests.status(target.bonusQuestId) === 'active');
        const characterQuest = bonusQuestActive
            ? associatedQuests.find((quest) => quest.id === target.bonusQuestId)
            : baseQuests.find((quest) => gameSession.quests.status(quest.id) === 'active')
                ?? baseQuests[0];
        const questActive = characterQuest
            ? gameSession.quests.status(characterQuest.id) === 'active' : false;
        const questComplete = characterQuest
            ? gameSession.quests.status(characterQuest.id) === 'completed' : false;
        const minigameId = bonusQuestActive ? target.bonusMinigameId : target.minigameId;
        const readyFlag = bonusQuestActive ? target.bonusMinigameReadyFlag : target.minigameReadyFlag;
        const completeFlag = bonusQuestActive ? target.bonusMinigameCompleteFlag : target.minigameCompleteFlag;
        const minigameReady = minigameId
            && (!readyFlag || gameSession.state.worldFlags[readyFlag] === true);
        const minigameComplete = completeFlag && gameSession.state.worldFlags[completeFlag] === true;
        if (target.action) target.action();
        else if (canLaunchCharacterMinigame(bonusQuestActive || baseQuests.length > 0, questActive,
            Boolean(minigameReady), Boolean(minigameComplete)) && !questComplete) {
            this.startMinigame(minigameId!, target.conversationId, completeFlag);
        }
        else if (target.conversationId) this.startConversation(target.conversationId);
        else this.dialogue.show(target.label, target.dialogue ?? 'There is nothing more to see here.', [], () => {}, () => gameSession.persist());
    }

    protected startConversation (conversationId: string): void {
        const node = gameSession.dialogue.start(conversationId);
        if (!node) return;
        this.showDialogueNode(node);
    }

    protected showDialogueNode (node: import('../content/GameContent').DialogueNode): void {
        const choices = gameSession.dialogue.choices().map((choice) => ({ id: choice.id, text: choice.text }));
        this.dialogue.show(gameSession.dialogue.currentCharacterName(), node.text, choices, (choiceId) => {
            const result = gameSession.dialogue.choose(choiceId);
            gameSession.persist();
            if (result.node) this.showDialogueNode(result.node);
            else {
                this.dialogue.close();
                if (gameSession.state.modeId === 'mode.full'
                    && gameSession.state.worldFlags['world.festival_ready'] === true
                    && this.config.key === 'TownSquare') {
                    this.showFullVictory();
                }
            }
        }, () => {
            gameSession.dialogue.close();
            gameSession.persist();
        }, node.characterId);
    }

    private startMinigame (minigameId: string, returnConversationId?: string, completionFlag?: string): void {
        const baseMinigameId = BONUS_MINIGAME_BASE_IDS[minigameId] ?? minigameId;
        const requiredTool: Record<string, string> = {
            'minigame.townica_categories': 'tool.townica',
            'minigame.market_evidence': 'tool.data_diamonds',
            'minigame.festival_match': 'tool.giving_stories',
            'minigame.townica_milo_presence': 'tool.townica',
            'minigame.townica_bank_branches': 'tool.townica',
            'minigame.townica_private_directory': 'tool.townica',
            'minigame.sprocket_components': 'tool.sprocket',
            'minigame.viziwebs_context': 'tool.viziwebs'
        };
        const toolId = requiredTool[baseMinigameId];
        if (toolId && gameSession.state.selectedToolId !== toolId) {
            this.showFeedback('CHOOSE MOBI\'S TOOL', 'Try the appropriate MOBI tool from the utility belt. Nothing is lost; you can choose again with I.');
            return;
        }
        const launch = gameSession.minigames.launch(
            { id: minigameId, displayName: minigameId },
            toolId ?? 'report.neutral',
            gameSession.state.selectedToolModeId ?? undefined
        );
        if (!launch) {
            this.showFeedback('ACTIVITY UNAVAILABLE', 'This activity is already open or could not be launched.');
            return;
        }
        this.minigamePanel.show(minigameId, (result) => {
            const completed = gameSession.minigames.complete(result);
            if (!completed) return;
            if (completed.result.status === 'success' && completionFlag
                && gameSession.state.worldFlags[completionFlag] !== true) {
                gameSession.state.worldFlags[completionFlag] = true;
                gameSession.events.emit({ type: 'world_flag_changed', flagId: completionFlag, value: true });
            }
            gameSession.events.emit({
                type: 'minigame_completed',
                minigameId: completed.launch.minigameId,
                result: completed.result.status
            });
            gameSession.persist();
            if (returnConversationId && !this.victoryPanel.isOpen) this.startConversation(returnConversationId);
        });
    }

    private showFullVictory (): void {
        if (this.cinematicPanel.isOpen || this.victoryPanel.isOpen) return;
        this.cinematicPanel.show(() => {
            gameSession.state.victoryShown = true;
            gameSession.state.festivalAccess = true;
            gameSession.state.worldFlags['world.phase2.victory_shown'] = true;
            gameSession.persist();
            this.victoryPanel.showFull({
            explore: () => this.scene.start('FestivalGrounds', { spawn: 'bottom' }),
            toolkit: () => this.openUtilityBelt(),
            replay: () => this.scene.start('MainMenu')
            });
        });
    }

    private showJourneyVictory (modeId: string): void {
        const titles: Record<string, string> = {
            'mode.supports': `${COMMUNITY_ROLE_LABELS.supports} Champion`,
            'mode.businesses': `${COMMUNITY_ROLE_LABELS.businesses} Champion`,
            'mode.banks': `${COMMUNITY_ROLE_LABELS.banks} Champion`,
            'mode.partnerships': `${COMMUNITY_ROLE_LABELS.partnerships} Champion`
        };
        const accomplishments: Record<string, string> = {
            'mode.supports': `${COMMUNITY_ROLE_LABELS.supports} helped a Riverside visitor discover a local place and browse a community story.`,
            'mode.businesses': `${COMMUNITY_ROLE_LABELS.businesses} connected a food-truck location preview with careful florist market questions.`,
            'mode.banks': `${COMMUNITY_ROLE_LABELS.banks} reviewed fictional context and identified a relationship conversation, not credit approval.`,
            'mode.partnerships': `${COMMUNITY_ROLE_LABELS.partnerships} completed a local student project with Sprocket, Data Diamonds, and Giving Stories.`
        };
        this.victoryPanel.showJourney(titles[modeId] ?? 'COMMUNITY CHAMPION', accomplishments[modeId] ?? 'You completed your community journey.', {
            explore: () => {},
            toolkit: () => this.openUtilityBelt(),
            replay: () => this.scene.start('MainMenu'),
            full: () => {
                gameSession.resetMode('mode.full');
                this.scene.start('TownSquare', { spawn: 'center' });
            }
        });
    }

    private updateInteractionPrompt (): void {
        const target = this.interactions.nearest(this.mobi.x, this.mobi.y, 96);
        if (!target) {
            this.prompt.setVisible(false);
            return;
        }
        this.prompt.setText(`E  ${target.label}`).setVisible(true);
    }

    private tryExit (): void {
        const margin = 12;
        const side: Direction | null = this.mobi.x <= margin ? 'left'
            : this.mobi.x >= this.worldWidth - margin ? 'right'
                : this.mobi.y <= margin ? 'top'
                    : this.mobi.y >= this.worldHeight - margin ? 'bottom' : null;
        if (!side) return;
        const exit: ExitLink | undefined = this.config.exits.find((item) => item.direction === side);
        if (!exit) {
            this.mobi.x = Math.max(20, Math.min(this.worldWidth - 20, this.mobi.x));
            this.mobi.y = Math.max(20, Math.min(this.worldHeight - 20, this.mobi.y));
            return;
        }
        this.savePosition();
        this.scene.start(exit.target, { spawn: exit.spawn });
    }

    private savePosition (): void {
        gameSession.setPosition(this.config.key, this.mobi.x, this.mobi.y);
        this.lastSaveAt = this.time.now;
    }

    private onShutdown (): void {
        this.removeKeyboardListener?.();
        this.removeKeyboardListener = null;
        this.removeEventListener?.();
        this.removeEventListener = null;
        this.savePosition();
    }
}