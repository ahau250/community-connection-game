import { Scene } from 'phaser';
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
        for (const character of ALL_CHARACTERS) {
            if (character.assetStatus === 'approved' && character.assetRef) {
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
