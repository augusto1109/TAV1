import Phaser from 'phaser';
import { UpgradeType } from '../config/levelsConfig';
import { EventBus, GameEvents } from '../core/EventBus';
import { SaveManager } from '../core/SaveManager';
import { AudioManager } from '../systems/AudioManager';
import { Player } from './Player';

const UPGRADE_META: Record<
  UpgradeType,
  { title: string; badge: string; description: string; colorHex: number }
> = {
  dash: {
    title: 'UPGRADE 01: DASH QUÂNTICO',
    badge: '[TECLA Q]',
    description: 'Impulso horizontal rápido sem gravidade para cruzar grandes vãos e feixes!',
    colorHex: 0x00f0ff,
  },
  double_jump: {
    title: 'UPGRADE 02: PULO DUPLO QUÂNTICO',
    badge: '[2x ESPAÇO / W]',
    description: 'Salto adicional no ar para alcançar plataformas distantes!',
    colorHex: 0x39ff14,
  },
  wall_jump: {
    title: 'UPGRADE 03: GARRA WALL-JUMP & TURBO-CORE',
    badge: '[PAREDE + PULO]',
    description: 'Deslize e pule em paredes + recarga do Dash 2x mais rápida!',
    colorHex: 0xff1e56,
  },
};

export class UpgradeModule extends Phaser.Physics.Arcade.Sprite {
  public upgradeType: UpgradeType;
  public isCollected = false;
  private outerRing!: Phaser.GameObjects.Arc;
  private innerRing!: Phaser.GameObjects.Arc;
  private bannerTag!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, x: number, y: number, upgradeType: UpgradeType) {
    super(scene, x, y, 'upgrade_orb', 0);
    this.upgradeType = upgradeType;

    const meta = UPGRADE_META[upgradeType];

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.45);
    this.setTint(meta.colorHex);
    this.setDepth(18);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(24, 24);
    body.setOffset(4, 4);

    this.outerRing = scene.add.circle(x, y, 22, meta.colorHex, 0.16);
    this.outerRing.setStrokeStyle(2, meta.colorHex, 0.9);
    this.outerRing.setDepth(17);

    this.innerRing = scene.add.circle(x, y, 14, 0xffffff, 0.25);
    this.innerRing.setDepth(17);

    this.bannerTag = scene.add
      .text(x, y - 34, `⚡ ${meta.badge}`, {
        fontFamily: 'Courier New, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#39FF14',
        backgroundColor: '#140d08',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.play('upgrade-spin', true);

    scene.tweens.add({
      targets: [this, this.outerRing, this.innerRing],
      y: y - 7,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public collect(player: Player): void {
    if (this.isCollected) return;
    this.isCollected = true;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;

    const meta = UPGRADE_META[this.upgradeType];
    AudioManager.playUpgradeUnlock();
    SaveManager.unlockUpgrade(this.upgradeType);
    player.grantUpgrade(this.upgradeType);

    const burst = this.scene.add.particles(this.x, this.y, 'ice_particle', {
      speed: { min: 70, max: 190 },
      scale: { start: 1.4, end: 0 },
      tint: [meta.colorHex, 0x39ff14, 0x00f0ff],
      lifespan: 550,
      emitting: false,
    });
    burst.setDepth(35);
    burst.explode(26, 0, 0);

    EventBus.emit(GameEvents.PLAYER_UPGRADE_UNLOCKED, {
      upgrade: this.upgradeType,
      title: meta.title,
      description: `${meta.badge} — ${meta.description}`,
    });

    EventBus.emit(GameEvents.UI_SHOW_TOAST, {
      message: `${meta.title}: ${meta.description}`,
      color: '#39FF14',
      durationMs: 4200,
    });

    this.bannerTag.destroy();
    this.scene.tweens.add({
      targets: [this, this.outerRing, this.innerRing],
      scale: 2.2,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        burst.destroy();
        this.outerRing.destroy();
        this.innerRing.destroy();
        this.destroy();
      },
    });
  }
}
