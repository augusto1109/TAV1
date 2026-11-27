import Phaser from 'phaser';

export default class PlayScene extends Phaser.Scene {
    constructor() {
        super('PlayScene');
    }

    preload() {
        this.load.image('sky', 'assets/backgrounds/background-1/1.png');
        this.load.spritesheet('coin', 'assets/objects/coin_gold.png', { frameWidth: 16, frameHeight: 16 });

        this.load.image('ground_tiles', 'assets/tiles/ground.png');
        this.load.image('escada_1', 'assets/objects/ladder.png');
        this.load.image('placa_1', 'assets/objects/sign.png');
        this.load.image('placa_seta', 'assets/objects/sign_arrow.png');
        this.load.tilemapTiledJSON('mapa_fase1', 'assets/maps/fase1.tmj');

        this.load.spritesheet('player_idle', 'assets/characters/player/Virtual Guy/Idle.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_run', 'assets/characters/player/Virtual Guy/Run.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_jump', 'assets/characters/player/Virtual Guy/Jump.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_fall', 'assets/characters/player/Virtual Guy/Fall.png', { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('player_doublejump', 'assets/characters/player/Virtual Guy/DoubleJump.png', { frameWidth: 32, frameHeight: 32 });
    }

    create() {
        this.doubleJumpUnlocked = false;
        this.canDoubleJump = false;
        this.isDoubleJumping = false;

        this.cameras.main.setBackgroundColor('#1a1a1a');

        const map = this.make.tilemap({ key: 'mapa_fase1' });
        const scale = 2;
        const mapPixelWidth = map.widthInPixels * scale;
        const mapPixelHeight = map.heightInPixels * scale;

        const screenWidth = this.cameras.main.width;
        const screenHeight = this.cameras.main.height;

        const isMapSmallerX = mapPixelWidth < screenWidth;
        const isMapSmallerY = mapPixelHeight < screenHeight;

        const offsetX = isMapSmallerX ? (screenWidth - mapPixelWidth) / 2 : 0;
        const offsetY = isMapSmallerY ? (screenHeight - mapPixelHeight) / 2 : 0;

        const sky = this.add.image(offsetX + (mapPixelWidth / 2), offsetY + (mapPixelHeight / 2), 'sky');
        sky.setDisplaySize(mapPixelWidth, mapPixelHeight);

        const tileset = map.addTilesetImage('Terreno', 'ground_tiles');
        const objset = map.addTilesetImage('escada', 'escada_1');
        const objset2 = map.addTilesetImage('placa-1', 'placa_1');
        const objset3 = map.addTilesetImage('placa-seta', 'placa_seta');
        this.camadaBlocos = map.createLayer('Camada de Blocos 1', [tileset, objset2, objset3], 0, 0);
        this.camadaEscada = map.createLayer('Camada de Escadas', objset, 0, 0);

        this.camadaBlocos.setScale(scale);
        this.camadaEscada.setScale(scale);

        this.camadaBlocos.setPosition(offsetX, offsetY);
        this.camadaEscada.setPosition(offsetX, offsetY);

        this.camadaBlocos.setCollisionByProperty({ solido: true });
        this.camadaBlocos.setCollisionByProperty({ flutuante: true });

        this.camadaBlocos.forEachTile(tile => {
            if (tile.properties && tile.properties.flutuante) {
                tile.collideDown = false;
                tile.collideLeft = false;
                tile.collideRight = false;
            }
        });

        this.physics.world.setBounds(offsetX, offsetY, mapPixelWidth, mapPixelHeight);

        this.player = this.physics.add.sprite(220, 370, 'player_idle');
        this.player.setBounce(0.0);
        this.player.setCollideWorldBounds(true);
        this.player.setScale(1.5);
        this.player.setSize(14, 26);
        this.player.setOffset(9, 6);

        if (!this.anims.exists('idle')) {
            this.anims.create({ key: 'idle', frames: this.anims.generateFrameNumbers('player_idle', { start: 0, end: 10 }), frameRate: 20, repeat: -1 });
            this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('player_run', { start: 0, end: 11 }), frameRate: 20, repeat: -1 });
            this.anims.create({ key: 'jump', frames: [{ key: 'player_jump', frame: 0 }], frameRate: 20 });
            this.anims.create({ key: 'fall', frames: [{ key: 'player_fall', frame: 0 }], frameRate: 20 });
            this.anims.create({ key: 'doublejump', frames: this.anims.generateFrameNumbers('player_doublejump', { start: 0, end: 5 }), frameRate: 20, repeat: 0 });
            this.anims.create({ key: 'spin', frames: this.anims.generateFrameNumbers('coin', { start: 0, end: 7 }), frameRate: 10, repeat: -1 });
        }

        this.physics.add.collider(this.player, this.camadaBlocos);

        if (this.physics.config.debug) {
            const debugGraphics = this.add.graphics().setAlpha(0.75);
            this.camadaBlocos.renderDebug(debugGraphics, {
                tileColor: null,
                collidingTileColor: new Phaser.Display.Color(243, 134, 48, 255),
                faceColor: new Phaser.Display.Color(40, 39, 37, 255)
            });
        }

        // this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

        this.cursors = this.input.keyboard.createCursorKeys();

        // Placas

        this.teclaInteracao = this.input.keyboard.addKey('E');

        this.caixaMensagem = this.add.text(0, 0, '', {
            fontSize: '18px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 },
            align: 'center',
        }).setOrigin(0.5, 1).setDepth(100).setVisible(false);

        this.placasGroup = this.physics.add.staticGroup();

        const objetosPlacas = map.getObjectLayer('Camada de Placas');
        if (objetosPlacas) {
            objetosPlacas.objects.forEach(obj => {
                const x = (obj.x * scale) + offsetX;
                const y = (obj.y * scale) + offsetY;

                const placaBox = this.add.zone(x, y, 80, 80);
                this.physics.add.existing(placaBox, true);

                const propMensagem = obj.properties.find(p => p.name === 'mensagem');
                placaBox.mensagem = propMensagem ? propMensagem.value : "...";

                this.placasGroup.add(placaBox);
            });
        }

        // Item Upgrade

        this.upgradeItem = this.physics.add.sprite(350, 190, 'coin');
        this.upgradeItem.setScale(2);
        this.upgradeItem.setTint(0x00ffff);
        this.upgradeItem.anims.play('spin');

        this.physics.add.collider(this.upgradeItem, this.camadaBlocos);
        this.physics.add.overlap(this.player, this.upgradeItem, this.collectUpgrade, null, this);

        this.upgradeText = this.add.text(16, 16, 'Encontre a Peca Tecnologica!', { fontSize: '20px', fill: '#fff', stroke: '#000', strokeThickness: 3 });
        this.upgradeText.setScrollFactor(0);

        // TESTE DE UI
        this.scene.launch('UIScene');
    }

