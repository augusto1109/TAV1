import Phaser from 'phaser';
import { SaveManager } from '../core/SaveManager';
import { AudioManager } from '../systems/AudioManager';

export class PauseScene extends Phaser.Scene {
  private levelKey = 'level_01';

  constructor() {
    super({ key: 'PauseScene' });
  }

  public init(data: { levelKey?: string }): void {
    this.levelKey = data?.levelKey ?? 'level_01';
  }

  public create(): void {
    const { width, height } = this.cameras.main;

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x0d0805, 0.78);
    overlay.setInteractive();

    const modal = this.add.rectangle(width / 2, height / 2, 420, 310, 0x24170e, 0.96);
    modal.setStrokeStyle(2, 0x00f0ff, 0.9);

    this.add
      .text(width / 2, height / 2 - 112, 'SISTEMA EM PAUSA', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    this.createButton(width / 2, height / 2 - 48, 'CONTINUAR (Esc / P)', 0x2d5a27, '#39FF14', () =>
      this.resumeGame()
    );

    this.createButton(width / 2, height / 2 + 4, 'REINICIAR SETOR (R)', 0x3b2618, '#00F0FF', () => {
      AudioManager.playSwitch();
      this.scene.stop('PauseScene');
      this.scene.stop('UIScene');
      this.scene.start('GameScene', { levelKey: this.levelKey });
    });

    const isMuted = SaveManager.getSettings().muted;
    const muteBtnText = this.createButton(
      width / 2,
      height / 2 + 56,
      isMuted ? 'ÁUDIO: MUDO (Ativar)' : 'ÁUDIO: ATIVO (Silenciar)',
      0x3b2618,
      '#e2c49f',
      () => {
        const nextMuted = AudioManager.toggleMute();
        muteBtnText.setText(nextMuted ? 'ÁUDIO: MUDO (Ativar)' : 'ÁUDIO: ATIVO (Silenciar)');
      }
    );

    this.createButton(width / 2, height / 2 + 108, 'VOLTAR AO MENU', 0x4a1c24, '#FF1E56', () => {
      AudioManager.playSwitch();
      this.scene.stop('PauseScene');
      this.scene.stop('UIScene');
      this.scene.stop('GameScene');
      this.scene.start('MenuScene');
    });

    this.input.keyboard?.once('keydown-ESC', () => this.resumeGame());
    this.input.keyboard?.once('keydown-P', () => this.resumeGame());
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    fillHex: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Text {
    const bg = this.add.rectangle(x, y, 310, 38, fillHex, 1);
    bg.setStrokeStyle(1.5, 0x00f0ff, 0.85);
    bg.setInteractive({ useHandCursor: true });

    const txt = this.add
      .text(x, y, label, {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '14px',
        fontStyle: 'bold',
        color: textColor,
      })
      .setOrigin(0.5);

    bg.on('pointerover', () => bg.setStrokeStyle(2, 0x39ff14, 1));
    bg.on('pointerout', () => bg.setStrokeStyle(1.5, 0x00f0ff, 0.85));
    bg.on('pointerdown', onClick);
    return txt;
  }

  private resumeGame(): void {
    AudioManager.playSwitch();
    this.scene.resume('GameScene');
    this.scene.stop('PauseScene');
  }
}
