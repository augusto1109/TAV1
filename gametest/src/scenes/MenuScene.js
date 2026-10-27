import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    preload() {
        this.load.image('menu_bg', 'assets/UI/uiAssets/Main_menu.png');
        this.load.spritesheet('botoes', 'assets/UI/uiAssets/Buttons.png', { frameWidth: 64, frameHeight: 32 });
    }

    create() {
        this.cameras.main.setBackgroundColor('#1e1e1e');

        const largura = this.cameras.main.width;
        const altura = this.cameras.main.height;

        this.add.text(largura / 2, altura / 2 - 100, 'TAV1 - GAMETEST', {
            fontSize: '48px',
            fill: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // teste UI
        const btnJogar = this.add.sprite(largura / 2, altura / 2, 'botoes', 0).setScale(2);
        btnJogar.setInteractive({ useHandCursor: true });

        btnJogar.on('pointerover', () => { btnJogar.setFrame(1); });
        btnJogar.on('pointerout', () => { btnJogar.setFrame(0); });

        btnJogar.on('pointerdown', () => { this.scene.start('PlayScene'); });

        const btnCreditos = this.add.text(largura / 2, altura / 2 + 80, 'CRÉDITOS', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);

        btnCreditos.setInteractive({ useHandCursor: true });
        btnCreditos.on('pointerdown', () => {
            console.log("Tela de créditos não implementada ainda.");
        });
    }
}