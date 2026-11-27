import Phaser from 'phaser';
import { EventBus, GameEvents } from '../core/EventBus';
import { AudioManager } from '../systems/AudioManager';
import { Player } from './Player';

export class InteractivePanel extends Phaser.Physics.Arcade.Sprite {
  public targetId: string;
  public oneShot: boolean;
  public isActivated = false;

  private promptContainer!: Phaser.GameObjects.Container;
  private statusLight!: Phaser.GameObjects.Arc;
  private playerInRange = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    targetId: string,
    oneShot = true
  ) {
    super(scene, x, y, 'panel_off', 0);
    this.targetId = targetId;
    this.oneShot = oneShot;

    scene.add.existing(this);
    scene.physics.add.existing(this, true); // static body

    this.setScale(1.75);
    this.setOrigin(0.5, 1);
    this.setDepth(13);

    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(40, 48);
    body.setOffset(-12, -16);
    body.updateFromGameObject();

    // Luz indicadora do painel (laranja quando inativo -> ciano quando ativado)
    this.statusLight = scene.add.circle(x, y - 24, 7, 0xff8c00, 0.45);
    this.statusLight.setStrokeStyle(1.5, 0xff8c00, 0.9);
    this.statusLight.setDepth(14);

    // Placa flutuante [E]
    const bg = scene.add.rectangle(0, 0, 32, 22, 0x1a100a, 0.92);
    bg.setStrokeStyle(1.5, 0x00f0ff, 1);
    const label = scene.add.text(0, 0, '[E]', {
      fontFamily: 'Courier New, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#00F0FF',
    }).setOrigin(0.5);

    this.promptContainer = scene.add.container(x, y - 58, [bg, label]);
    this.promptContainer.setDepth(30);
    this.promptContainer.setVisible(false);

    scene.tweens.add({
      targets: this.promptContainer,
      y: y - 63,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public checkInteraction(player: Player): void {
    const dist = Phaser.Math.Distance.Between(this.x, this.y - 20, player.x, player.y);
    this.playerInRange = dist <= 46;

    const canActivate = !this.isActivated || !this.oneShot;
    this.promptContainer.setVisible(this.playerInRange && canActivate);

    if (this.playerInRange && canActivate && player.isInteractJustPressed()) {
      this.activate(player);
    }
  }

  private activate(player: Player): void {
    this.isActivated = true;
    player.triggerInteractAnimation();
    AudioManager.playSwitch();

    this.play('panel-active', true);
    this.setTint(0x00f0ff);
    this.statusLight.setFillStyle(0x00f0ff, 0.65);
    this.statusLight.setStrokeStyle(2, 0x39ff14, 1);

    const sparks = this.scene.add.particles(this.x, this.y - 24, 'ice_particle', {
      speed: { min: 40, max: 110 },
      scale: { start: 0.9, end: 0 },
      tint: [0x00f0ff, 0x39ff14],
      lifespan: 340,
      emitting: false,
    });
    sparks.setDepth(25);
    sparks.explode(12, 0, 0);
    this.scene.time.delayedCall(400, () => sparks.destroy());

    EventBus.emit(GameEvents.LEVEL_MECHANISM_ACTIVATED, {
      targetId: this.targetId,
    });

    EventBus.emit(GameEvents.UI_SHOW_TOAST, {
      message: `Mecanismo [${this.targetId.toUpperCase()}] ativado!`,
      color: '#00F0FF',
      durationMs: 2000,
    });

    if (this.oneShot) {
      this.promptContainer.setVisible(false);
    }
  }
}
