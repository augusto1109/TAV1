import Phaser from 'phaser';
import MenuScene from './scenes/MenuScene.js';
import PlayScene from './scenes/PlayScene.js';
import UIScene from './scenes/UIScene.js';

var config = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    render: {
        pixelArt: true
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1200 },
            debug: false // True para ver as caixas de colisão
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    // Cenas do jogo
    scene: [MenuScene, PlayScene, UIScene]
};

var game = new Phaser.Game(config);