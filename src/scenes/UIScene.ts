import Phaser from 'phaser';
import { LEVELS_CONFIG } from '../config/levelsConfig';
import { PHYSICS_CONFIG } from '../config/physicsConfig';
import {
  ChipCollectedPayload,
  DashUpdatedPayload,
  EventBus,
  GameEvents,
  HealthChangedPayload,
  ToastPayload,
} from '../core/EventBus';
import { SaveManager } from '../core/SaveManager';
import { AudioManager } from '../systems/AudioManager';
import { GameScene } from './GameScene';

export class UIScene extends Phaser.Scene {
  private levelKey = 'level_01';
  private requiredChips = 3;

  private hpCells: Phaser.GameObjects.Rectangle[] = [];
  private dashBarFill!: Phaser.GameObjects.Rectangle;
  private dashStatusLabel!: Phaser.GameObjects.Text;
  private upgradesBadgeText!: Phaser.GameObjects.Text;

  private timerText!: Phaser.GameObjects.Text;
  private chipText!: Phaser.GameObjects.Text;
  private muteLabel!: Phaser.GameObjects.Text;

  private toastContainer!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.Rectangle;
  private toastText!: Phaser.GameObjects.Text;
  private toastTween?: Phaser.Tweens.Tween;

  constructor() {
    super({ key: 'UIScene' });
  }

  public init(data: { levelKey?: string; requiredChips?: number }): void {
    this.levelKey = data?.levelKey ?? 'level_01';
    this.requiredChips = data?.requiredChips ?? 3;
    this.hpCells = [];
  }

  public create(): void {
    const { width, height } = this.cameras.main;
    const meta = LEVELS_CONFIG[this.levelKey] ?? LEVELS_CONFIG.level_01;

    // 1. Canto Superior Esquerdo: 3 Células de HP + Barra de Recarga do Dash e Upgrades
    const hpPanel = this.add.rectangle(142, 34, 256, 52, 0x1a100a, 0.9);
    hpPanel.setStrokeStyle(1.5, 0x5c3a21, 1);

    this.add
      .text(24, 21, 'ARBO-01', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0, 0.5);

    for (let i = 0; i < PHYSICS_CONFIG.MAX_HP; i++) {
      const cell = this.add.rectangle(104 + i * 34, 21, 26, 14, 0x39ff14, 1);
      cell.setStrokeStyle(1.5, 0x00f0ff, 1);
      this.hpCells.push(cell);
    }

    this.upgradesBadgeText = this.add
      .text(204, 21, '', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#39FF14',
      })
      .setOrigin(0, 0.5);

