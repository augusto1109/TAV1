import Phaser from 'phaser';
import { EventBus, GameEvents } from '../core/EventBus';
import { AudioManager } from '../systems/AudioManager';
import { Player } from './Player';

export class CoreNode extends Phaser.Physics.Arcade.Sprite {
  public requiredChips: number;
  public nextLevel: string | null;
  public isPurified = false;

  private coreAura!: Phaser.GameObjects.Arc;
  private promptContainer!: Phaser.GameObjects.Container;
  private statusLabel!: Phaser.GameObjects.Text;
  private alertCooldownMs = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    requiredChips: number,
    nextLevel: string | null
  ) {
    super(scene, x, y, 'core_idle', 0);
    this.requiredChips = requiredChips;
    this.nextLevel = nextLevel;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setOrigin(0.5, 1);
    this.setDepth(14);

    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(40, 48);
    body.setOffset(12, 16);
    body.updateFromGameObject();

    this.coreAura = scene.add.circle(x, y - 28, 26, 0x00f0ff, 0.16);
    this.coreAura.setStrokeStyle(2, 0x00f0ff, 0.75);
    this.coreAura.setDepth(13);

    scene.tweens.add({
      targets: this.coreAura,
      scale: 1.18,
      alpha: 0.28,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Placa flutuante de status e botão [E]
    const bg = scene.add.rectangle(0, 0, 118, 24, 0x140d08, 0.92);
    bg.setStrokeStyle(1.5, 0x39ff14, 1);
    this.statusLabel = scene.add
      .text(0, 0, '[E] PURIFICAR', {
        fontFamily: 'Courier New, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#39FF14',
      })
      .setOrigin(0.5);

    this.promptContainer = scene.add.container(x, y - 66, [bg, this.statusLabel]);
    this.promptContainer.setDepth(30);
    this.promptContainer.setVisible(false);
  }

  public updateCoreState(
    delta: number,
    player: Player,
    collectedChips: number,
    onCompleted: () => void
  ): void {
    if (this.isPurified) return;

    this.alertCooldownMs = Math.max(0, this.alertCooldownMs - delta);

    const ready = collectedChips >= this.requiredChips;
    if (ready) {
      this.coreAura.setStrokeStyle(2, 0x39ff14, 0.95);
    }

    const dist = Phaser.Math.Distance.Between(this.x, this.y - 24, player.x, player.y);
    const inRange = dist <= 52;
    this.promptContainer.setVisible(inRange);

    if (inRange) {
      const missing = Math.max(0, this.requiredChips - collectedChips);
      if (missing === 0) {
        this.statusLabel.setText('[E] PURIFICAR NÓ');
        this.statusLabel.setColor('#39FF14');
      } else {
        this.statusLabel.setText(`FALTAM ${missing} CHIP(S)`);
        this.statusLabel.setColor('#FF1E56');
      }

      if (player.isInteractJustPressed() || (ready && dist <= 32)) {
        if (ready) {
          this.purify(player, onCompleted);
        } else if (this.alertCooldownMs <= 0) {
          this.alertCooldownMs = 1200;
          AudioManager.playAlert();
          EventBus.emit(GameEvents.UI_SHOW_TOAST, {
            message: `Faltam ${missing} Chip(s) Quântico(s) para purificar o Nó de Núcleo!`,
            color: '#FF1E56',
            durationMs: 2400,
          });
        }
      }
    }
  }

  private purify(player: Player, onCompleted: () => void): void {
    this.isPurified = true;
    this.promptContainer.setVisible(false);
    player.triggerInteractAnimation();

    AudioManager.playWin();
    this.play('core-purified', true);

    // Explosão de partículas verdes de purificação
    const burst = this.scene.add.particles(this.x, this.y - 28, 'ice_particle', {
      speed: { min: 60, max: 180 },
      scale: { start: 1.3, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0x39ff14, 0x00f0ff],
      lifespan: 650,
      emitting: false,
    });
    burst.setDepth(35);
    burst.explode(28, 0, 0);

    EventBus.emit(GameEvents.UI_SHOW_TOAST, {
      message: 'Nó de Núcleo Biotecnológico Purificado!',
      color: '#39FF14',
      durationMs: 2500,
    });

    this.scene.time.delayedCall(650, () => {
      onCompleted();
    });
  }
}
