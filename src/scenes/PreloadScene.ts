import Phaser from 'phaser';
import { LEVEL_ORDER, SKINS_CONFIG } from '../config/levelsConfig';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  public preload(): void {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor('#140d08');

    const panel = this.add.rectangle(width / 2, height / 2, 460, 130, 0x24170e, 0.95);
    panel.setStrokeStyle(2, 0x5c3a21, 1);

    this.add
      .text(width / 2, height / 2 - 34, 'CARREGANDO NÚCLEO BIOTECNOLÓGICO...', {
        fontFamily: 'Courier New, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#00F0FF',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 8, 380, 22, 0x140d08, 1);
    barBg.setStrokeStyle(1.5, 0x00f0ff, 0.8);

    const barFill = this.add.rectangle(width / 2 - 186, height / 2 + 8, 2, 14, 0x39ff14, 1);
    barFill.setOrigin(0, 0.5);

    const percentText = this.add
      .text(width / 2, height / 2 + 38, '0%', {
        fontFamily: 'Courier New, monospace',
        fontSize: '13px',
        color: '#b87d4b',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      barFill.width = Math.max(2, 372 * value);
      percentText.setText(`${Math.round(value * 100)}%`);
    });

    // 1. Tileset 32x32
    this.load.image('wood_tech_tileset', 'assets/images/tilesets/wood_tech_tileset.png');

    // 2. Backgrounds
    this.load.image('bg_brown', 'assets/images/backgrounds/bg_brown.png');
    this.load.image('bg_green', 'assets/images/backgrounds/bg_green.png');
    this.load.image('bg_blue', 'assets/images/backgrounds/bg_blue.png');
    this.load.image('bg_gray', 'assets/images/backgrounds/bg_gray.png');
    this.load.image('bg_purple', 'assets/images/backgrounds/bg_purple.png');
    this.load.image('bg_pink', 'assets/images/backgrounds/bg_pink.png');
    this.load.image('bg_yellow', 'assets/images/backgrounds/bg_yellow.png');

    // 3. Spritesheets dos 4 Modelos (Skins) de Arbo-01
    for (const skin of SKINS_CONFIG) {
      const k = skin.id;
      this.load.spritesheet(`${k}_idle`, `assets/images/sprites/${k}_idle.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
      this.load.spritesheet(`${k}_run`, `assets/images/sprites/${k}_run.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
      this.load.spritesheet(`${k}_jump`, `assets/images/sprites/${k}_jump.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
      this.load.spritesheet(`${k}_fall`, `assets/images/sprites/${k}_fall.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
      this.load.spritesheet(`${k}_hit`, `assets/images/sprites/${k}_hit.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
      this.load.spritesheet(`${k}_double_jump`, `assets/images/sprites/${k}_double_jump.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
      this.load.spritesheet(`${k}_wall_jump`, `assets/images/sprites/${k}_wall_jump.png`, {
        frameWidth: 32,
        frameHeight: 32,
      });
    }

    // Efeitos de Teletransporte (Appearing / Disappearing 96x96)
    this.load.spritesheet('arbo_appear', 'assets/images/sprites/arbo_appear.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('arbo_disappear', 'assets/images/sprites/arbo_disappear.png', {
      frameWidth: 96,
      frameHeight: 96,
    });

    // 4. Entidades, Armadilhas e Upgrades
    this.load.spritesheet('chips', 'assets/images/sprites/chips.png', {
      frameWidth: 32,
      frameHeight: 32,
    });
    this.load.spritesheet('chip_collected', 'assets/images/sprites/chip_collected.png', {
      frameWidth: 32,
      frameHeight: 32,
    });
    this.load.spritesheet('upgrade_orb', 'assets/images/sprites/upgrade_orb.png', {
      frameWidth: 32,
      frameHeight: 32,
    });
    this.load.spritesheet('checkpoint_off', 'assets/images/sprites/checkpoint_off.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.spritesheet(
      'checkpoint_activating',
      'assets/images/sprites/checkpoint_activating.png',
      {
        frameWidth: 64,
        frameHeight: 64,
      }
    );
    this.load.spritesheet('checkpoint_on', 'assets/images/sprites/checkpoint_on.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.spritesheet('core_idle', 'assets/images/sprites/core_idle.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.spritesheet('core_active', 'assets/images/sprites/core_active.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.spritesheet('platform_on', 'assets/images/sprites/platform_on.png', {
      frameWidth: 32,
      frameHeight: 8,
    });
    this.load.spritesheet('platform_off', 'assets/images/sprites/platform_off.png', {
      frameWidth: 32,
      frameHeight: 8,
    });
    this.load.spritesheet('panel_off', 'assets/images/sprites/panel_off.png', {
      frameWidth: 16,
      frameHeight: 32,
    });
    this.load.spritesheet('panel_on', 'assets/images/sprites/panel_on.png', {
      frameWidth: 16,
      frameHeight: 32,
    });

    // Novos elementos de Level Design (Ato II e Ato III)
    this.load.spritesheet('trampoline_idle', 'assets/images/sprites/trampoline_idle.png', {
      frameWidth: 28,
      frameHeight: 28,
    });
    this.load.spritesheet('trampoline_jump', 'assets/images/sprites/trampoline_jump.png', {
      frameWidth: 28,
      frameHeight: 28,
    });
    this.load.spritesheet('saw_on', 'assets/images/sprites/saw_on.png', {
      frameWidth: 38,
      frameHeight: 38,
    });
    this.load.spritesheet(
      'falling_platform_on',
      'assets/images/sprites/falling_platform_on.png',
      {
        frameWidth: 32,
        frameHeight: 10,
      }
    );
    this.load.spritesheet(
      'falling_platform_off',
      'assets/images/sprites/falling_platform_off.png',
      {
        frameWidth: 32,
        frameHeight: 10,
      }
    );
    this.load.spritesheet('box_idle', 'assets/images/sprites/box_idle.png', {
      frameWidth: 28,
      frameHeight: 24,
    });
    this.load.spritesheet('box_hit', 'assets/images/sprites/box_hit.png', {
      frameWidth: 28,
      frameHeight: 24,
    });

    // 5. Partículas
    this.load.image('dust_particle', 'assets/images/sprites/dust_particle.png');
    this.load.image('ice_particle', 'assets/images/sprites/ice_particle.png');

    // 6. Mapas Tiled (.json) — 9 Setores
    for (const levelKey of LEVEL_ORDER) {
      this.load.tilemapTiledJSON(levelKey, `assets/maps/${levelKey}.json`);
    }
  }

  public create(): void {
    this.registerAnimations();
    this.scene.start('MenuScene');
  }

  private registerAnimations(): void {
    for (const skin of SKINS_CONFIG) {
      const k = skin.id;
      this.createAnimIfMissing(`${k}-idle`, `${k}_idle`, 0, 10, 14, -1);
      this.createAnimIfMissing(`${k}-run`, `${k}_run`, 0, 11, 18, -1);
      this.createAnimIfMissing(`${k}-jump`, `${k}_jump`, 0, 0, 8, 0);
      this.createAnimIfMissing(`${k}-fall`, `${k}_fall`, 0, 0, 8, 0);
      this.createAnimIfMissing(`${k}-hit`, `${k}_hit`, 0, 6, 16, 0);
      this.createAnimIfMissing(`${k}-double-jump`, `${k}_double_jump`, 0, 5, 20, -1);
      this.createAnimIfMissing(`${k}-wall-jump`, `${k}_wall_jump`, 0, 4, 14, -1);
    }

    this.createAnimIfMissing('teleport-appear', 'arbo_appear', 0, 6, 22, 0);
    this.createAnimIfMissing('teleport-disappear', 'arbo_disappear', 0, 6, 22, 0);

    this.createAnimIfMissing('chip-spin', 'chips', 0, 16, 20, -1);
    this.createAnimIfMissing('chip-collected', 'chip_collected', 0, 5, 20, 0);
    this.createAnimIfMissing('upgrade-spin', 'upgrade_orb', 0, 16, 22, -1);

    this.createAnimIfMissing('checkpoint-activate', 'checkpoint_activating', 0, 25, 30, 0);
    this.createAnimIfMissing('checkpoint-idle', 'checkpoint_on', 0, 9, 16, -1);
    this.createAnimIfMissing('core-purified', 'core_active', 0, 7, 16, -1);
    this.createAnimIfMissing('platform-active', 'platform_on', 0, 7, 16, -1);
    this.createAnimIfMissing('panel-active', 'panel_on', 0, 2, 10, -1);

    this.createAnimIfMissing('trampoline-bounce', 'trampoline_jump', 0, 7, 24, 0);
    this.createAnimIfMissing('saw-spin', 'saw_on', 0, 7, 24, -1);
    this.createAnimIfMissing('falling-platform-hover', 'falling_platform_on', 0, 3, 16, -1);
    this.createAnimIfMissing('box-hit', 'box_hit', 0, 2, 18, 0);
  }

  private createAnimIfMissing(
    key: string,
    texture: string,
    start: number,
    end: number,
    frameRate: number,
    repeat: number
  ): void {
    if (!this.anims.exists(key)) {
      this.anims.create({
        key,
        frames:
          start === end
            ? [{ key: texture, frame: start }]
            : this.anims.generateFrameNumbers(texture, { start, end }),
        frameRate,
        repeat,
      });
    }
  }
}
