import Phaser from 'phaser';
import { calculateLevelRank, LEVELS_CONFIG, UpgradeType } from '../config/levelsConfig';
import { PHYSICS_CONFIG } from '../config/physicsConfig';
import { EventBus, GameEvents } from '../core/EventBus';
import { SaveManager } from '../core/SaveManager';
import { BreakableBox } from '../entities/BreakableBox';
import { Checkpoint } from '../entities/Checkpoint';
import { Collectible } from '../entities/Collectible';
import { FallingPlatform } from '../entities/FallingPlatform';
import { MovingPlatform } from '../entities/MovingPlatform';
import { Player } from '../entities/Player';
import { Trampoline } from '../entities/Trampoline';
import { UpgradeModule } from '../entities/UpgradeModule';
import { AudioManager } from '../systems/AudioManager';
import { LevelLoader, LoadedLevelData } from '../systems/LevelLoader';

export class GameScene extends Phaser.Scene {
  public currentLevelKey = 'level_01';
  private levelData!: LoadedLevelData;
  private player!: Player;

  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgMidCanopy!: Phaser.GameObjects.Graphics;

  public collectedChips = 0;
  public requiredChips = 3;
  public deathsCount = 0;
  public elapsedMs = 0;
  private levelFinished = false;

  private spikeCooldownMs = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data: { levelKey?: string }): void {
    this.currentLevelKey =
      data?.levelKey && LEVELS_CONFIG[data.levelKey] ? data.levelKey : 'level_01';
    this.collectedChips = 0;
    this.deathsCount = 0;
    this.elapsedMs = 0;
    this.levelFinished = false;
    this.spikeCooldownMs = 0;
  }

  public create(): void {
    const meta = LEVELS_CONFIG[this.currentLevelKey];
    this.requiredChips = meta.requiredChips;

    this.cameras.main.fadeIn(300, 20, 13, 8);
    AudioManager.startBgm('forest');

    // 1. Constrói o mapa Tiled e todas as entidades dinâmicas
    this.levelData = LevelLoader.build(
      this,
      this.currentLevelKey,
      meta.requiredChips,
      meta.nextLevel
    );
    this.requiredChips = this.levelData.requiredChips;

    const mapW = this.levelData.map.widthInPixels;
    const mapH = this.levelData.map.heightInPixels;

    // 2. Camadas de Parallax + Vagalumes Quânticos
    this.createParallaxBackgrounds(mapW, mapH, meta.bgKey, meta.tintFar, meta.tintMid);
    this.createQuantumFireflies(mapW, mapH);

    // 3. Determina os upgrades iniciais deste setor
    const activeUpgrades = new Set<UpgradeType>(meta.baseUpgrades);
    if (SaveManager.hasUpgrade('dash') && meta.idNumber >= 3) activeUpgrades.add('dash');
    if (SaveManager.hasUpgrade('double_jump') && meta.idNumber >= 6)
      activeUpgrades.add('double_jump');
    if (SaveManager.hasUpgrade('wall_jump') && meta.idNumber >= 9)
      activeUpgrades.add('wall_jump');

    // 4. Instancia o Jogador (Arbo-01) no PlayerSpawn
    this.player = new Player(
      this,
      this.levelData.playerSpawn.x,
      this.levelData.playerSpawn.y,
      Array.from(activeUpgrades)
    );

    // 5. Configura Física e Colisões
    this.physics.world.setBounds(0, -140, mapW, mapH + 320);
    this.setupCollisions();

    // 6. Configura Câmera
    this.cameras.main.setBounds(0, 0, mapW, mapH);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setDeadzone(100, 60);

    // 7. Registra eventos e atalhos
    EventBus.off(GameEvents.PLAYER_DIED);
    EventBus.on(GameEvents.PLAYER_DIED, () => {
      this.deathsCount++;
    });

    this.setupShortcuts();

    // 8. Lança UIScene em paralelo
    if (this.scene.isActive('UIScene')) {
      this.scene.stop('UIScene');
    }
    this.scene.launch('UIScene', {
      levelKey: this.currentLevelKey,
      requiredChips: this.requiredChips,
    });

    this.time.delayedCall(60, () => {
      EventBus.emit(GameEvents.PLAYER_HEALTH_CHANGED, {
        current: this.player.hp,
        max: this.player.maxHp,
      });
      EventBus.emit(GameEvents.LEVEL_CHIP_COLLECTED, {
        collected: this.collectedChips,
        required: this.requiredChips,
      });
      EventBus.emit(GameEvents.PLAYER_DASH_UPDATED, {
        unlocked: this.player.hasDashUpgrade,
        readyRatio: this.player.hasDashUpgrade ? 1 : 0,
        hasDoubleJump: this.player.hasDoubleJumpUpgrade,
        hasWallJump: this.player.hasWallJumpUpgrade,
      });
    });
  }

  private createParallaxBackgrounds(
    mapW: number,
    mapH: number,
    bgKey: string,
    tintFar: number,
    tintMid: number
  ): void {
    this.bgFar = this.add
      .tileSprite(0, 0, Math.max(960, mapW), Math.max(540, mapH), bgKey)
      .setOrigin(0, 0)
      .setScrollFactor(0.2)
      .setTint(tintFar)
      .setDepth(0);

    this.bgMidCanopy = this.add.graphics();
    this.bgMidCanopy.setScrollFactor(0.5);
    this.bgMidCanopy.setDepth(2);

    // Árvores ancestrais gigantes, galhos de madeira, cabos suspensos e circuitos de fibra óptica no plano médio
    for (let x = 50; x < mapW; x += 210) {
      const trunkW = 48 + ((x * 13) % 32);
      const centerX = x + trunkW / 2;

      // Tronco de madeira profundo
      this.bgMidCanopy.fillStyle(0x26160c, 0.55);
      this.bgMidCanopy.fillRect(x, 0, trunkW, mapH);

      // Casca interna e musgo
      this.bgMidCanopy.fillStyle(tintMid, 0.35);
      this.bgMidCanopy.fillRect(x + 8, 0, trunkW - 16, mapH);

      // Galhos diagonais e copa superior
      this.bgMidCanopy.fillStyle(0x1b3618, 0.42);
      this.bgMidCanopy.fillCircle(centerX, 42, 72);
      this.bgMidCanopy.fillCircle(centerX - 38, 68, 48);
      this.bgMidCanopy.fillCircle(centerX + 38, 68, 48);

      // Circuito de fibra óptica subindo pelo tronco com nós luminosos
      this.bgMidCanopy.lineStyle(1.5, 0x00f0ff, 0.24);
      this.bgMidCanopy.lineBetween(centerX, 0, centerX, mapH);
      for (let ny = 80; ny < mapH; ny += 110) {
        this.bgMidCanopy.fillStyle(ny % 220 === 80 ? 0x00f0ff : 0x39ff14, 0.38);
        this.bgMidCanopy.fillCircle(centerX, ny, 4);
      }

      // Cabos biotecnológicos suspensos entre as árvores
      this.bgMidCanopy.lineStyle(1, 0x39ff14, 0.16);
      this.bgMidCanopy.lineBetween(centerX, 130, centerX + 210, 155);
      this.bgMidCanopy.lineBetween(centerX, 240, centerX + 210, 220);
    }
  }

  private createQuantumFireflies(mapW: number, mapH: number): void {
    // Vagalumes Quânticos flutuando suavemente pelo cenário
    const fireflies = this.add.particles(0, 0, 'ice_particle', {
      x: { min: 0, max: mapW },
      y: { min: 40, max: mapH - 40 },
      speedX: { min: -18, max: 18 },
      speedY: { min: -22, max: -5 },
      scale: { start: 0.45, end: 0.9, ease: 'Sine.easeInOut' },
      alpha: { start: 0.15, end: 0.75, ease: 'Sine.easeInOut' },
      tint: [0x00f0ff, 0x39ff14],
      lifespan: { min: 2800, max: 5200 },
      frequency: 110,
      quantity: 1,
      blendMode: Phaser.BlendModes.ADD,
    });
    fireflies.setDepth(6);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.levelData.groundLayer);

    if (this.levelData.slipperyLayer) {
      this.physics.add.collider(this.player, this.levelData.slipperyLayer, () => {
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        if (body.blocked.down || body.touching.down) {
          this.player.setSlipperySurface(true);
        }
      });
    }

    if (this.levelData.onewayLayer) {
      this.physics.add.collider(this.player, this.levelData.onewayLayer);
    }

    for (const platform of this.levelData.movingPlatforms) {
      this.physics.add.collider(this.player, platform, (playerObj, platObj) => {
        const p = playerObj as Player;
        const plat = platObj as MovingPlatform;
        const pBody = p.body as Phaser.Physics.Arcade.Body;
        if (pBody.touching.down || pBody.blocked.down) {
          p.ridingPlatformDeltaX = plat.deltaX;
          p.ridingPlatformDeltaY = plat.deltaY;
        }
      });
    }

    // Plataformas que caem (FallingPlatform)
    for (const fp of this.levelData.fallingPlatforms) {
      this.physics.add.collider(this.player, fp, (_pObj, fpObj) => {
        const platform = fpObj as FallingPlatform;
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        if (pBody.touching.down || pBody.blocked.down) {
          platform.triggerStep();
        }
      });
    }

    // Caixas destrutíveis (BreakableBox)
    for (const box of this.levelData.breakableBoxes) {
      this.physics.add.collider(this.player, box, (_pObj, boxObj) => {
        const b = boxObj as BreakableBox;
        b.handlePlayerCollision(this.player);
      });
    }

    // Trampolins Biotecnológicos
    for (const tramp of this.levelData.trampolines) {
      this.physics.add.overlap(this.player, tramp, (_pObj, trampObj) => {
        const t = trampObj as Trampoline;
        t.launch(this.player);
      });
    }

    // Serras / Drones de Patrulha
    for (const saw of this.levelData.saws) {
      this.physics.add.overlap(this.player, saw, () => {
        if (!this.player.isDashing()) {
          this.triggerHitstopAndDamage(1, saw.x);
        }
      });
    }

    // Cápsulas de Upgrade Biotecnológico (Fases 3, 6 e 9)
    for (const mod of this.levelData.upgradeModules) {
      this.physics.add.overlap(this.player, mod, (_pObj, modObj) => {
        const u = modObj as UpgradeModule;
        if (!u.isCollected) {
          u.collect(this.player);
        }
      });
    }

    // Espinhos Estáticos
    if (this.levelData.hazardsLayer) {
      this.physics.add.collider(
        this.player,
        this.levelData.hazardsLayer,
        (_playerObj, tileObj) => {
          if (this.spikeCooldownMs <= 0) {
            this.spikeCooldownMs = 200;
            const tile = tileObj as Phaser.Tilemaps.Tile;
            const spikeWorldX = tile.pixelX + 16;
            this.triggerHitstopAndDamage(1, spikeWorldX);
          }
        }
      );
    }

    // Chips Quânticos
    for (const chip of this.levelData.chips) {
      this.physics.add.overlap(this.player, chip, (_p, chipObj) => {
        const c = chipObj as Collectible;
        if (!c.isCollected) {
          const gained = c.collect();
          this.collectedChips += gained;
          EventBus.emit(GameEvents.LEVEL_CHIP_COLLECTED, {
            collected: this.collectedChips,
            required: this.requiredChips,
          });
        }
      });
    }

    // Checkpoints
    for (const cp of this.levelData.checkpoints) {
      this.physics.add.overlap(this.player, cp, (_p, cpObj) => {
        const checkpoint = cpObj as Checkpoint;
        checkpoint.activate(this.player);
      });
    }

    // Lasers de Contenção
    for (const laser of this.levelData.lasers) {
      this.physics.add.overlap(this.player, laser.hazardZone, () => {
        if (laser.isLethal() && !this.player.isDashing()) {
          this.triggerHitstopAndDamage(1, laser.x);
        }
      });
    }

    // KillZones
    for (const zone of this.levelData.killZones) {
      this.physics.add.overlap(this.player, zone, () => {
        this.player.killInstant();
      });
    }
  }

  private triggerHitstopAndDamage(amount: number, sourceX: number): void {
    this.physics.world.pause();
    this.time.delayedCall(PHYSICS_CONFIG.HITSTOP_MS, () => {
      if (this.physics && this.physics.world) {
        this.physics.world.resume();
      }
      this.player.takeDamage(amount, sourceX);
    });
  }

  private setupShortcuts(): void {
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard?.on('keydown-P', () => this.togglePause());
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.levelFinished) {
        AudioManager.playSwitch();
        this.scene.restart({ levelKey: this.currentLevelKey });
      }
    });
  }

  public togglePause(): void {
    if (this.levelFinished) return;
    if (!this.scene.isActive('PauseScene')) {
      this.scene.pause('GameScene');
      this.scene.launch('PauseScene', { levelKey: this.currentLevelKey });
    }
  }

  public update(time: number, delta: number): void {
    if (this.levelFinished) return;

    this.elapsedMs += delta;
    this.spikeCooldownMs = Math.max(0, this.spikeCooldownMs - delta);

    for (const platform of this.levelData.movingPlatforms) {
      platform.updatePlatform(delta);
    }

    for (const fp of this.levelData.fallingPlatforms) {
      fp.updateFallingPlatform(delta);
    }

    for (const tramp of this.levelData.trampolines) {
      tramp.updateTrampoline(delta);
    }

    for (const saw of this.levelData.saws) {
      saw.updateSaw(delta);
    }

    for (const laser of this.levelData.lasers) {
      laser.updateLaser(time, delta);
    }

    for (const panel of this.levelData.panels) {
      panel.checkInteraction(this.player);
    }

    if (this.levelData.coreNode) {
      this.levelData.coreNode.updateCoreState(
        delta,
        this.player,
        this.collectedChips,
        () => this.handleLevelComplete()
      );
    }

    if (this.player.y > this.levelData.map.heightInPixels + 48) {
      this.player.killInstant();
    }
  }

  private handleLevelComplete(): void {
    if (this.levelFinished) return;
    this.levelFinished = true;

    this.player.playTeleportEffect(this.player.x, this.player.y, 'disappear');
    this.player.setVisible(false);

    const meta = LEVELS_CONFIG[this.currentLevelKey];
    const finalTimeMs = Math.round(this.elapsedMs);
    const rank = calculateLevelRank(this.currentLevelKey, finalTimeMs, this.deathsCount);

    if (meta.unlocksUpgrade) {
      SaveManager.unlockUpgrade(meta.unlocksUpgrade);
    }

    const isNewRecord = SaveManager.recordLevelCompletion(
      this.currentLevelKey,
      finalTimeMs,
      rank,
      meta.nextLevel
    );

    EventBus.emit(GameEvents.LEVEL_COMPLETED, {
      levelKey: this.currentLevelKey,
      timeMs: finalTimeMs,
      deaths: this.deathsCount,
      collectedChips: this.collectedChips,
      requiredChips: this.requiredChips,
      rank,
    });

    this.cameras.main.fadeOut(380, 20, 13, 8);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop('UIScene');
      this.scene.start('EndScene', {
        levelKey: this.currentLevelKey,
        timeMs: finalTimeMs,
        deaths: this.deathsCount,
        collectedChips: this.collectedChips,
        requiredChips: this.requiredChips,
        isNewRecord,
        rank,
      });
    });
  }
}
