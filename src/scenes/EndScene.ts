import Phaser from 'phaser';
import { LEVELS_CONFIG, RankGrade } from '../config/levelsConfig';
import { AudioManager } from '../systems/AudioManager';

interface EndSceneData {
  levelKey: string;
  timeMs: number;
  deaths: number;
  collectedChips: number;
  requiredChips: number;
  isNewRecord: boolean;
  rank: RankGrade;
}

const RANK_COLORS: Record<RankGrade, string> = {
  S: '#39FF14',
  A: '#00F0FF',
  B: '#FFB800',
  C: '#B87D4B',
};

export class EndScene extends Phaser.Scene {
  private endData!: EndSceneData;

  constructor() {
    super({ key: 'EndScene' });
  }

  public init(data: EndSceneData): void {
    this.endData = {
      levelKey: data?.levelKey ?? 'level_01',
      timeMs: data?.timeMs ?? 0,
      deaths: data?.deaths ?? 0,
      collectedChips: data?.collectedChips ?? 3,
      requiredChips: data?.requiredChips ?? 3,
      isNewRecord: Boolean(data?.isNewRecord),
      rank: data?.rank ?? 'A',
    };
  }

  public create(): void {
    const { width, height } = this.cameras.main;
    this.cameras.main.fadeIn(300, 20, 13, 8);

    const meta = LEVELS_CONFIG[this.endData.levelKey] ?? LEVELS_CONFIG.level_01;
    const isFinalSector = meta.nextLevel === null;
    const rankColor = RANK_COLORS[this.endData.rank];

    this.add.tileSprite(0, 0, width, height, 'bg_green').setOrigin(0, 0).setTint(0x1b3319);

    const panel = this.add.rectangle(width / 2, height / 2, 620, 420, 0x1c110a, 0.95);
    panel.setStrokeStyle(2.5, 0x39ff14, 0.95);

    this.add
      .text(
        width / 2,
        height / 2 - 164,
        isFinalSector ? 'FLORESTA SINTETIZADA PURIFICADA!' : 'NÓ DE NÚCLEO PURIFICADO!',
        {
          fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#39FF14',
        }
      )
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 - 132, meta.title, {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '15px',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    // Medalha de Ranking S / A / B / C
    const medalBox = this.add.rectangle(width / 2 + 195, height / 2 - 36, 108, 108, 0x120b07, 1);
    medalBox.setStrokeStyle(
      2.5,
      Phaser.Display.Color.HexStringToColor(rankColor).color,
      1
    );

    this.add
      .text(width / 2 + 195, height / 2 - 74, 'RANK', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#b87d4b',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2 + 195, height / 2 - 26, this.endData.rank, {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '54px',
        fontStyle: 'bold',
        color: rankColor,
      })
      .setOrigin(0.5);

    // Estatísticas da fase
    const timeFormatted = this.formatTimeWithMs(this.endData.timeMs);
    const goldParFormatted = this.formatTimeWithMs(meta.parTimeGoldMs);
    const statsLines = [
      `TEMPO DE PURIFICAÇÃO : ${timeFormatted}${this.endData.isNewRecord ? ' [RECORDE!]' : ''}`,
      `META PARA RANK S     : ${goldParFormatted} (0 mortes)`,
      `CHIPS QUÂNTICOS      : ${this.endData.collectedChips} / ${this.endData.requiredChips}`,
      `FALHAS DE INTEGRIDADE: ${this.endData.deaths} morte(s)`,
    ];

    statsLines.forEach((line, idx) => {
      this.add
        .text(width / 2 - 265, height / 2 - 78 + idx * 28, line, {
          fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
          fontSize: '13px',
          fontStyle: 'bold',
          color: idx === 0 && this.endData.isNewRecord ? '#39FF14' : '#e2c49f',
        })
        .setOrigin(0, 0.5);
    });

    // Botões de ação
    if (meta.nextLevel) {
      this.createActionButton(
        width / 2,
        height / 2 + 80,
        'AVANÇAR PARA O PRÓXIMO SETOR [ENTER]',
        0x2d5a27,
        '#39FF14',
        () => {
          AudioManager.playSwitch();
          this.scene.start('GameScene', { levelKey: meta.nextLevel });
        }
      );

      this.input.keyboard?.once('keydown-ENTER', () => {
        AudioManager.playSwitch();
        this.scene.start('GameScene', { levelKey: meta.nextLevel });
      });
    } else {
      this.add
        .text(
          width / 2,
          height / 2 + 72,
          'PARABÉNS! Todos os 9 Setores de TecWood foram restaurados!',
          {
            fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#00F0FF',
          }
        )
        .setOrigin(0.5);
    }

    this.createActionButton(
      width / 2 - 140,
      height / 2 + 142,
      'JOGAR NOVAMENTE [R]',
      0x3b2618,
      '#00F0FF',
      () => {
        AudioManager.playSwitch();
        this.scene.start('GameScene', { levelKey: this.endData.levelKey });
      }
    );

    this.createActionButton(
      width / 2 + 140,
      height / 2 + 142,
      'MENU PRINCIPAL [ESC]',
      0x3b2618,
      '#e2c49f',
      () => {
        AudioManager.playSwitch();
        this.scene.start('MenuScene');
      }
    );

    this.input.keyboard?.once('keydown-R', () => {
      AudioManager.playSwitch();
      this.scene.start('GameScene', { levelKey: this.endData.levelKey });
    });

    this.input.keyboard?.once('keydown-ESC', () => {
      AudioManager.playSwitch();
      this.scene.start('MenuScene');
    });
  }

  private createActionButton(
    x: number,
    y: number,
    label: string,
    bgHex: number,
    textColor: string,
    onClick: () => void
  ): void {
    const isWide = label.length > 24;
    const btn = this.add.rectangle(x, y, isWide ? 430 : 250, 40, bgHex, 1);
    btn.setStrokeStyle(1.5, 0x00f0ff, 0.9);
    btn.setInteractive({ useHandCursor: true });

    this.add
      .text(x, y, label, {
        fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
        fontSize: '13px',
        fontStyle: 'bold',
        color: textColor,
      })
      .setOrigin(0.5);

    btn.on('pointerover', () => btn.setStrokeStyle(2, 0x39ff14, 1));
    btn.on('pointerout', () => btn.setStrokeStyle(1.5, 0x00f0ff, 0.9));
    btn.on('pointerdown', onClick);
  }

  private formatTimeWithMs(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    const tenths = Math.floor((ms % 1000) / 100);
    return `${min}:${sec}.${tenths}s`;
  }
}
