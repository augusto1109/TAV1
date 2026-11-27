import Phaser from 'phaser';

export type FallingPlatformState = 'IDLE' | 'SHAKING' | 'FALLING' | 'RESPAWNING';

export class FallingPlatform extends Phaser.Physics.Arcade.Sprite {
  private homeX: number;
  private homeY: number;
  public stateFlag: FallingPlatformState = 'IDLE';
  private timerMs = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'falling_platform_on', 0);
    this.homeX = x;
    this.homeY = y;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(2, 2); // 32x10 -> 64x20 px
    this.setDepth(12);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
    body.checkCollision.up = true;

    this.play('falling-platform-hover', true);
  }

  public triggerStep(): void {
    if (this.stateFlag !== 'IDLE') return;
    this.stateFlag = 'SHAKING';
    this.timerMs = 520;
    this.setTint(0xff8c00);
  }

  public updateFallingPlatform(delta: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.stateFlag === 'SHAKING') {
      this.timerMs -= delta;
      this.x = this.homeX + (Math.random() - 0.5) * 4;

      if (this.timerMs <= 0) {
        this.x = this.homeX;
        this.stateFlag = 'FALLING';
        this.timerMs = 900;
        this.stop();
        this.setTexture('falling_platform_off', 0);
        this.setTint(0xff1e56);
        body.checkCollision.up = false;
        body.setVelocityY(320);
      }
    } else if (this.stateFlag === 'FALLING') {
      this.timerMs -= delta;
      this.setAlpha(Math.max(0, this.timerMs / 900));

      if (this.timerMs <= 0) {
        this.stateFlag = 'RESPAWNING';
        this.timerMs = 2000;
        body.setVelocityY(0);
        this.setVisible(false);
      }
    } else if (this.stateFlag === 'RESPAWNING') {
      this.timerMs -= delta;
      if (this.timerMs <= 0) {
        this.stateFlag = 'IDLE';
        this.setPosition(this.homeX, this.homeY);
        body.reset(this.homeX, this.homeY);
        body.checkCollision.up = true;
        this.clearTint();
        this.setAlpha(1);
        this.setVisible(true);
        this.play('falling-platform-hover', true);
      }
    }
  }
}
