import Phaser from 'phaser';

export default class UIScene extends Phaser.Scene {
    constructor() {
        // Esta cena roda em paralelo com o jogo
        super({ key: 'UIScene' });
    }

    preload() {
        // Carrega as imagens do painel (Ajuste o caminho se a pasta for minúscula/maiúscula)
        this.load.image('character_panel', 'assets/UI/uiAssets/character_panel.png');
        this.load.image('action_panel', 'assets/UI/uiAssets/Action_panel.png');
    }

    create() {
        const largura = this.cameras.main.width;
        const altura = this.cameras.main.height;

        // 1. Barra de Vida (Canto Superior Esquerdo)
        // Usamos setOrigin(0, 0) para ancorar perfeitamente no canto
        this.vidaPanel = this.add.image(20, 20, 'character_panel');
        this.vidaPanel.setOrigin(0, 0);
        this.vidaPanel.setScale(3); // Escala para ficar visível (ajuste como quiser)

        // 2. Barra de Ação / Inventário Rápido (Centro Inferior)
        // setOrigin(0.5, 1) ancora o meio da imagem exatamente no chão da tela
        this.actionPanel = this.add.image(largura / 2, altura - 20, 'action_panel');
        this.actionPanel.setOrigin(0.5, 1);
        this.actionPanel.setScale(3);

        // Opcional: Escutar a PlayScene para atualizar a barra de vida no futuro
        const playScene = this.scene.get('PlayScene');
        playScene.events.on('tomou_dano', this.atualizarVida, this);
    }

    atualizarVida(quantidade) {
        console.log("Aqui programaremos a barra vermelha diminuindo!");
    }
}