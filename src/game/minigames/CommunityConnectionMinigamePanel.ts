import { GameObjects, Scene } from 'phaser';
import type { MinigameFramework, MinigameResult } from '../systems/MinigameFramework';
import { BONUS_MINIGAME_BASE_IDS } from '../content/Phase3Content';
import { COMMUNITY_ROLE_LABELS } from '../content/CommunityTerminology';
import {
    DEFAULT_PROSPECT_FILTERS, filterProspectBusinesses, filterTownicaBusinesses,
    findGardenStory, getMarketReportProgress, GIVING_STORIES, MARKET_MAKEUP_CARDS,
    ADDITIONAL_PRODUCT_EXPERIENCES,
    MARKET_MAKEUP_GEOGRAPHY, PROSPECT_BUSINESSES,
    TOWNICA_CATEGORIES, TOWNICA_SUBCATEGORIES,
    type ProspectFilters
} from '../content/ProductExperienceContent';

interface Choice {
    id: string;
    label: string;
}

export class CommunityConnectionMinigamePanel {
    private objects: GameObjects.GameObject[] = [];
    private open = false;
    private onResult: ((result: MinigameResult) => void) | null = null;
    private minigameId = '';
    private townicaStage: 'category' | 'subcategory' | 'results' | 'details' = 'category';
    private townicaParentId = '';
    private townicaCategoryId = '';
    private selectedBusinessId = '';
    private revealedCards = new Set<string>();
    private marketOpen = false;
    private prospectGeographySelected = false;
    private prospectFilters: ProspectFilters = { ...DEFAULT_PROSPECT_FILTERS };
    private prospectFilterMenu: keyof ProspectFilters | null = null;
    private selectedProspectId = '';
    private selectedStoryId = '';
        private selectedActivityCardId = '';
    private currentChoices: Choice[] = [];
    private currentChoiceHandler: ((choiceId: string) => void) | null = null;

    constructor (private readonly scene: Scene, _engine: MinigameFramework) {}

    show (minigameId: string, onResult: (result: MinigameResult) => void): void {
        this.clear();
        this.open = true;
        this.minigameId = minigameId;
        this.townicaStage = 'category';
        this.townicaParentId = '';
        this.townicaCategoryId = '';
        this.selectedBusinessId = '';
        this.revealedCards.clear();
        this.marketOpen = false;
        this.prospectGeographySelected = false;
        this.prospectFilters = { ...DEFAULT_PROSPECT_FILTERS };
        this.prospectFilterMenu = null;
        this.selectedProspectId = '';
        this.selectedStoryId = '';
            this.selectedActivityCardId = '';
        this.onResult = onResult;
        this.renderFrame();
    }

    cancel (): void { this.finish({ status: 'cancelled' }); }

    answerIndex (index: number): void {
        const choice = this.currentChoices[index];
        if (choice) {
            const selected = this.currentChoiceHandler;
            if (selected) selected(choice.id);
        }
    }
    get isOpen (): boolean { return this.open; }

