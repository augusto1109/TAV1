import Phaser from 'phaser';
import { PHYSICS_CONFIG } from '../config/physicsConfig';
import { AudioManager } from '../systems/AudioManager';
import { Player } from './Player';

export class BreakableBox extends Phaser.Physics.Arcade.Sprite {
  public isBroken = false;

  constructor(scene: Phaser.Scene, x: number, groundY: number) {
    super(scene, x, groundY - 24, 'box_idle', 0);

    scene.add.existing(this);
    scene.physics.add.existing(this, false);

    this.setScale(2.4);
    this.setDepth(12);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setSize(20, 20);
    body.setOffset(4, 2);
  }

  public handlePlayerCollision(player: Player): void {
    if (this.isBroken) return;
    const pBody = player.body as Phaser.Physics.Arcade.Body;
    const boxBody = this.body as Phaser.Physics.Arcade.Body;

    const landedOnTop =
      (boxBody.touching.up || pBody.touching.down) &&
      pBody.bottom <= boxBody.top + 10 &&
      pBody.center.x >= boxBody.left - 8 &&
      pBody.center.x <= boxBody.right + 8;

    if (landedOnTop) {
      player.bounceFromTrampoline(PHYSICS_CONFIG.BOX_BOUNCE_VELOCITY);
      this.shatter();
    }
  }

  public shatter(): void {
    if (this.isBroken) return;
    this.isBroken = true;

    AudioManager.playBoxBreak();

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;

    const particles = this.scene.add.particles(this.x, this.y, 'dust_particle', {
      speed: { min: 65, max: 165 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.4, end: 0 },
      tint: [0x8c5a32, 0xb87d4b, 0x00f0ff],
      lifespan: 360,
      emitting: false,
    });
    particles.setDepth(24);
    particles.explode(16, 0, 0);

    this.play('box-hit', true);
    this.scene.tweens.add({
      targets: this,
      scale: 2.9,
      alpha: 0,
      duration: 180,
      onComplete: () => {
        particles.destroy();
        this.destroy();
      },
    });
  }
}
