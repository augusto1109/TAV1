import Phaser from 'phaser';

export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        // Chama a classe pai (o Sprite) passando a Cena, Posição e a Imagem inicial
        super(scene, x, y, 'player_idle');

        // Adiciona o jogador na tela e na fisica do jogo
        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);
    }

    preload() {
        this.load.spritesheet('player_idle', 'assets/characters/player/Virtual Guy/Idle.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_run', 'assets/characters/player/Virtual Guy/Run.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_jump', 'assets/characters/player/Virtual Guy/Jump.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_fall', 'assets/characters/player/Virtual Guy/Fall.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_doublejump', 'assets/characters/player/Virtual Guy/DoubleJump.png', { frameWidth: 32, frameHeight: 32 });
    }

    create() {
        // Player
        this.player = this.physics.add.sprite(500, 600, 'player_idle');

        this.player.setBounce(0.2);
        this.player.setCollideWorldBounds(true);
        this.player.setScale(1.5);
        this.player.setSize(14, 26);
        this.player.setOffset(9, 6);

        // Configurações do Jogador
        this.cursors = this.scene.input.keyboard.createCursorKeys();
        this.doubleJumpUnlocked = false;
        this.canDoubleJump = false;
        this.isDoubleJumping = false;
        this.upgradeItem = null;

        // Animações do Jogador
        this.anims.create({ key: 'idle', frames: this.anims.generateFrameNumbers('player_idle', { start: 0, end: 10 }), frameRate: 20, repeat: -1 });
        this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('player_run', { start: 0, end: 11 }), frameRate: 20, repeat: -1 });
        this.anims.create({ key: 'jump', frames: [{ key: 'player_jump', frame: 0 }], frameRate: 20 });
        this.anims.create({ key: 'fall', frames: [{ key: 'player_fall', frame: 0 }], frameRate: 20 });
        this.anims.create({ key: 'doublejump', frames: this.anims.generateFrameNumbers('player_doublejump', { start: 0, end: 5 }), frameRate: 20, repeat: 0 });
    }

    update() {
        const isGrounded = this.body.blocked.down;

        if (isGrounded) {
            this.isDoubleJumping = false;
        }

        // Movimento Horizontal
        if (this.cursors.left.isDown) {
            this.setVelocityX(-160);
            this.setFlipX(true);
        } else if (this.cursors.right.isDown) {
            this.setVelocityX(160);
            this.setFlipX(false);
        } else {
            this.setVelocityX(0);
        }

        // Pulo
        const justPressedJump = Phaser.Input.Keyboard.JustDown(this.cursors.up);

        if (justPressedJump) {
            if (isGrounded) {
                this.setVelocityY(-400);
                this.canDoubleJump = true;
            } else if (this.doubleJumpUnlocked && this.canDoubleJump && !this.isDoubleJumping) {
                this.setVelocityY(-300);
                this.canDoubleJump = false;
                this.isDoubleJumping = true;
            }
        }

        // Animações
        if (isGrounded) {
            if (Math.abs(this.body.velocity.x) > 0) {
                this.anims.play('run', true);
            } else {
                this.anims.play('idle', true);
            }
        } else {
            if (this.body.velocity.y < 0) {
                this.anims.play('jump');
            } else {
                this.anims.play('fall');
            }
        }

    }

    collectUpgrade(player, upgrade) {
        upgrade.disableBody(true, true);
        this.doubleJumpUnlocked = true;
        this.upgradeText.setText('Upgrade: Pulo Duplo Ativado!');
        this.upgradeText.setColor('#00ffff');
    }
}