    private renderFrame (): void {
        this.clearObjectsOnly();
        this.currentChoices = [];
        this.currentChoiceHandler = null;
        this.push(this.scene.add.rectangle(480, 320, 830, 540, 0x142522, 0.9).setScrollFactor(0).setDepth(120));
        this.push(this.scene.add.rectangle(480, 320, 700, 450, 0x1d302d, 0.99).setStrokeStyle(4, 0xe8c878).setScrollFactor(0).setDepth(121));

        const baseMinigameId = BONUS_MINIGAME_BASE_IDS[this.minigameId] ?? this.minigameId;
        if (baseMinigameId === 'minigame.townica_categories') this.renderTownica();
        else if (baseMinigameId === 'minigame.market_evidence') this.renderMarket();
        else if (baseMinigameId === 'minigame.prospect_match') this.renderProspect();
        else if (baseMinigameId === 'minigame.festival_match') this.renderFestival();
        else if (ADDITIONAL_PRODUCT_EXPERIENCES[baseMinigameId]) this.renderAdditionalProductExperience(baseMinigameId);
        else this.finish({ status: 'cancelled' });

        this.push(this.scene.add.text(480, 526, 'ESC cancels  /  Choose again any time', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#c6d6bf'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(123));
    }

    private renderTownica (): void {
        this.pushTitle('TOWNICA  /  LOCAL BUSINESS DIRECTORY');
        this.pushTag('FICTIONAL LOCAL LISTINGS', 774, 119, '#c6e8d1');

        if (this.townicaStage === 'category') {
            this.pushPrompt('Browse a category to start your directory search.');
            this.renderChoices(TOWNICA_CATEGORIES.map(({ id, label }) => ({ id, label })), (id) => {
                this.townicaParentId = id;
                this.townicaStage = 'subcategory';
                this.renderFrame();
            });
            return;
        }

        if (this.townicaStage === 'subcategory') {
            const parent = TOWNICA_CATEGORIES.find((item) => item.id === this.townicaParentId);
            this.pushBreadcrumb(`${parent?.label ?? 'Categories'}  /  Choose a category`);
            const subcategories = TOWNICA_SUBCATEGORIES.filter((item) => item.parentId === this.townicaParentId);
            this.renderChoices(subcategories.map(({ id, label }) => ({ id, label })), (id) => {
                this.townicaCategoryId = id;
                this.townicaStage = 'results';
                this.renderFrame();
            });
            this.renderBackButton('Back to categories', () => {
                this.townicaStage = 'category';
                this.renderFrame();
            });
            return;
        }

        if (this.townicaStage === 'results') {
            const category = TOWNICA_SUBCATEGORIES.find((item) => item.id === this.townicaCategoryId);
            const businesses = filterTownicaBusinesses(this.townicaCategoryId);
            this.pushBreadcrumb(`${category?.label ?? ''}  /  ${businesses.length} results`);
            if (businesses.length === 0) this.pushPrompt('No fictional listings match yet. Browse another category.');
            this.renderChoices(businesses.map((business) => ({
                id: business.id, label: `${business.name}  /  ${business.neighborhood}`
            })), (id) => {
                this.selectedBusinessId = id;
                this.townicaStage = 'details';
                this.renderFrame();
            });
            this.renderBackButton('Change category', () => {
                this.townicaStage = 'subcategory';
                this.renderFrame();
            });
            return;
        }

        const business = filterTownicaBusinesses(this.townicaCategoryId)
            .find((item) => item.id === this.selectedBusinessId);
        if (!business) {
            this.townicaStage = 'results';
            this.renderFrame();
            return;
        }
        this.pushBreadcrumb(`Food  /  Bakeries  /  ${business.name}`);
        this.pushCard(480, 274, 540, 132, 0x2a4840, 0xd5ca8b);
        this.pushText(business.name, 250, 234, 21, '#fff4d5', true);
        this.pushText(`${business.neighborhood}  /  Bakery`, 250, 269, 14, '#c6e8d1');
        this.pushWrappedText(business.description, 250, 299, 500, 14, '#fff4d5');
        this.renderChoices([
            { id: 'show_eleanor', label: this.minigameId === 'minigame.bonus.supports.visitor_discovery'
                ? 'Share this local discovery with Oliver' : 'Show Eleanor' },
            { id: 'back_to_results', label: 'Back to results' }
        ], (id) => {
            if (id === 'show_eleanor' && business.id === 'business.willow') {
                this.finish({ status: 'success', score: 1 });
            } else if (id === 'show_eleanor') {
                this.showHint('Eleanor is looking for Willow Cupcakery. Keep exploring the directory.');
            } else {
                this.townicaStage = 'results';
                this.renderFrame();
            }
        }, 416);
    }

    private renderMarket (): void {
        this.pushTitle(this.minigameId === 'minigame.bonus.partnerships.data_diamonds'
            ? 'DATA DIAMONDS  /  STUDENT PROJECT CONTEXT' : 'DATA DIAMONDS  /  MARKET MAKE-UP');
        this.pushTag('FICTIONAL DEMONSTRATION DATA', 774, 119, '#f0d98f');
        if (!this.marketOpen) {
            this.pushPrompt('Choose the market geography to open the report.');
            this.renderChoices([{ id: 'main_street', label: `${MARKET_MAKEUP_GEOGRAPHY}  /  Open Market Make-Up` }], () => {
                this.marketOpen = true;
                this.renderFrame();
            }, 285);
            return;
        }

        this.renderInstrumentHeader();
        this.pushBreadcrumb(`MARKET MAKE-UP  /  ${MARKET_MAKEUP_GEOGRAPHY.toUpperCase()}`);
        this.pushPrompt('Open all three report cards to review the demonstration findings.');
        const cards = MARKET_MAKEUP_CARDS;
        const cardXs = [278, 480, 682];
        const allRevealed = getMarketReportProgress(this.revealedCards).readyForConclusion;
        cards.forEach((card, index) => {
            const selected = this.revealedCards.has(card.id);
            this.pushCard(cardXs[index], 314, 192, 168,
                selected ? 0x3e6654 : 0x293d39, selected ? 0xe8c878 : 0x6e8f7a);
            this.pushText(`${index + 1}  /  ${card.title}`, cardXs[index] - 82, 254, 13, '#fff4d5', true, 164);
            this.pushWrappedText(selected ? card.finding : 'Open report card', cardXs[index] - 82, 294, 164, 12,
                selected ? '#f5e7ae' : '#c6d6bf');
            const hitTarget = this.scene.add.rectangle(cardXs[index], 314, 192, 168, 0xffffff, 0.001)
                .setScrollFactor(0).setDepth(124).setInteractive({ useHandCursor: true });
            hitTarget.on('pointerdown', () => {
                this.revealedCards.add(card.id);
                this.renderFrame();
            });
            this.push(hitTarget);
        });
        if (allRevealed) {
            this.pushPrompt('Select an informed next step. These fictional findings do not guarantee success.', 416);
            this.renderChoices([
                { id: 'cautious', label: 'The market looks promising, but further investigation and planning are needed.' },
                { id: 'guaranteed', label: 'The market guarantees expansion success.' }
            ], (id) => {
                if (id === 'cautious') this.finish({ status: 'success', score: 1 });
                else this.showHint('Market information can guide investigation; it cannot guarantee an outcome.');
            }, 442, 560, 36, 12);
        } else {
            this.setKeyboardChoices(cards.map((card) => ({ id: card.id, label: card.title })), (id) => {
                this.revealedCards.add(id);
                this.renderFrame();
            });
        }
    }

    private renderProspect (): void {
        this.pushTitle(this.minigameId === 'minigame.bonus.banks.relationship_prospect'
            ? 'COMMERCIAL PROSPECTING  /  RELATIONSHIP LEAD' : 'COMMERCIAL PROSPECTING REPORT');
        this.pushTag('FICTIONAL DEMONSTRATION RECORDS', 774, 119, '#f0d98f');
        if (!this.prospectGeographySelected) {
            this.pushPrompt('Select a report geography to view fictional business records.');
            this.renderChoices([{ id: 'acc_town', label: 'ACC Town' }], () => {
                this.prospectGeographySelected = true;
                this.prospectFilters = { ...DEFAULT_PROSPECT_FILTERS, geography: 'ACC Town' };
                this.renderFrame();
            }, 285);
            return;
        }

        this.pushPrompt('Select map markers or list entries to inspect a business profile.', 155);
        this.renderProspectMap();
    }

    private renderFestival (): void {
        this.pushTitle('GIVING STORIES  /  COMMUNITY STORYBOOK');
        this.pushTag('FICTIONAL COMMUNITY STORIES', 774, 119, '#c6e8d1');
        this.pushCard(480, 163, 620, 42, 0x263e39, 0x688877);
        this.pushText(`STORY MESSENGER  /  New stories from ${COMMUNITY_ROLE_LABELS.businesses}`, 196, 152, 13, '#c6e8d1', true, 570);
        this.pushPrompt('Open a story to read how a local business supports its community.', 202);

        const selected = GIVING_STORIES.find((story) => story.id === this.selectedStoryId);
        GIVING_STORIES.forEach((story, index) => {
            const y = 273 + index * 64;
            const isSelected = story.id === this.selectedStoryId;
            this.pushCard(326, y, 300, 54, isSelected ? 0x496a50 : 0x314942, isSelected ? 0xe8c878 : 0x8eaa8e);
            this.pushText(story.title, 190, y - 11, 12, '#fff4d5', true, 264);
            this.pushText(story.business, 190, y + 10, 11, '#c6e8d1', false, 264);
            const hitTarget = this.scene.add.rectangle(326, y, 300, 54, 0xffffff, 0.001)
                .setScrollFactor(0).setDepth(124).setInteractive({ useHandCursor: true });
            hitTarget.on('pointerdown', () => {
                this.selectedStoryId = story.id;
                this.renderFrame();
            });
            this.push(hitTarget);
        });
        if (selected) {
            this.pushCard(650, 337, 292, 248, 0x2b403a, 0xc6e8d1);
            this.pushText(selected.title, 526, 228, 15, '#fff4d5', true, 248);
            this.pushText(`BUSINESS  /  ${selected.business}`, 526, 264, 11, '#c6e8d1', true, 248);
            this.pushWrappedText(`INITIATIVE  /  ${selected.initiative}`, 526, 288, 248, 12, '#f0d98f');
            this.pushWrappedText(`CONTRIBUTION  /  ${selected.contribution}`, 526, 326, 248, 12, '#fff4d5');
            this.pushWrappedText(selected.summary, 526, 375, 248, 12, '#d4dfcb');
            this.renderChoices([{ id: 'present', label: this.minigameId === 'minigame.bonus.supports.story'
                ? 'Share this story with Rosa'
                : this.minigameId === 'minigame.bonus.partnerships.giving_story'
                    ? 'Connect this story to Kai’s project' : 'Present this story to Grace and Sarah' }], (id) => {
                if (id === 'present' && findGardenStory(selected.id)) {
                    this.finish({ status: 'success', score: 1 });
                } else {
                    this.showHint('Find the story about Riverside Community Garden, then present it to Grace and Sarah.');
                }
            }, 486, 250, 38, 12);
        } else {
            this.setKeyboardChoices(GIVING_STORIES.map((story) => ({ id: story.id, label: story.title })), (id) => {
                this.selectedStoryId = id;
                this.renderFrame();
            });
        }
    }

    private renderAdditionalProductExperience (baseMinigameId = this.minigameId): void {
        const activity = ADDITIONAL_PRODUCT_EXPERIENCES[baseMinigameId];
        if (!activity) return;
        this.pushTitle(activity.title);
        this.pushTag('FICTIONAL / PLACEHOLDER CONTENT', 774, 119, '#f0d98f');
        this.pushPrompt(activity.notice, 174);

        if (activity.layout === 'gears') {
            const centers = [220, 350, 480, 610, 740];
            activity.cards.forEach((card, index) => {
                const diameter = card.size === 'largest' ? 78 : card.size === 'second-largest' ? 66 : 52;
                const x = centers[index];
                const y = 320;
                const teeth = this.scene.add.graphics().setScrollFactor(0).setDepth(122);
                teeth.fillStyle(card.id === this.selectedActivityCardId ? 0x86aa73 : 0x607d63);
                for (let tooth = 0; tooth < 8; tooth += 1) {
                    const angle = tooth * Math.PI / 4;
                    const toothX = x + Math.cos(angle) * (diameter / 2 + 5);
                    const toothY = y + Math.sin(angle) * (diameter / 2 + 5);
                    teeth.fillRect(toothX - 4, toothY - 4, 8, 8);
                }
                this.push(teeth);
                const gear = this.scene.add.circle(x, y, diameter / 2,
                    card.id === this.selectedActivityCardId ? 0x86aa73 : 0x496a50)
                    .setStrokeStyle(3, 0xe8c878).setScrollFactor(0).setDepth(123)
                    .setInteractive({ useHandCursor: true });
                gear.on('pointerdown', () => {
                    this.selectedActivityCardId = card.id;
                    this.renderFrame();
                });
                this.push(gear);
                this.push(this.scene.add.text(x, y + diameter / 2 + 17, card.title, {
                    fontFamily: 'Trebuchet MS, sans-serif', fontSize: '10px', color: '#fff4d5',
                    wordWrap: { width: 110 }, align: 'center'
                }).setOrigin(0.5).setScrollFactor(0).setDepth(124));
            });
        } else {
            activity.cards.forEach((card, index) => {
                const y = 248 + index * 75;
                const selected = this.selectedActivityCardId === card.id;
                this.pushCard(480, y, 560, 66, selected ? 0x496a50 : 0x2d443e, selected ? 0xe8c878 : 0x718a73);
                this.pushText(card.title, 220, y - 22, 12, '#fff4d5', true, 510);
                this.pushWrappedText(selected ? card.detail : 'Select to inspect this demonstration item.', 220, y - 2, 510, 11,
                    selected ? '#f0d98f' : '#c6d6bf');
                const hitTarget = this.scene.add.rectangle(480, y, 560, 66, 0xffffff, 0.001)
                    .setScrollFactor(0).setDepth(124).setInteractive({ useHandCursor: true });
                hitTarget.on('pointerdown', () => {
                    this.selectedActivityCardId = card.id;
                    this.renderFrame();
                });
                this.push(hitTarget);
            });
        }

        const selected = activity.cards.find((card) => card.id === this.selectedActivityCardId);
        this.setKeyboardChoices(activity.cards.map((card) => ({ id: card.id, label: card.title })), (id) => {
            this.selectedActivityCardId = id;
            this.renderFrame();
        });
        if (selected) {
            this.pushWrappedText(selected.detail, 210, 447, 540, 11, '#f0d98f');
            this.renderChoices([{ id: 'finish_activity', label: activity.finishLabel }], (id) => {
                if (id === 'finish_activity') this.finish({ status: 'success', score: 1 });
            }, 490, 520, 34, 12);
        }
    }

    private pushTitle (text: string): void {
        this.push(this.scene.add.text(480, 112, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '18px', color: '#fff4d5', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(122));
    }

    private pushPrompt (text: string, y = 174): void {
        this.push(this.scene.add.text(480, y, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '14px', color: '#fff4d5',
            wordWrap: { width: 600 }, align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(122));
    }

    private renderChoices (
        choices: Choice[], onChoice: (choiceId: string) => void, startY = 246,
        width = 560, height = 46, fontSize = 14
    ): void {
        this.currentChoices = choices;
        this.currentChoiceHandler = onChoice;
        const rowHeight = Math.min(58, height + 10);
        choices.forEach((choice, index) => {
            const y = startY + index * rowHeight;
            const button = this.scene.add.rectangle(480, y, width, height, 0x314942)
                .setStrokeStyle(2, 0x9cae83).setScrollFactor(0).setDepth(122)
                .setInteractive({ useHandCursor: true });
            const label = this.scene.add.text(480, y, `${index + 1}. ${choice.label}`, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: `${fontSize}px`, color: '#fff4d5',
                wordWrap: { width: width - 24 }, align: 'center'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(123);
            button.on('pointerdown', () => onChoice(choice.id));
            label.setInteractive({ useHandCursor: true }).on('pointerdown', () => onChoice(choice.id));
            this.push(button);
            this.push(label);
        });
    }

    private showHint (text: string): void {
        this.push(this.scene.add.text(480, 506, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#f0d98f',
            wordWrap: { width: 600 }, align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(124));
    }

    private renderProspectMap (): void {
        const mapLeft = 154;
        const mapTop = 218;
        const mapWidth = 372;
        const mapHeight = 258;
        this.pushCard(mapLeft + mapWidth / 2, mapTop + mapHeight / 2, mapWidth, mapHeight, 0x263d3d, 0x78a4a0);
        const roads = this.scene.add.graphics().setScrollFactor(0).setDepth(123);
        roads.lineStyle(8, 0xc8ad7b, 0.85);
        roads.lineBetween(mapLeft + 25, mapTop + 167, mapLeft + 340, mapTop + 50);
        roads.lineBetween(mapLeft + 80, mapTop + 30, mapLeft + 255, mapTop + 238);
        roads.lineStyle(2, 0x9cb7a3, 0.55);
        roads.lineBetween(mapLeft + 15, mapTop + 110, mapLeft + 353, mapTop + 110);
        this.push(roads);
        this.pushText('ACC TOWN  /  BUSINESS MAP', mapLeft + 14, mapTop + 12, 10, '#fff4d5', true, 250);

        const visibleBusinesses = filterProspectBusinesses(PROSPECT_BUSINESSES, this.prospectFilters);
        for (const business of visibleBusinesses) {
            const x = mapLeft + 20 + business.mapX * (mapWidth - 40);
            const y = mapTop + 30 + business.mapY * (mapHeight - 60);
            const selected = business.id === this.selectedProspectId;
            const marker = this.scene.add.circle(x, y, selected ? 10 : 7, selected ? 0xf3be38 : 0xd41e3d)
                .setStrokeStyle(2, 0xfff4d5).setScrollFactor(0).setDepth(125).setInteractive({ useHandCursor: true });
            marker.on('pointerdown', () => {
                this.selectedProspectId = business.id;
                this.renderFrame();
            });
            this.push(marker);
        }
        this.renderProspectControls();
    }

    private renderProspectControls (): void {
        const businesses = filterProspectBusinesses(PROSPECT_BUSINESSES, this.prospectFilters);
        const controls: { key: keyof ProspectFilters; label: string }[] = [
            { key: 'geography', label: `Geography: ${this.prospectFilters.geography === 'any' ? 'All' : this.prospectFilters.geography}` },
            { key: 'industry', label: `Industry: ${this.prospectFilters.industry === 'any' ? 'All' : this.prospectFilters.industry}` },
            { key: 'size', label: `Size: ${this.prospectFilters.size}` },
            { key: 'independent', label: `Status: ${this.prospectFilters.independent}` }
        ];
        controls.forEach((control, index) => {
            const x = index % 2 === 0 ? 624 : 754;
            const y = index < 2 ? 185 : 222;
            const button = this.scene.add.rectangle(x, y, 124, 30, 0x354f48).setStrokeStyle(1, 0x9cae83)
                .setScrollFactor(0).setDepth(123).setInteractive({ useHandCursor: true });
            const label = this.scene.add.text(x, y, control.label, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '9px', color: '#fff4d5',
                wordWrap: { width: 112 }, align: 'center'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(124);
            button.on('pointerdown', () => {
                this.prospectFilterMenu = control.key;
                this.renderFrame();
            });
            this.push(button);
            this.push(label);
        });

        this.pushText(`BUSINESSES  /  ${businesses.length}`, 564, 250, 10, '#c6e8d1', true, 235);
        businesses.slice(0, 4).forEach((business, index) => {
            const y = 271 + index * 30;
            const selected = business.id === this.selectedProspectId;
            const row = this.scene.add.rectangle(685, y, 244, 26, selected ? 0x496a50 : 0x2d443e)
                .setStrokeStyle(1, selected ? 0xe8c878 : 0x688877).setScrollFactor(0).setDepth(123)
                .setInteractive({ useHandCursor: true });
            const label = this.scene.add.text(571, y, business.name, {
                fontFamily: 'Trebuchet MS, sans-serif', fontSize: '10px', color: '#fff4d5'
            }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(124);
            const select = (): void => {
                this.selectedProspectId = business.id;
                this.prospectFilterMenu = null;
                this.renderFrame();
            };
            row.on('pointerdown', select);
            label.setInteractive({ useHandCursor: true }).on('pointerdown', select);
            this.push(row);
            this.push(label);
        });

        if (this.prospectFilterMenu) {
            this.renderProspectFilterMenu(this.prospectFilterMenu);
            return;
        }

        const selected = businesses.find((business) => business.id === this.selectedProspectId);
        if (!selected) {
            this.setKeyboardChoices(businesses.map((business) => ({ id: business.id, label: business.name })), (id) => {
                this.selectedProspectId = id;
                this.renderFrame();
            });
            return;
        }

        this.pushCard(685, 423, 248, 96, 0x263e39, 0x9cae83);
        this.pushWrappedText(`${selected.name}  /  ${selected.industry}`, 570, 385, 226, 10, '#fff4d5');
        this.pushWrappedText(`${selected.employeeCount} employees  /  ${selected.independent ? 'Independent' : 'Not independent'}`, 570, 404, 226, 10, '#c6e8d1');
        this.pushWrappedText(`${selected.geographicArea}  /  ${selected.salesInformation}`, 570, 423, 226, 9, '#f0d98f');
        this.setKeyboardChoices([{ id: 'mark_prospect', label: 'Mark as Potential Prospect' }], (id) => {
            this.markProspect(id, selected.id);
        });
        const button = this.scene.add.rectangle(685, 495, 226, 30, 0x527e62).setStrokeStyle(2, 0xe8c878)
            .setScrollFactor(0).setDepth(125).setInteractive({ useHandCursor: true });
        const label = this.scene.add.text(685, 495, 'Mark as Potential Prospect', {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#fff4d5'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(126);
        button.on('pointerdown', () => this.markProspect('mark_prospect', selected.id));
        label.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.markProspect('mark_prospect', selected.id));
        this.push(button);
        this.push(label);
    }

    private renderProspectFilterMenu (key: keyof ProspectFilters): void {
        const options: Record<keyof ProspectFilters, Choice[]> = {
            geography: [
                { id: 'geography:ACC Town', label: 'ACC Town' },
                { id: 'geography:Neighboring Area', label: 'Neighboring Area' },
                { id: 'geography:any', label: 'All areas' }
            ],
            industry: [
                { id: 'industry:any', label: 'All industries' },
                { id: 'industry:Food & Beverage', label: 'Food & Beverage' },
                { id: 'industry:Retail', label: 'Retail' }
            ],
            size: [
                { id: 'size:any', label: 'Any business size' },
                { id: 'size:small', label: 'Small  /  1-10 employees' },
                { id: 'size:medium', label: 'Medium  /  11-50 employees' },
                { id: 'size:large', label: 'Large  /  51+ employees' }
            ],
            independent: [
                { id: 'independent:any', label: 'Any ownership' },
                { id: 'independent:independent', label: 'Independent' },
                { id: 'independent:chain', label: 'Not independent' }
            ]
        };
        this.pushCard(685, 360, 260, 190, 0x1d302d, 0xe8c878);
        this.renderChoices(options[key], (id) => {
            const [filterKey, value] = id.split(':') as [keyof ProspectFilters, string];
            if (filterKey === 'geography') this.prospectFilters.geography = value;
            else if (filterKey === 'industry') this.prospectFilters.industry = value;
            else if (filterKey === 'size') this.prospectFilters.size = value as ProspectFilters['size'];
            else this.prospectFilters.independent = value as ProspectFilters['independent'];
            this.prospectFilterMenu = null;
            if (!filterProspectBusinesses(PROSPECT_BUSINESSES, this.prospectFilters)
                .some((business) => business.id === this.selectedProspectId)) this.selectedProspectId = '';
            this.renderFrame();
        }, 292, 245, 34, 11);
    }

    private markProspect (choiceId: string, businessId: string): void {
        if (choiceId !== 'mark_prospect') return;
        if (businessId === 'business.willow') this.finish({ status: 'success', score: 1 });
        else this.showHint('A prospect is a lead to consider, not a guaranteed customer.');
    }

    private pushBreadcrumb (text: string): void {
        this.push(this.scene.add.text(164, 143, text.toUpperCase(), {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '11px', color: '#c6e8d1'
        }).setScrollFactor(0).setDepth(123));
    }

    private pushTag (text: string, x: number, y: number, color: string): void {
        this.push(this.scene.add.text(x, y, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '9px', color,
            backgroundColor: '#263b37', padding: { x: 5, y: 3 }
        }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(123));
    }

    private pushText (
        text: string, x: number, y: number, size: number, color: string, bold = false, width?: number
    ): void {
        const style = {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: `${size}px`, color,
            fontStyle: bold ? 'bold' : 'normal'
        };
        if (width) Object.assign(style, { wordWrap: { width } });
        this.push(this.scene.add.text(x, y, text, style).setScrollFactor(0).setDepth(123));
    }

    private pushWrappedText (text: string, x: number, y: number, width: number, size: number, color: string): void {
        this.push(this.scene.add.text(x, y, text, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: `${size}px`, color,
            wordWrap: { width }, lineSpacing: 4
        }).setScrollFactor(0).setDepth(123));
    }

    private pushCard (x: number, y: number, width: number, height: number, fill: number, stroke: number): void {
        this.push(this.scene.add.rectangle(x, y, width, height, fill).setStrokeStyle(2, stroke)
            .setScrollFactor(0).setDepth(122));
    }

    private renderBackButton (label: string, action: () => void): void {
        const button = this.scene.add.rectangle(480, 454, 260, 38, 0x293d39)
            .setStrokeStyle(1, 0x9cae83).setScrollFactor(0).setDepth(123)
            .setInteractive({ useHandCursor: true });
        const text = this.scene.add.text(480, 454, label, {
            fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px', color: '#fff4d5'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(124).setInteractive({ useHandCursor: true });
        button.on('pointerdown', action);
        text.on('pointerdown', action);
        this.push(button);
        this.push(text);
    }

    private setKeyboardChoices (choices: Choice[], onChoice: (id: string) => void): void {
        this.currentChoices = choices;
        this.currentChoiceHandler = onChoice;
    }

    private renderInstrumentHeader (): void {
        const dial = this.scene.add.graphics().setScrollFactor(0).setDepth(123);
        dial.lineStyle(2, 0xe8c878).strokeCircle(778, 154, 22);
        dial.lineBetween(778, 154, 789, 143);
        dial.fillStyle(0xd41e3d).fillCircle(778, 154, 3);
        this.push(dial);
        this.pushText('MARKET SIGNAL  /  REVIEW', 164, 157, 10, '#f0d98f', true);
    }

    private finish (result: MinigameResult): void {
        this.currentChoices = [];
        this.currentChoiceHandler = null;
        this.open = false;
        const callback = this.onResult;
        this.onResult = null;
        this.clear();
        callback?.(result);
    }

    private push<T extends GameObjects.GameObject> (object: T): T {
        this.objects.push(object);
        return object;
    }

    private clearObjectsOnly (): void {
        for (const object of this.objects) object.destroy();
        this.objects = [];
    }

    private clear (): void {
        this.clearObjectsOnly();
    }
}
