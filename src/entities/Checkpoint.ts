import Phaser from 'phaser';
import { EventBus, GameEvents } from '../core/EventBus';
import { AudioManager } from '../systems/AudioManager';
import { Player } from './Player';

export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  public checkpointId: string;
  public isActivated = false;
  private beaconLight!: Phaser.GameObjects.Arc;

  constructor(scene: Phaser.Scene, x: number, y: number, id: string) {
    super(scene, x, y, 'checkpoint_off', 0);
    this.checkpointId = id;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setOrigin(0.5, 1);
    this.setDepth(13);

    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(28, 48);
    body.setOffset(18, 16);
    body.updateFromGameObject();

    this.beaconLight = scene.add.circle(x, y - 42, 10, 0x5c3a21, 0.2);
    this.beaconLight.setStrokeStyle(1.5, 0x5c3a21, 0.5);
    this.beaconLight.setDepth(12);
  }

  public activate(player: Player): void {
    if (this.isActivated) return;
    this.isActivated = true;

    AudioManager.playCheckpoint();
    player.setCheckpoint(this.x, this.y - 24);

    this.setTint(0x39ff14);
    this.beaconLight.setFillStyle(0x39ff14, 0.35);
    this.beaconLight.setStrokeStyle(2, 0x39ff14, 0.95);

    this.play('checkpoint-activate', true);
    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.play('checkpoint-idle', true);
    });

    const particles = this.scene.add.particles(this.x, this.y - 32, 'ice_particle', {
      speed: { min: 35, max: 95 },
      angle: { min: 220, max: 320 },
      scale: { start: 0.9, end: 0 },
      tint: [0x39ff14, 0x00f0ff],
      lifespan: 420,
      emitting: false,
    });
    particles.setDepth(24);
    particles.explode(14, 0, 0);
    this.scene.time.delayedCall(500, () => particles.destroy());

    EventBus.emit(GameEvents.LEVEL_CHECKPOINT_REACHED, {
      id: this.checkpointId,
      x: this.x,
      y: this.y - 24,
    });

    EventBus.emit(GameEvents.UI_SHOW_TOAST, {
      message: 'Totem de Fibra Sincronizado! (+1 Integridade)',
      color: '#39FF14',
      durationMs: 2200,
    });
  }
}
