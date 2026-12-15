import { Boot } from './scenes/Boot';
import { BuildingInterior } from './scenes/BuildingInterior';
import { FestivalGrounds } from './scenes/FestivalGrounds';
import { CivicGardens } from './scenes/CivicGardens';
import { FinancialDistrict } from './scenes/FinancialDistrict';
import { MainStreet } from './scenes/MainStreet';
import { MainMenu } from './scenes/MainMenu';
import { Riverside } from './scenes/Riverside';
import { TownHall } from './scenes/TownHall';
import { TownSquare } from './scenes/TownSquare';
import { AUTO, Game, Scale } from 'phaser';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 960,
    height: 640,
    parent: 'game-container',
    backgroundColor: '#182b2a',
    pixelArt: true,
    antialias: false,
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH
    },
    scene: [
        Boot,
        BuildingInterior,
        FestivalGrounds,
        MainMenu,
        TownSquare,
        TownHall,
        Riverside,
        MainStreet,
        FinancialDistrict,
        CivicGardens
    ]
};

const StartGame = (parent: string) => {

    return new Game({ ...config, parent });

}

export default StartGame;
