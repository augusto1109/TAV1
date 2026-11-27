import Phaser from 'phaser';
import { EventBus, GameEvents, MechanismActivatedPayload } from '../core/EventBus';

export type LaserPhase = 'INACTIVE' | 'WARNING' | 'ACTIVE' | 'DISABLED';

export class LaserHazard extends Phaser.GameObjects.Container {
  public laserId: string;
  public orientation: 'vertical' | 'horizontal';
  public activeTime: number;
  public inactiveTime: number;
  public alwaysOn: boolean;
  public phase: LaserPhase = 'ACTIVE';

  public hazardZone!: Phaser.GameObjects.Zone;
  private beamOuter!: Phaser.GameObjects.Rectangle;
  private beamCore!: Phaser.GameObjects.Rectangle;
  private emitterCapA!: Phaser.GameObjects.Rectangle;
  private emitterCapB!: Phaser.GameObjects.Rectangle;

  private timerMs = 0;
  private readonly warningDurationMs = 400;
  private onMechanismBound: (payload: MechanismActivatedPayload) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    id: string,
    orientation: 'vertical' | 'horizontal',
    activeTime = 2000,
    inactiveTime = 2000,
    alwaysOn = false
  ) {
    super(scene, x + width / 2, y + height / 2);
    this.laserId = id;
    this.orientation = orientation;
    this.activeTime = activeTime;
    this.inactiveTime = inactiveTime;
    this.alwaysOn = alwaysOn;

    scene.add.existing(this);
    this.setDepth(16);

    const isVert = orientation === 'vertical';
    const beamW = isVert ? 10 : width;
    const beamH = isVert ? height : 10;

    // Feixe externo e núcleo neon (#FF1E56)
    this.beamOuter = scene.add.rectangle(0, 0, beamW, beamH, 0xff1e56, 0.38);
    this.beamCore = scene.add.rectangle(0, 0, isVert ? 4 : beamW, isVert ? beamH : 4, 0xffffff, 0.92);

    // Emissores nas extremidades
    const capW = isVert ? 18 : 8;
    const capH = isVert ? 8 : 18;
    const offsetX = isVert ? 0 : width / 2 - 4;
    const offsetY = isVert ? height / 2 - 4 : 0;

    this.emitterCapA = scene.add.rectangle(-offsetX, -offsetY, capW, capH, 0x3b2618, 1);
    this.emitterCapA.setStrokeStyle(1.5, 0xff1e56, 1);
    this.emitterCapB = scene.add.rectangle(offsetX, offsetY, capW, capH, 0x3b2618, 1);
    this.emitterCapB.setStrokeStyle(1.5, 0xff1e56, 1);

    this.add([this.beamOuter, this.beamCore, this.emitterCapA, this.emitterCapB]);

    // Zona de colisão física
    this.hazardZone = scene.add.zone(
      x + width / 2,
      y + height / 2,
      isVert ? 8 : width - 8,
      isVert ? height - 8 : 8
    );
    scene.physics.add.existing(this.hazardZone, true);

    this.phase = 'ACTIVE';
    this.timerMs = 0;

    this.onMechanismBound = (payload: MechanismActivatedPayload) => {
      if (this.laserId && payload.targetId === this.laserId) {
        this.disablePermanently();
      }
    };
    EventBus.on(GameEvents.LEVEL_MECHANISM_ACTIVATED, this.onMechanismBound);
  }

  public isLethal(): boolean {
    return this.phase === 'ACTIVE';
  }

  public disablePermanently(): void {
    this.phase = 'DISABLED';
    this.beamOuter.setVisible(false);
    this.beamCore.setVisible(false);
    this.emitterCapA.setStrokeStyle(1.5, 0x39ff14, 0.7);
    this.emitterCapB.setStrokeStyle(1.5, 0x39ff14, 0.7);

    const body = this.hazardZone.body as Phaser.Physics.Arcade.StaticBody;
    if (body) {
      body.enable = false;
    }
  }

  public updateLaser(time: number, delta: number): void {
    if (this.phase === 'DISABLED') return;

    if (this.alwaysOn) {
      this.phase = 'ACTIVE';
      this.beamOuter.setVisible(true);
      this.beamCore.setVisible(true);
      this.beamOuter.setAlpha(0.35 + 0.1 * Math.sin(time * 0.02));
      return;
    }

    this.timerMs += delta;

    if (this.phase === 'ACTIVE') {
      this.beamOuter.setVisible(true);
      this.beamCore.setVisible(true);
      this.beamOuter.setScale(1, 1);
      this.beamOuter.setAlpha(0.38 + 0.12 * Math.sin(time * 0.025));

      if (this.timerMs >= this.activeTime) {
        this.phase = 'INACTIVE';
        this.timerMs = 0;
      }
    } else if (this.phase === 'INACTIVE') {
      this.beamOuter.setVisible(false);
      this.beamCore.setVisible(false);

      const pureInactive = Math.max(200, this.inactiveTime - this.warningDurationMs);
      if (this.timerMs >= pureInactive) {
        this.phase = 'WARNING';
        this.timerMs = 0;
      }
    } else if (this.phase === 'WARNING') {
      // Pré-aviso de 400 ms piscando fino antes de ativar o feixe letal
      this.beamCore.setVisible(false);
      this.beamOuter.setVisible(true);
      const isVert = this.orientation === 'vertical';
      this.beamOuter.setScale(isVert ? 0.25 : 1, isVert ? 1 : 0.25);
      this.beamOuter.setAlpha(Math.sin(time * 0.06) > 0 ? 0.75 : 0.15);

      if (this.timerMs >= this.warningDurationMs) {
        this.phase = 'ACTIVE';
        this.timerMs = 0;
        this.beamOuter.setScale(1, 1);
      }
    }
  }

  public destroy(fromScene?: boolean): void {
    EventBus.off(GameEvents.LEVEL_MECHANISM_ACTIVATED, this.onMechanismBound);
    if (this.hazardZone) {
      this.hazardZone.destroy();
    }
    super.destroy(fromScene);
  }
}
