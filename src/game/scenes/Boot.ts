import { Scene } from 'phaser';
import { ACTIVE_BACKGROUND_ASSETS } from '../content/BackgroundAssets';
import { ALL_CHARACTERS } from '../content/GameContent';
import { TOOLS } from '../systems/ToolCatalog';

export class Boot extends Scene
{
    constructor ()
    {
        super('Boot');
    }

    preload ()
    {
        for (const background of ACTIVE_BACKGROUND_ASSETS) {
            this.load.image(background.id, background.path);
        }
        this.load.spritesheet('character.mobi.walk', 'assets/characters/character.mobi.png', {
            frameWidth: 32,
            frameHeight: 48
        });
        for (const character of ALL_CHARACTERS) {
            if ((character.assetStatus === 'approved' || character.assetStatus === 'provisional')
                && character.assetRef) {
                this.load.image(character.id, character.assetRef);
            }
        }
        for (const tool of TOOLS) {
            if (tool.assetStatus === 'approved' && tool.assetRef) {
                this.load.image(tool.id, tool.assetRef);
            }
        }
    }

    create ()
    {
        this.scene.start('MainMenu');
    }
}