    update() {
        // teste dano
        if (Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('D'))) {
            this.vidaAtual = (this.vidaAtual || 3) - 1;
            this.events.emit('tomou_dano', this.vidaAtual);
        }

        // Placas
        this.pertoDaPlaca = false;

        this.physics.overlap(this.player, this.placasGroup, (player, placa) => {
            this.pertoDaPlaca = true;

            if (Phaser.Input.Keyboard.JustDown(this.teclaInteracao)) {
                this.caixaMensagem.setText(placa.mensagem);
                this.caixaMensagem.setPosition(placa.x, placa.y - 30);
                this.caixaMensagem.setVisible(true);

                if (this.timerMensagem) {
                    this.timerMensagem.remove();
                }

                this.timerMensagem = this.time.delayedCall(3000, () => {
                    this.caixaMensagem.setVisible(false);
                }, [], this);
            }
        });

        // Escadas
        const tileEscada = this.camadaEscada.getTileAtWorldXY(this.player.x, this.player.y);

        if (tileEscada && tileEscada.properties && tileEscada.properties.escada) {
            if (this.cursors.up.isDown || this.cursors.down.isDown) {
                this.isClimbing = true;
            }
        } else {
            this.isClimbing = false;
        }

        if (this.isClimbing) {
            this.player.body.setAllowGravity(false);

            if (this.cursors.up.isDown) {
                this.player.setVelocityY(-150);
            } else if (this.cursors.down.isDown) {
                this.player.setVelocityY(150);
            } else {
                this.player.setVelocityY(0);
            }
        } else {
            this.player.body.setAllowGravity(true);
        }

        // Pulo
        const isGrounded = this.player.body.blocked.down;

        if (isGrounded) {
            this.isDoubleJumping = false;
        }

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-160);
            this.player.setFlipX(true);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(160);
            this.player.setFlipX(false);
        } else {
            this.player.setVelocityX(0);
        }

        const justPressedJump = Phaser.Input.Keyboard.JustDown(this.cursors.up);

        if (justPressedJump && !this.isClimbing) {
            if (isGrounded) {
                this.player.setVelocityY(-500);
                this.canDoubleJump = true;
                this.isDoubleJumping = false;
            } else if (this.doubleJumpUnlocked && this.canDoubleJump) {
                this.player.setVelocityY(-400);
                this.canDoubleJump = false;
                this.isDoubleJumping = true;
                this.player.anims.play('doublejump', true);

                this.player.setTint(0x00ffff);
                this.time.delayedCall(150, () => this.player.clearTint(), [], this);
            }
        }

        if (!this.isDoubleJumping || !this.player.anims.isPlaying) {
            if (!isGrounded) {
                if (this.player.body.velocity.y < 0) {
                    this.player.anims.play('jump', true);
                } else {
                    this.player.anims.play('fall', true);
                }
            } else {
                if (this.player.body.velocity.x !== 0) {
                    this.player.anims.play('run', true);
                } else {
                    this.player.anims.play('idle', true);
                }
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