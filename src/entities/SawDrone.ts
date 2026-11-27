import Phaser from 'phaser';

export class SawDrone extends Phaser.Physics.Arcade.Sprite {
  private startX: number;
  private startY: number;
  private moveX: number;
  private moveY: number;
  private duration: number;
  private elapsedMs = 0;
  private trackGraphics!: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    moveX = 128,
    moveY = 0,
    duration = 1800
  ) {
    super(scene, x, y, 'saw_on', 0);
    this.startX = x;
    this.startY = y;
    this.moveX = moveX;
    this.moveY = moveY;
    this.duration = Math.max(400, duration);

    // Desenha trilho de corrente / laser guia da serra
    this.trackGraphics = scene.add.graphics();
    this.trackGraphics.setDepth(11);
    this.drawTrack();

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.15);
    this.setDepth(16);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setCircle(14, 5, 5);

    this.play('saw-spin', true);
  }

  private drawTrack(): void {
    const endX = this.startX + this.moveX;
    const endY = this.startY + this.moveY;
    this.trackGraphics.lineStyle(2, 0x5c3a21, 0.85);
    this.trackGraphics.lineBetween(this.startX, this.startY, endX, endY);

    const dist = Phaser.Math.Distance.Between(this.startX, this.startY, endX, endY);
    const steps = Math.max(2, Math.floor(dist / 16));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Phaser.Math.Linear(this.startX, endX, t);
      const cy = Phaser.Math.Linear(this.startY, endY, t);
      this.trackGraphics.fillStyle(0xff1e56, i === 0 || i === steps ? 0.9 : 0.45);
      this.trackGraphics.fillCircle(cx, cy, i === 0 || i === steps ? 4 : 2);
    }
  }

  public updateSaw(delta: number): void {
    if (this.moveX === 0 && this.moveY === 0) return;

    this.elapsedMs += delta;
    const cycle = (this.elapsedMs % (this.duration * 2)) / this.duration;
    const t = cycle <= 1 ? cycle : 2 - cycle;
    const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);

    this.setPosition(
      this.startX + this.moveX * eased,
      this.startY + this.moveY * eased
    );
  }

  public destroy(fromScene?: boolean): void {
    if (this.trackGraphics) {
      this.trackGraphics.destroy();
    }
    super.destroy(fromScene);
  }
}
