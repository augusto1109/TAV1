import Phaser from 'phaser';
import { PHYSICS_CONFIG } from '../config/physicsConfig';
import { AudioManager } from '../systems/AudioManager';
import { Player } from './Player';

export class Trampoline extends Phaser.Physics.Arcade.Sprite {
  private bounceVelocity: number;
  private cooldownMs = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    power = Math.abs(PHYSICS_CONFIG.TRAMPOLINE_VELOCITY)
  ) {
    super(scene, x, y, 'trampoline_idle', 0);
    this.bounceVelocity = -Math.abs(power);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setScale(1.4);
    this.setOrigin(0.5, 1);
    this.setDepth(13);

    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(32, 18);
    body.setOffset(3, 18);
    body.updateFromGameObject();
  }

  public updateTrampoline(delta: number): void {
    if (this.cooldownMs > 0) {
      this.cooldownMs = Math.max(0, this.cooldownMs - delta);
    }
  }

  public launch(player: Player): void {
    if (this.cooldownMs > 0) return;
    this.cooldownMs = 180;

    AudioManager.playTrampoline();
    player.bounceFromTrampoline(this.bounceVelocity);

    this.play('trampoline-bounce', true);
    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.setTexture('trampoline_idle', 0);
    });
  }
}
