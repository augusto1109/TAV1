import Phaser from 'phaser';
import {
  LEVEL_ORDER,
  LEVELS_CONFIG,
  RankGrade,
  SKINS_CONFIG,
} from '../config/levelsConfig';
import { SaveManager } from '../core/SaveManager';
import { AudioManager } from '../systems/AudioManager';

type MenuView = 'HOME' | 'LEVELS' | 'HELP' | 'SKINS' | 'SETTINGS';
type HelpTab = 'CONTROLS' | 'UPGRADES' | 'TIPS';

const RANK_COLORS: Record<RankGrade, string> = {
  S: '#39FF14',
  A: '#00F0FF',
  B: '#FFB800',
  C: '#B87D4B',
};

const FONT_MAIN = "'Trebuchet MS', 'Segoe UI', 'Verdana', sans-serif";

export class MenuScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private viewContainer!: Phaser.GameObjects.Container;
  private currentView: MenuView = 'HOME';
  private selectedAct: 1 | 2 | 3 = 1;
  private selectedHelpTab: HelpTab = 'CONTROLS';

  constructor() {
    super({ key: 'MenuScene' });
  }

  public init(data?: { view?: MenuView; act?: 1 | 2 | 3 }): void {
    this.currentView = data?.view ?? 'HOME';
    this.selectedAct = data?.act ?? 1;
  }

  public create(): void {
    const { width, height } = this.cameras.main;
    this.cameras.main.fadeIn(240, 20, 13, 8);
    AudioManager.startBgm('menu');

    // Fundo com textura de madeira escura + linhas de circuito + vagalumes
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'bg_brown').setOrigin(0, 0);
    this.bgTile.setTint(0x22140c);

    const circuitGraphics = this.add.graphics();
    circuitGraphics.lineStyle(1, 0x00f0ff, 0.11);
    for (let x = 48; x < width; x += 96) {
      circuitGraphics.lineBetween(x, 0, x, height);
    }
    for (let y = 48; y < height; y += 96) {
      circuitGraphics.lineBetween(0, y, width, y);
    }

    // Vagalumes Quânticos no fundo do Menu
    this.add.particles(0, 0, 'ice_particle', {
      x: { min: 40, max: width - 40 },
      y: { min: 40, max: height - 40 },
      speedX: { min: -15, max: 15 },
      speedY: { min: -18, max: -4 },
      scale: { start: 0.5, end: 1.0 },
      alpha: { start: 0.15, end: 0.65 },
      tint: [0x00f0ff, 0x39ff14],
      lifespan: 3600,
      frequency: 180,
      blendMode: Phaser.BlendModes.ADD,
    });

    this.viewContainer = this.add.container(0, 0);
    this.renderCurrentView();
  }

  private switchView(view: MenuView): void {
    AudioManager.playSwitch();
    this.currentView = view;
    this.renderCurrentView();
  }

  private renderCurrentView(): void {
    this.viewContainer.removeAll(true);

    switch (this.currentView) {
      case 'HOME':
        this.buildHomeView();
        break;
      case 'LEVELS':
        this.buildLevelsView();
        break;
      case 'HELP':
        this.buildHelpView();
        break;
      case 'SKINS':
        this.buildSkinsView();
        break;
      case 'SETTINGS':
        this.buildSettingsView();
        break;
    }
  }

  // ==========================================================================
  // 1. TELA INICIAL (HOME)
  // ==========================================================================
  private buildHomeView(): void {
    const { width, height } = this.cameras.main;

    // Painel Hero Superior
    const heroBox = this.add.rectangle(width / 2, 110, 720, 140, 0x1c110a, 0.94);
    heroBox.setStrokeStyle(2.5, 0x5c3a21, 1);

    const title = this.add
      .text(width / 2, 86, 'TECWOOD', {
        fontFamily: FONT_MAIN,
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);
    title.setShadow(0, 3, '#003a40', 6);

    const subtitle = this.add
      .text(width / 2, 142, 'WOODEN-CORE  •  PROTOCOLO DE PURIFICAÇÃO ARBO-01', {
        fontFamily: FONT_MAIN,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#39FF14',
      })
      .setOrigin(0.5);

    // Mascote animado à esquerda e Chip à direita
    const currentSkin = SaveManager.getSelectedSkin();
    const mascotGlow = this.add.circle(width / 2 - 270, 112, 34, 0x00f0ff, 0.16);
    mascotGlow.setStrokeStyle(2, 0x00f0ff, 0.65);
    const mascot = this.add
      .sprite(width / 2 - 270, 110, `${currentSkin}_idle`, 0)
      .setScale(2.6);
    mascot.play(`${currentSkin}-idle`);

    const chipGlow = this.add.circle(width / 2 + 270, 112, 30, 0x39ff14, 0.14);
    chipGlow.setStrokeStyle(2, 0x39ff14, 0.6);
    const chip = this.add.sprite(width / 2 + 270, 112, 'chips', 0).setScale(2.2);
    chip.setTint(0x00f0ff);
    chip.play('chip-spin');

    this.viewContainer.add([heroBox, title, subtitle, mascotGlow, mascot, chipGlow, chip]);

    // Botões Principais do Menu Inicial
    const menuItems: Array<{
      label: string;
      bgHex: number;
      borderHex: number;
      textColor: string;
      action: () => void;
    }> = [
      {
        label: '▶   JOGAR / SELECIONAR SETOR',
        bgHex: 0x244a20,
        borderHex: 0x39ff14,
        textColor: '#39FF14',
        action: () => this.switchView('LEVELS'),
      },
      {
        label: '❓   AJUDA, CONTROLES & DICAS',
        bgHex: 0x26180f,
        borderHex: 0x00f0ff,
        textColor: '#00F0FF',
        action: () => this.switchView('HELP'),
      },
      {
        label: '🤖   MODELO DO AUTÔMATO (SKINS)',
        bgHex: 0x26180f,
        borderHex: 0x00f0ff,
        textColor: '#E2C49F',
        action: () => this.switchView('SKINS'),
      },
      {
        label: '⚙   OPÇÕES, ÁUDIO & DESBLOQUEIO',
        bgHex: 0x26180f,
        borderHex: 0x5c3a21,
        textColor: '#D9B38C',
        action: () => this.switchView('SETTINGS'),
      },
    ];

    menuItems.forEach((item, idx) => {
      const btnY = 236 + idx * 64;
      const btnBg = this.add.rectangle(width / 2, btnY, 440, 50, item.bgHex, 0.96);
      btnBg.setStrokeStyle(2, item.borderHex, 0.95);
      btnBg.setInteractive({ useHandCursor: true });

      const btnText = this.add
        .text(width / 2, btnY, item.label, {
          fontFamily: FONT_MAIN,
          fontSize: '19px',
          fontStyle: 'bold',
          color: item.textColor,
        })
        .setOrigin(0.5);

      btnBg.on('pointerover', () => {
        btnBg.setFillStyle(0x332014, 1);
        btnBg.setStrokeStyle(2.5, 0x39ff14, 1);
        btnText.setScale(1.03);
      });
      btnBg.on('pointerout', () => {
        btnBg.setFillStyle(item.bgHex, 0.96);
        btnBg.setStrokeStyle(2, item.borderHex, 0.95);
        btnText.setScale(1);
      });
      btnBg.on('pointerdown', item.action);

      this.viewContainer.add([btnBg, btnText]);
    });

    // Status rápido no rodapé
    const skinMeta =
      SKINS_CONFIG.find((s) => s.id === currentSkin) ?? SKINS_CONFIG[0];
    const isMuted = SaveManager.getSettings().muted;
    const footerInfo = this.add
      .text(
        width / 2,
        height - 28,
        `Modelo Ativo: ${skinMeta.name}   •   Áudio: ${isMuted ? 'MUDO' : 'ATIVO'}   •   Pressione [ENTER] para Selecionar Setor`,
        {
          fontFamily: FONT_MAIN,
          fontSize: '14px',
          color: '#B87D4B',
        }
      )
      .setOrigin(0.5);

    this.viewContainer.add(footerInfo);

    this.input.keyboard?.off('keydown-ENTER');
    this.input.keyboard?.once('keydown-ENTER', () => {
      if (this.currentView === 'HOME') {
        this.switchView('LEVELS');
      }
    });
  }

  // ==========================================================================
  // 2. TELA DE SELEÇÃO DE SETORES (PAGINADA POR ATO: 3 CARDS GRANDES POR VEZ)
  // ==========================================================================
  private buildLevelsView(): void {
    const { width } = this.cameras.main;

    this.createTopBar('SELEÇÃO DE SETOR', () => this.switchView('HOME'));

    // Abas dos 3 Atos (Ato I, Ato II, Ato III)
    const acts: Array<{ act: 1 | 2 | 3; label: string; upgradeHint: string }> = [
      { act: 1, label: 'ATO I: SETORES 01 – 03', upgradeHint: 'Upgrade no Setor 03: Dash Quântico [Q]' },
      { act: 2, label: 'ATO II: SETORES 04 – 06', upgradeHint: 'Upgrade no Setor 06: Pulo Duplo Quântico' },
      { act: 3, label: 'ATO III: SETORES 07 – 09', upgradeHint: 'Upgrade no Setor 09: Garra Wall-Jump' },
    ];

    acts.forEach((a, idx) => {
      const tabX = width / 2 + (idx - 1) * 295;
      const tabY = 114;
      const isSelected = this.selectedAct === a.act;

      const tabBg = this.add.rectangle(
        tabX,
        tabY,
        280,
        44,
        isSelected ? 0x244a20 : 0x22150d,
        0.96
      );
      tabBg.setStrokeStyle(2, isSelected ? 0x39ff14 : 0x5c3a21, 1);
      tabBg.setInteractive({ useHandCursor: true });

      const tabTxt = this.add
        .text(tabX, tabY, a.label, {
          fontFamily: FONT_MAIN,
          fontSize: '16px',
          fontStyle: 'bold',
          color: isSelected ? '#39FF14' : '#D9B38C',
        })
        .setOrigin(0.5);

      tabBg.on('pointerdown', () => {
        AudioManager.playSwitch();
        this.selectedAct = a.act;
        this.renderCurrentView();
      });

      this.viewContainer.add([tabBg, tabTxt]);
    });

    // Filtra os 3 setores do Ato selecionado
    const actLevels = LEVEL_ORDER.filter((k) => LEVELS_CONFIG[k].act === this.selectedAct);
    const cardW = 282;
    const cardH = 300;
    const gap = 22;

    actLevels.forEach((levelKey, idx) => {
      const meta = LEVELS_CONFIG[levelKey];
      const cardX = width / 2 + (idx - 1) * (cardW + gap);
      const cardY = 310;

      const unlocked = SaveManager.isLevelUnlocked(levelKey);
      const bestTime = SaveManager.getBestTime(levelKey);
      const bestRank = SaveManager.getBestRank(levelKey);
      const isMilestone = Boolean(meta.unlocksUpgrade);

      const borderHex = !unlocked ? 0x4a3222 : isMilestone ? 0x39ff14 : 0x00f0ff;
      const cardBg = this.add.rectangle(
        cardX,
        cardY,
        cardW,
        cardH,
        unlocked ? 0x24170e : 0x150e09,
        0.96
      );
      cardBg.setStrokeStyle(2.5, borderHex, unlocked ? 0.95 : 0.6);

      // Nome do Setor
      const titleTxt = this.add
        .text(cardX, cardY - 116, meta.sectorName, {
          fontFamily: FONT_MAIN,
          fontSize: '21px',
          fontStyle: 'bold',
          color: unlocked ? (isMilestone ? '#39FF14' : '#00F0FF') : '#775A44',
        })
        .setOrigin(0.5);

      // Subtítulo com fonte grande e legível
      const descTxt = this.add
        .text(cardX, cardY - 52, meta.subtitle, {
          fontFamily: FONT_MAIN,
          fontSize: '15px',
          color: unlocked ? '#F0D9B5' : '#664E3D',
          align: 'center',
          wordWrap: { width: cardW - 32 },
        })
        .setOrigin(0.5);

      // Informações de Chips, Tempo e Rank
      const infoBox = this.add.rectangle(cardX, cardY + 34, cardW - 32, 74, 0x160e09, 0.9);
      infoBox.setStrokeStyle(1, 0x5c3a21, 0.8);

      const chipsTxt = this.add
        .text(cardX - 110, cardY + 16, `Chips: ${meta.requiredChips}`, {
          fontFamily: FONT_MAIN,
          fontSize: '15px',
          fontStyle: 'bold',
          color: unlocked ? '#00F0FF' : '#554433',
        })
        .setOrigin(0, 0.5);

      const timeStr = bestTime !== null ? this.formatTime(bestTime) : '--:--';
      const timeTxt = this.add
        .text(cardX - 110, cardY + 46, `Recorde: ${timeStr}`, {
          fontFamily: FONT_MAIN,
          fontSize: '15px',
          color: '#D9B38C',
        })
        .setOrigin(0, 0.5);

      this.viewContainer.add([cardBg, titleTxt, descTxt, infoBox, chipsTxt, timeTxt]);

      // Medalha de Rank
      if (bestRank) {
        const rColor = RANK_COLORS[bestRank];
        const rBox = this.add.rectangle(cardX + 86, cardY + 34, 48, 48, 0x120b07, 1);
        rBox.setStrokeStyle(2, Phaser.Display.Color.HexStringToColor(rColor).color, 1);
        const rTxt = this.add
          .text(cardX + 86, cardY + 34, bestRank, {
            fontFamily: FONT_MAIN,
            fontSize: '26px',
            fontStyle: 'bold',
            color: rColor,
          })
          .setOrigin(0.5);
        this.viewContainer.add([rBox, rTxt]);
      }

      // Botão Jogar Setor
      const playBtnBg = this.add.rectangle(
        cardX,
        cardY + 112,
        cardW - 36,
        44,
        unlocked ? 0x2d5a27 : 0x261a12,
        1
      );
      playBtnBg.setStrokeStyle(2, unlocked ? 0x39ff14 : 0x5c3a21, 1);

      const playBtnTxt = this.add
        .text(cardX, cardY + 112, unlocked ? '▶  INICIAR SETOR' : '🔒  BLOQUEADO', {
          fontFamily: FONT_MAIN,
          fontSize: '17px',
          fontStyle: 'bold',
          color: unlocked ? '#39FF14' : '#775A44',
        })
        .setOrigin(0.5);

      this.viewContainer.add([playBtnBg, playBtnTxt]);

      if (unlocked) {
        playBtnBg.setInteractive({ useHandCursor: true });
        cardBg.setInteractive({ useHandCursor: true });

        const onOver = () => {
          playBtnBg.setFillStyle(0x3b7a33, 1);
          cardBg.setStrokeStyle(3, 0x39ff14, 1);
        };
        const onOut = () => {
          playBtnBg.setFillStyle(0x2d5a27, 1);
          cardBg.setStrokeStyle(2.5, borderHex, 0.95);
        };
        const onClick = () => {
          AudioManager.playSwitch();
          this.startLevel(levelKey);
        };

        playBtnBg.on('pointerover', onOver).on('pointerout', onOut).on('pointerdown', onClick);
        cardBg.on('pointerover', onOver).on('pointerout', onOut).on('pointerdown', onClick);
      }
    });

    // Atalho rápido no rodapé para desbloquear todas as fases
    const allUnlocked = LEVEL_ORDER.every((k) => SaveManager.isLevelUnlocked(k));
    if (!allUnlocked) {
      const unlockAllTxt = this.add
        .text(
          width / 2,
          504,
          '⚡ [ Clique aqui para desbloquear todos os 9 Setores e Upgrades ]',
          {
            fontFamily: FONT_MAIN,
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#00F0FF',
          }
        )
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      unlockAllTxt.on('pointerdown', () => {
        this.unlockEverything();
        this.renderCurrentView();
      });
      this.viewContainer.add(unlockAllTxt);
    }
  }

  // ==========================================================================
  // 3. TELA DE AJUDA, CONTROLES, UPGRADES E DICAS
  // ==========================================================================
  private buildHelpView(): void {
    const { width } = this.cameras.main;

    this.createTopBar('CENTRAL DE AJUDA & MANUAL TÉCNICO', () => this.switchView('HOME'));

    // 3 Sub-abas de Ajuda
    const tabs: Array<{ id: HelpTab; label: string }> = [
      { id: 'CONTROLS', label: '🎮  CONTROLES DO JOGO' },
      { id: 'UPGRADES', label: '⚡  UPGRADES QUÂNTICOS' },
      { id: 'TIPS', label: '💡  ELEMENTOS & DICAS' },
    ];

    tabs.forEach((t, idx) => {
      const tabX = width / 2 + (idx - 1) * 290;
      const tabY = 114;
      const active = this.selectedHelpTab === t.id;

      const bg = this.add.rectangle(tabX, tabY, 272, 44, active ? 0x244a20 : 0x22150d, 0.96);
      bg.setStrokeStyle(2, active ? 0x39ff14 : 0x5c3a21, 1);
      bg.setInteractive({ useHandCursor: true });

      const txt = this.add
        .text(tabX, tabY, t.label, {
          fontFamily: FONT_MAIN,
          fontSize: '16px',
          fontStyle: 'bold',
          color: active ? '#39FF14' : '#D9B38C',
        })
        .setOrigin(0.5);

      bg.on('pointerdown', () => {
        AudioManager.playSwitch();
        this.selectedHelpTab = t.id;
        this.renderCurrentView();
      });

      this.viewContainer.add([bg, txt]);
    });

    // Painel de Conteúdo Principal
    const contentBox = this.add.rectangle(width / 2, 332, 860, 344, 0x1c110a, 0.96);
    contentBox.setStrokeStyle(2, 0x00f0ff, 0.85);
    this.viewContainer.add(contentBox);

    if (this.selectedHelpTab === 'CONTROLS') {
      const controls: Array<{ key: string; action: string; detail: string }> = [
        {
          key: 'A / D  ou  Setas ◀ ▶',
          action: 'Movimentação Horizontal',
          detail: 'Move o Arbo-01 para a esquerda ou direita.',
        },
        {
          key: 'ESPAÇO / W / Seta ▲',
          action: 'Pulo Variável & Pulo Duplo',
          detail: 'Toque curto para pulo baixo; segure para pulo alto.',
        },
        {
          key: 'TECLA Q',
          action: 'Dash Quântico (Setor 03+)',
          detail: 'Impulso rápido sem gravidade para atravessar vãos longos e lasers!',
        },
        {
          key: 'TECLA E  ou  ENTER',
          action: 'Interagir com Mecanismos',
          detail: 'Ativa Painéis [E] e purifica o Nó de Núcleo final.',
        },
        {
          key: 'TECLA R',
          action: 'Reinício Rápido',
          detail: 'Reinicia o setor atual instantaneamente.',
        },
        {
          key: 'ESC  ou  TECLA P',
          action: 'Menu de Pausa',
          detail: 'Pausa o jogo e permite alternar o som ou voltar ao menu.',
        },
      ];

      controls.forEach((c, idx) => {
        const rowY = 196 + idx * 52;
        const keyBadge = this.add.rectangle(width / 2 - 260, rowY, 230, 38, 0x2b1b10, 1);
        keyBadge.setStrokeStyle(1.5, 0x00f0ff, 0.9);

        const keyTxt = this.add
          .text(width / 2 - 260, rowY, c.key, {
            fontFamily: FONT_MAIN,
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#00F0FF',
          })
          .setOrigin(0.5);

        const actTxt = this.add
          .text(width / 2 - 120, rowY - 9, c.action, {
            fontFamily: FONT_MAIN,
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#39FF14',
          })
          .setOrigin(0, 0.5);

        const detTxt = this.add
          .text(width / 2 - 120, rowY + 12, c.detail, {
            fontFamily: FONT_MAIN,
            fontSize: '14px',
            color: '#F0D9B5',
          })
          .setOrigin(0, 0.5);

        this.viewContainer.add([keyBadge, keyTxt, actTxt, detTxt]);
      });
    } else if (this.selectedHelpTab === 'UPGRADES') {
      const upgrades = [
        {
          badge: 'SETOR 03  •  1º UPGRADE',
          title: '⚡ DASH QUÂNTICO [TECLA Q]',
          desc: 'Impulsiona o Arbo-01 horizontalmente em alta velocidade sem sofrer ação da gravidade.\nDurante o Dash você fica invulnerável a lasers e serras, ideal para cruzar grandes abismos.',
          color: '#00F0FF',
        },
        {
          badge: 'SETOR 06  •  2º UPGRADE',
          title: '⚡ PULO DUPLO QUÂNTICO [2x ESPAÇO / W]',
          desc: 'Permite executar um segundo salto em pleno ar para alcançar plataformas elevadas e corrigir trajetórias.\nO Pulo Duplo é recarregado sempre que você toca o chão, um trampolim ou faz um Wall-Jump.',
          color: '#39FF14',
        },
        {
          badge: 'SETOR 09  •  3º UPGRADE',
          title: '⚡ GARRA DE FIBRA (WALL-JUMP) & TURBO-CORE',
          desc: 'Ao encostar em uma parede no ar, o Arbo-01 desliza suavemente e pode saltar de parede em parede!\nAlém disso, o núcleo entra em modo Turbo, reduzindo o tempo de recarga do Dash pela metade.',
          color: '#FF1E56',
        },
      ];

      upgrades.forEach((u, idx) => {
        const y = 224 + idx * 106;
        const card = this.add.rectangle(width / 2, y, 790, 92, 0x26180f, 1);
        card.setStrokeStyle(1.5, Phaser.Display.Color.HexStringToColor(u.color).color, 0.9);

        const titleTxt = this.add
          .text(width / 2 - 372, y - 24, `${u.title}   (${u.badge})`, {
            fontFamily: FONT_MAIN,
            fontSize: '18px',
            fontStyle: 'bold',
            color: u.color,
          })
          .setOrigin(0, 0.5);

        const descTxt = this.add
          .text(width / 2 - 372, y + 12, u.desc, {
            fontFamily: FONT_MAIN,
            fontSize: '14px',
            color: '#F0D9B5',
            lineSpacing: 4,
          })
          .setOrigin(0, 0.5);

        this.viewContainer.add([card, titleTxt, descTxt]);
      });
    } else {
      const tips = [
        {
          title: '🪵 Troncos Deslizantes (Dourados)',
          desc: 'Possuem baixo atrito! Use a inércia a seu favor para ganhar embalo antes de saltos longos.',
        },
        {
          title: '⏫ Trampolins Biotecnológicos',
          desc: 'Basta encostar neles para ser lançado automaticamente às alturas (e recarregar seu Pulo Duplo).',
        },
        {
          title: '📦 Caixas Destrutíveis & Plataformas Instáveis',
          desc: 'As caixas bloqueiam o caminho: pule em cima delas para quebrá-las e ganhar impulso! Plataformas com hélices caem após 0.5s.',
        },
        {
          title: '🚩 Totens de Checkpoint & Nó de Núcleo',
          desc: 'Encoste nas bandeiras para salvar seu progresso e recuperar +1 de vida. Colete todos os Chips para ativar o Nó final [E].',
        },
        {
          title: '🏆 Como conquistar o RANK S',
          desc: 'Conclua o setor com 0 mortes e abaixo do Tempo Meta de Ouro exibido na tela final!',
        },
      ];

      tips.forEach((tip, idx) => {
        const y = 198 + idx * 64;
        const tTitle = this.add
          .text(width / 2 - 390, y - 10, tip.title, {
            fontFamily: FONT_MAIN,
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#39FF14',
          })
          .setOrigin(0, 0.5);

        const tDesc = this.add
          .text(width / 2 - 390, y + 13, tip.desc, {
            fontFamily: FONT_MAIN,
            fontSize: '15px',
            color: '#F0D9B5',
          })
          .setOrigin(0, 0.5);

        this.viewContainer.add([tTitle, tDesc]);
      });
    }
  }

  // ==========================================================================
  // 4. TELA DE SELEÇÃO DE MODELO DO AUTÔMATO (SKINS)
  // ==========================================================================
  private buildSkinsView(): void {
    const { width } = this.cameras.main;

    this.createTopBar('SELECIONE O MODELO DO AUTÔMATO (ARBO-01)', () =>
      this.switchView('HOME')
    );

    const selectedSkinId = SaveManager.getSelectedSkin();

    SKINS_CONFIG.forEach((skin, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cardX = width / 2 + (col === 0 ? -220 : 220);
      const cardY = 210 + row * 175;
      const isSelected = skin.id === selectedSkinId;

      const cardBg = this.add.rectangle(
        cardX,
        cardY,
        410,
        152,
        isSelected ? 0x243b1e : 0x24170e,
        0.96
      );
      cardBg.setStrokeStyle(2.5, isSelected ? 0x39ff14 : 0x00f0ff, 1);
      cardBg.setInteractive({ useHandCursor: true });

      const glow = this.add.circle(cardX - 135, cardY, 38, skin.accentHex, 0.18);
      glow.setStrokeStyle(2, skin.accentHex, 0.8);

      const preview = this.add
        .sprite(cardX - 135, cardY - 2, `${skin.id}_idle`, 0)
        .setScale(2.8);
      preview.play(`${skin.id}-idle`);

      const nameTxt = this.add
        .text(cardX - 65, cardY - 34, skin.name, {
          fontFamily: FONT_MAIN,
          fontSize: '21px',
          fontStyle: 'bold',
          color: isSelected ? '#39FF14' : '#00F0FF',
        })
        .setOrigin(0, 0.5);

      const descTxt = this.add
        .text(cardX - 65, cardY + 2, skin.description, {
          fontFamily: FONT_MAIN,
          fontSize: '15px',
          color: '#F0D9B5',
          wordWrap: { width: 250 },
        })
        .setOrigin(0, 0.5);

      const statusTxt = this.add
        .text(
          cardX - 65,
          cardY + 44,
          isSelected ? '✔ MODELO EQUIPADO' : 'CLIQUE PARA EQUIPAR',
          {
            fontFamily: FONT_MAIN,
            fontSize: '15px',
            fontStyle: 'bold',
            color: isSelected ? '#39FF14' : '#D9B38C',
          }
        )
        .setOrigin(0, 0.5);

      cardBg.on('pointerdown', () => {
        AudioManager.playSwitch();
        SaveManager.setSelectedSkin(skin.id);
        this.renderCurrentView();
      });

      this.viewContainer.add([cardBg, glow, preview, nameTxt, descTxt, statusTxt]);
    });
  }

  // ==========================================================================
  // 5. TELA DE OPÇÕES, ÁUDIO & MODO AVALIADOR
  // ==========================================================================
  private buildSettingsView(): void {
    const { width } = this.cameras.main;

    this.createTopBar('OPÇÕES DE SISTEMA & ÁUDIO', () => this.switchView('HOME'));

    const box = this.add.rectangle(width / 2, 300, 660, 320, 0x1c110a, 0.96);
    box.setStrokeStyle(2, 0x00f0ff, 0.9);
    this.viewContainer.add(box);

    const isMuted = SaveManager.getSettings().muted;

    // 1. Alternar Som Ativo / Mudo
    const muteBtn = this.add.rectangle(
      width / 2,
      210,
      480,
      54,
      isMuted ? 0x4a1c24 : 0x244a20,
      1
    );
    muteBtn.setStrokeStyle(2, isMuted ? 0xff1e56 : 0x39ff14, 1);
    muteBtn.setInteractive({ useHandCursor: true });

    const muteTxt = this.add
      .text(
        width / 2,
        210,
        isMuted ? '🔇   ÁUDIO DO JOGO: MUDO (Clique para Ativar)' : '🔊   ÁUDIO DO JOGO: ATIVO (Clique para Silenciar)',
        {
          fontFamily: FONT_MAIN,
          fontSize: '18px',
          fontStyle: 'bold',
          color: isMuted ? '#FF1E56' : '#39FF14',
        }
      )
      .setOrigin(0.5);

    muteBtn.on('pointerdown', () => {
      AudioManager.toggleMute();
      this.renderCurrentView();
    });

    // 2. Modo Avaliador (Desbloquear Todos os 9 Setores e Upgrades)
    const allUnlocked = LEVEL_ORDER.every((k) => SaveManager.isLevelUnlocked(k));
    const unlockBtn = this.add.rectangle(width / 2, 295, 480, 54, 0x26180f, 1);
    unlockBtn.setStrokeStyle(2, 0x00f0ff, 1);
    unlockBtn.setInteractive({ useHandCursor: true });

    const unlockTxt = this.add
      .text(
        width / 2,
        295,
        allUnlocked
          ? '✔   TODOS OS 9 SETORES E UPGRADES DESBLOQUEADOS'
          : '⚡   DESBLOQUEAR TODOS OS 9 SETORES E UPGRADES',
        {
          fontFamily: FONT_MAIN,
          fontSize: '17px',
          fontStyle: 'bold',
          color: allUnlocked ? '#39FF14' : '#00F0FF',
        }
      )
      .setOrigin(0.5);

    unlockBtn.on('pointerdown', () => {
      this.unlockEverything();
      this.renderCurrentView();
    });

    // 3. Voltar ao Menu Principal
    const backBtn = this.add.rectangle(width / 2, 380, 320, 48, 0x3b2618, 1);
    backBtn.setStrokeStyle(2, 0xd9b38c, 1);
    backBtn.setInteractive({ useHandCursor: true });

    const backTxt = this.add
      .text(width / 2, 380, '←   CONCLUIR E VOLTAR', {
        fontFamily: FONT_MAIN,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#F0D9B5',
      })
      .setOrigin(0.5);

    backBtn.on('pointerdown', () => this.switchView('HOME'));

    this.viewContainer.add([muteBtn, muteTxt, unlockBtn, unlockTxt, backBtn, backTxt]);
  }

  // ==========================================================================
  // COMPONENTES COMPARTILHADOS
  // ==========================================================================
  private createTopBar(title: string, onBack: () => void): void {
    const { width } = this.cameras.main;

    const topBar = this.add.rectangle(width / 2, 46, 904, 62, 0x1c110a, 0.95);
    topBar.setStrokeStyle(2, 0x5c3a21, 1);

    const backBtn = this.add.rectangle(116, 46, 160, 40, 0x2b1b10, 1);
    backBtn.setStrokeStyle(1.5, 0x00f0ff, 0.9);
    backBtn.setInteractive({ useHandCursor: true });

    const backTxt = this.add
      .text(116, 46, '←  VOLTAR', {
        fontFamily: FONT_MAIN,
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    backBtn.on('pointerover', () => backBtn.setStrokeStyle(2, 0x39ff14, 1));
    backBtn.on('pointerout', () => backBtn.setStrokeStyle(1.5, 0x00f0ff, 0.9));
    backBtn.on('pointerdown', onBack);

    const titleTxt = this.add
      .text(width / 2 + 40, 46, title, {
        fontFamily: FONT_MAIN,
        fontSize: '23px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    this.viewContainer.add([topBar, backBtn, backTxt, titleTxt]);

    this.input.keyboard?.off('keydown-ESC');
    this.input.keyboard?.once('keydown-ESC', onBack);
  }

  private unlockEverything(): void {
    AudioManager.playUpgradeUnlock();
    LEVEL_ORDER.forEach((k) => SaveManager.unlockLevel(k));
    SaveManager.unlockUpgrade('dash');
    SaveManager.unlockUpgrade('double_jump');
    SaveManager.unlockUpgrade('wall_jump');
  }

  private startLevel(levelKey: string): void {
    this.cameras.main.fadeOut(240, 20, 13, 8);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('GameScene', { levelKey });
    });
  }

  private formatTime(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    return `${min}:${sec}`;
  }

  public update(): void {
    if (this.bgTile) {
      this.bgTile.tilePositionX += 0.25;
      this.bgTile.tilePositionY += 0.1;
    }
  }
}