    // Barra de Dash Quântico
    this.dashStatusLabel = this.add
      .text(24, 44, 'DASH:', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#b87d4b',
      })
      .setOrigin(0, 0.5);

    const dashBarBg = this.add.rectangle(136, 44, 134, 10, 0x120b07, 1);
    dashBarBg.setStrokeStyle(1, 0x5c3a21, 0.9);

    this.dashBarFill = this.add.rectangle(70, 44, 0, 6, 0x00f0ff, 1);
    this.dashBarFill.setOrigin(0, 0.5);

    // 2. Canto Superior Central: Nome do Setor e Cronômetro (MM:SS)
    const centerPanel = this.add.rectangle(width / 2, 28, 300, 38, 0x1a100a, 0.88);
    centerPanel.setStrokeStyle(1.5, 0x5c3a21, 1);

    this.add
      .text(width / 2 - 44, 28, meta.sectorName, {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e2c49f',
      })
      .setOrigin(0.5);

    this.timerText = this.add
      .text(width / 2 + 94, 28, '00:00', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    // 3. Canto Superior Direito: Contador de Chips Quânticos + Mute e Pausa
    const rightPanel = this.add.rectangle(width - 134, 28, 240, 38, 0x1a100a, 0.88);
    rightPanel.setStrokeStyle(1.5, 0x5c3a21, 1);

    const chipIcon = this.add.sprite(width - 230, 28, 'chips', 0).setScale(1.1);
    chipIcon.setTint(0x00f0ff);
    chipIcon.play('chip-spin');

    this.chipText = this.add
      .text(width - 182, 28, `0 / ${this.requiredChips}`, {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    const isMuted = SaveManager.getSettings().muted;
    const muteBtn = this.add
      .rectangle(width - 102, 28, 54, 24, 0x2b1b10, 1)
      .setStrokeStyle(1, 0x00f0ff, 0.8)
      .setInteractive({ useHandCursor: true });

    this.muteLabel = this.add
      .text(width - 102, 28, isMuted ? 'MUDO' : 'SOM', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '11px',
        fontStyle: 'bold',
        color: isMuted ? '#FF1E56' : '#39FF14',
      })
      .setOrigin(0.5);

    muteBtn.on('pointerdown', () => {
      const muted = AudioManager.toggleMute();
      this.muteLabel.setText(muted ? 'MUDO' : 'SOM');
      this.muteLabel.setColor(muted ? '#FF1E56' : '#39FF14');
    });

    const pauseBtn = this.add
      .rectangle(width - 44, 28, 48, 24, 0x2b1b10, 1)
      .setStrokeStyle(1, 0x00f0ff, 0.8)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width - 44, 28, '[P]', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    pauseBtn.on('pointerdown', () => {
      const gameScene = this.scene.get('GameScene') as GameScene;
      if (gameScene && this.scene.isActive('GameScene')) {
        gameScene.togglePause();
      }
    });

    // 4. Toast Notification Container
    this.toastBg = this.add.rectangle(0, 0, 720, 42, 0x140d08, 0.95);
    this.toastBg.setStrokeStyle(1.5, 0x00f0ff, 1);
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    this.toastContainer = this.add.container(width / 2, height - 36, [
      this.toastBg,
      this.toastText,
    ]);
    this.toastContainer.setAlpha(0);

    // 5. EventBus Listeners
    EventBus.off(GameEvents.PLAYER_HEALTH_CHANGED, this.onHealthChanged, this);
    EventBus.off(GameEvents.PLAYER_DASH_UPDATED, this.onDashUpdated, this);
    EventBus.off(GameEvents.LEVEL_CHIP_COLLECTED, this.onChipCollected, this);
    EventBus.off(GameEvents.UI_SHOW_TOAST, this.onShowToast, this);

    EventBus.on(GameEvents.PLAYER_HEALTH_CHANGED, this.onHealthChanged, this);
    EventBus.on(GameEvents.PLAYER_DASH_UPDATED, this.onDashUpdated, this);
    EventBus.on(GameEvents.LEVEL_CHIP_COLLECTED, this.onChipCollected, this);
    EventBus.on(GameEvents.UI_SHOW_TOAST, this.onShowToast, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      EventBus.off(GameEvents.PLAYER_HEALTH_CHANGED, this.onHealthChanged, this);
      EventBus.off(GameEvents.PLAYER_DASH_UPDATED, this.onDashUpdated, this);
      EventBus.off(GameEvents.LEVEL_CHIP_COLLECTED, this.onChipCollected, this);
      EventBus.off(GameEvents.UI_SHOW_TOAST, this.onShowToast, this);
    });
  }

  private onHealthChanged(payload: HealthChangedPayload): void {
    this.hpCells.forEach((cell, idx) => {
      if (idx < payload.current) {
        cell.setFillStyle(payload.current === 1 ? 0xff1e56 : 0x39ff14, 1);
        cell.setStrokeStyle(1.5, 0x00f0ff, 1);
      } else {
        cell.setFillStyle(0x2a1b12, 0.6);
        cell.setStrokeStyle(1, 0x5c3a21, 0.5);
      }
    });
  }

  private onDashUpdated(payload: DashUpdatedPayload): void {
    if (!payload.unlocked) {
      this.dashStatusLabel.setText('DASH:');
      this.dashStatusLabel.setColor('#664e3d');
      this.dashBarFill.width = 0;
    } else {
      const ready = payload.readyRatio >= 0.99;
      this.dashStatusLabel.setText(ready ? 'DASH:' : 'RECARG');
      this.dashStatusLabel.setColor(ready ? '#00F0FF' : '#b87d4b');
      this.dashBarFill.width = Math.round(130 * payload.readyRatio);
      this.dashBarFill.setFillStyle(ready ? 0x39ff14 : 0x00f0ff, 1);
    }

    const badges: string[] = [];
    if (payload.hasDoubleJump) badges.push('2xPULO');
    if (payload.hasWallJump) badges.push('WALL');
    this.upgradesBadgeText.setText(badges.join('+'));
  }

  private onChipCollected(payload: ChipCollectedPayload): void {
    this.chipText.setText(`${payload.collected} / ${payload.required}`);
    if (payload.collected >= payload.required) {
      this.chipText.setColor('#39FF14');
      this.onShowToast({
        message: 'Chips Quânticos completos! Dirija-se ao Nó de Núcleo [E].',
        color: '#39FF14',
        durationMs: 2800,
      });
    } else {
      this.chipText.setColor('#00F0FF');
    }
  }

  private onShowToast(payload: ToastPayload): void {
    const colorHex = payload.color ?? '#00F0FF';
    this.toastText.setText(payload.message);
    this.toastText.setColor(colorHex);

    if (this.toastTween) {
      this.toastTween.stop();
    }

    this.toastContainer.setAlpha(1);
    this.toastContainer.y = this.cameras.main.height - 34;

    this.toastTween = this.tweens.add({
      targets: this.toastContainer,
      alpha: 0,
      delay: payload.durationMs ?? 2400,
      duration: 350,
    });
  }

  public update(): void {
    const gameScene = this.scene.get('GameScene') as GameScene;
    if (gameScene && this.timerText) {
      const totalSec = Math.floor(gameScene.elapsedMs / 1000);
      const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const sec = String(totalSec % 60).padStart(2, '0');
      this.timerText.setText(`${min}:${sec}`);
    }
  }
}
