import Phaser from 'phaser';
import { AudioManager } from '../systems/AudioManager';

export class Collectible extends Phaser.Physics.Arcade.Sprite {
  public chipValue: number;
  public isCollected = false;
  private glowRing!: Phaser.GameObjects.Arc;
  private floatTween!: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number, value = 1) {
    super(scene, x, y, 'chips', 0);
    this.chipValue = value;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.25);
    this.setDepth(15);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(18, 18);
    body.setOffset(7, 7);

    // Anel luminoso ciano neon
    this.glowRing = scene.add.circle(x, y, 13, 0x00f0ff, 0.18);
    this.glowRing.setStrokeStyle(1.5, 0x00f0ff, 0.75);
    this.glowRing.setDepth(14);

    this.play('chip-spin', true);

    // Flutuação senoidal suave
    this.floatTween = scene.tweens.add({
      targets: [this, this.glowRing],
      y: y - 6,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public collect(): number {
    if (this.isCollected) return 0;
    this.isCollected = true;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;

    if (this.floatTween) {
      this.floatTween.stop();
    }

    AudioManager.playChip();

    // Partículas ciano ao coletar
    const particles = this.scene.add.particles(this.x, this.y, 'ice_particle', {
      speed: { min: 45, max: 130 },
      scale: { start: 1.0, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0x00f0ff, 0x39ff14],
      lifespan: 360,
      emitting: false,
    });
    particles.setDepth(25);
    particles.explode(14, 0, 0);

    this.play('chip-collected', true);
    this.scene.tweens.add({
      targets: [this, this.glowRing],
      scale: 1.8,
      alpha: 0,
      duration: 240,
      onComplete: () => {
        particles.destroy();
        this.glowRing.destroy();
        this.destroy();
      },
    });

    return this.chipValue;
  }
}
