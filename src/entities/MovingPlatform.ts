import Phaser from 'phaser';
import { EventBus, GameEvents, MechanismActivatedPayload } from '../core/EventBus';

export class MovingPlatform extends Phaser.Physics.Arcade.Sprite {
  public platformId: string;
  public isActive: boolean;
  private startX: number;
  private startY: number;
  private moveX: number;
  private moveY: number;
  private duration: number;

  private prevX: number;
  private prevY: number;
  public deltaX = 0;
  public deltaY = 0;
  private elapsedMs = 0;
  private circuitGlow!: Phaser.GameObjects.Rectangle;
  private onMechanismBound: (payload: MechanismActivatedPayload) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    id: string,
    active: boolean,
    moveX: number,
    moveY: number,
    duration = 2000
  ) {
    super(scene, x, y, active ? 'platform_on' : 'platform_off', 0);
    this.platformId = id;
    this.isActive = active;
    this.startX = x;
    this.startY = y;
    this.prevX = x;
    this.prevY = y;
    this.moveX = moveX;
    this.moveY = moveY;
    this.duration = Math.max(400, duration);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 32x8 escalado 3x horizontal e 2x vertical -> 96x16 px (3 tiles de largura!)
    this.setScale(3, 2);
    this.setDepth(12);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.setFriction(1, 0);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
    body.checkCollision.up = true;

    this.circuitGlow = scene.add.rectangle(x, y, 96, 16);
    this.circuitGlow.setStrokeStyle(1.5, active ? 0x00f0ff : 0x5c3a21, active ? 0.85 : 0.45);
    this.circuitGlow.setDepth(13);

    if (this.isActive) {
      this.play('platform-active', true);
    }

    this.onMechanismBound = (payload: MechanismActivatedPayload) => {
      if (payload.targetId === this.platformId && !this.isActive) {
        this.activate();
      }
    };
    EventBus.on(GameEvents.LEVEL_MECHANISM_ACTIVATED, this.onMechanismBound);
  }

  public activate(): void {
    this.isActive = true;
    this.play('platform-active', true);
    this.circuitGlow.setStrokeStyle(2, 0x00f0ff, 0.95);
  }

  public updatePlatform(delta: number): void {
    this.prevX = this.x;
    this.prevY = this.y;

    if (this.isActive && (this.moveX !== 0 || this.moveY !== 0)) {
      this.elapsedMs += delta;
      // Movimento senoidal suave ida e volta
      const cycle = (this.elapsedMs % (this.duration * 2)) / this.duration;
      const t = cycle <= 1 ? cycle : 2 - cycle;
      const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);

      const nextX = this.startX + this.moveX * eased;
      const nextY = this.startY + this.moveY * eased;

      this.setPosition(nextX, nextY);
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.updateFromGameObject();
    }

    this.deltaX = this.x - this.prevX;
    this.deltaY = this.y - this.prevY;
    this.circuitGlow.setPosition(this.x, this.y);
  }

  public destroy(fromScene?: boolean): void {
    EventBus.off(GameEvents.LEVEL_MECHANISM_ACTIVATED, this.onMechanismBound);
    if (this.circuitGlow) {
      this.circuitGlow.destroy();
    }
    super.destroy(fromScene);
  }
}
