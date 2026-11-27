import Phaser from 'phaser';
import { UpgradeType } from '../config/levelsConfig';
import { BreakableBox } from '../entities/BreakableBox';
import { Checkpoint } from '../entities/Checkpoint';
import { Collectible } from '../entities/Collectible';
import { CoreNode } from '../entities/CoreNode';
import { FallingPlatform } from '../entities/FallingPlatform';
import { InteractivePanel } from '../entities/InteractivePanel';
import { LaserHazard } from '../entities/LaserHazard';
import { MovingPlatform } from '../entities/MovingPlatform';
import { SawDrone } from '../entities/SawDrone';
import { Trampoline } from '../entities/Trampoline';
import { UpgradeModule } from '../entities/UpgradeModule';
import { getTiledProp, TiledRawObject } from '../types/tiled.d';

export interface LoadedLevelData {
  map: Phaser.Tilemaps.Tilemap;
  groundLayer: Phaser.Tilemaps.TilemapLayer;
  slipperyLayer: Phaser.Tilemaps.TilemapLayer | null;
  onewayLayer: Phaser.Tilemaps.TilemapLayer | null;
  hazardsLayer: Phaser.Tilemaps.TilemapLayer | null;
  playerSpawn: { x: number; y: number };
  chips: Collectible[];
  panels: InteractivePanel[];
  movingPlatforms: MovingPlatform[];
  lasers: LaserHazard[];
  checkpoints: Checkpoint[];
  killZones: Phaser.GameObjects.Zone[];
  trampolines: Trampoline[];
  saws: SawDrone[];
  fallingPlatforms: FallingPlatform[];
  breakableBoxes: BreakableBox[];
  upgradeModules: UpgradeModule[];
  coreNode: CoreNode | null;
  requiredChips: number;
}

export class LevelLoader {
  public static build(
    scene: Phaser.Scene,
    mapKey: string,
    defaultRequiredChips: number,
    defaultNextLevel: string | null
  ): LoadedLevelData {
    const map = scene.make.tilemap({ key: mapKey });
    const tileset = map.addTilesetImage('wood_tech_tileset', 'wood_tech_tileset', 32, 32, 0, 0);

    if (!tileset) {
      throw new Error(`Tileset 'wood_tech_tileset' não encontrado ao carregar mapa ${mapKey}`);
    }

    const decorLayer = map.getLayer('decor')
      ? map.createLayer('decor', tileset, 0, 0)
      : null;
    if (decorLayer) {
      decorLayer.setDepth(5);
    }

    const groundLayer = map.createLayer('ground', tileset, 0, 0);
    if (!groundLayer) {
      throw new Error(`Camada obrigatória 'ground' ausente no mapa ${mapKey}`);
    }
    groundLayer.setDepth(10);
    groundLayer.setCollisionByProperty({ collides: true });
    groundLayer.setCollisionByExclusion([-1, 0]);

    const slipperyLayer = map.getLayer('slippery')
      ? map.createLayer('slippery', tileset, 0, 0)
      : null;
    if (slipperyLayer) {
      slipperyLayer.setDepth(10);
      slipperyLayer.setCollisionByExclusion([-1, 0]);
    }

    const onewayLayer = map.getLayer('oneway')
      ? map.createLayer('oneway', tileset, 0, 0)
      : null;
    if (onewayLayer) {
      onewayLayer.setDepth(10);
      onewayLayer.setCollisionByExclusion([-1, 0]);
      onewayLayer.forEachTile((tile) => {
        if (tile.index > 0) {
          tile.setCollision(false, false, true, false);
        }
      });
    }

    const hazardsLayer = map.getLayer('hazards')
      ? map.createLayer('hazards', tileset, 0, 0)
      : null;
    if (hazardsLayer) {
      hazardsLayer.setDepth(11);
      hazardsLayer.setCollisionByExclusion([-1, 0]);
    }

    const objectLayer = map.getObjectLayer('objects');
    const rawObjects = (objectLayer?.objects ?? []) as unknown as TiledRawObject[];

    let playerSpawn = { x: 96, y: 380 };
    const chips: Collectible[] = [];
    const panels: InteractivePanel[] = [];
    const movingPlatforms: MovingPlatform[] = [];
    const lasers: LaserHazard[] = [];
    const checkpoints: Checkpoint[] = [];
    const killZones: Phaser.GameObjects.Zone[] = [];
    const trampolines: Trampoline[] = [];
    const saws: SawDrone[] = [];
    const fallingPlatforms: FallingPlatform[] = [];
    const breakableBoxes: BreakableBox[] = [];
    const upgradeModules: UpgradeModule[] = [];
    let coreNode: CoreNode | null = null;
    let requiredChips = defaultRequiredChips;

    for (const obj of rawObjects) {
      const objClass = (obj.type || obj.class || obj.name || '').trim();

      switch (objClass) {
        case 'PlayerSpawn': {
          playerSpawn = { x: obj.x, y: obj.y };
          break;
        }
        case 'Chip': {
          const val = Number(getTiledProp(obj, 'value', 1));
          chips.push(new Collectible(scene, obj.x, obj.y, val));
          break;
        }
        case 'Panel': {
          const targetId = String(getTiledProp(obj, 'targetId', 'mech_01'));
          const oneShot = Boolean(getTiledProp(obj, 'oneShot', true));
          panels.push(new InteractivePanel(scene, obj.x, obj.y, targetId, oneShot));
          break;
        }
        case 'MovingPlatform': {
          const id = String(getTiledProp(obj, 'id', 'plat_01'));
          const active = Boolean(getTiledProp(obj, 'active', true));
          const moveX = Number(getTiledProp(obj, 'moveX', 0));
          const moveY = Number(getTiledProp(obj, 'moveY', 0));
          const duration = Number(getTiledProp(obj, 'duration', 2000));
          movingPlatforms.push(
            new MovingPlatform(scene, obj.x, obj.y, id, active, moveX, moveY, duration)
          );
          break;
        }
        case 'Laser': {
          const id = String(getTiledProp(obj, 'id', ''));
          const orientation =
            String(getTiledProp(obj, 'orientation', 'vertical')) === 'horizontal'
              ? 'horizontal'
              : 'vertical';
          const activeTime = Number(getTiledProp(obj, 'activeTime', 2000));
          const inactiveTime = Number(getTiledProp(obj, 'inactiveTime', 2000));
          const alwaysOn = Boolean(getTiledProp(obj, 'alwaysOn', false));
          const w = obj.width && obj.width > 0 ? obj.width : orientation === 'vertical' ? 16 : 96;
          const h = obj.height && obj.height > 0 ? obj.height : orientation === 'vertical' ? 96 : 16;
          lasers.push(
            new LaserHazard(
              scene,
              obj.x,
              obj.y,
              w,
              h,
              id,
              orientation,
              activeTime,
              inactiveTime,
              alwaysOn
            )
          );
          break;
        }
        case 'Checkpoint': {
          const id = String(getTiledProp(obj, 'id', `cp_${obj.id}`));
          checkpoints.push(new Checkpoint(scene, obj.x, obj.y, id));
          break;
        }
        case 'KillZone': {
          const w = obj.width ?? 64;
          const h = obj.height ?? 32;
          const zone = scene.add.zone(obj.x + w / 2, obj.y + h / 2, w, h);
          scene.physics.add.existing(zone, true);
          killZones.push(zone);
          break;
        }
        case 'Trampoline': {
          const power = Number(getTiledProp(obj, 'power', 760));
          trampolines.push(new Trampoline(scene, obj.x, obj.y, power));
          break;
        }
        case 'SawDrone': {
          const moveX = Number(getTiledProp(obj, 'moveX', 128));
          const moveY = Number(getTiledProp(obj, 'moveY', 0));
          const duration = Number(getTiledProp(obj, 'duration', 1800));
          saws.push(new SawDrone(scene, obj.x, obj.y, moveX, moveY, duration));
          break;
        }
        case 'FallingPlatform': {
          fallingPlatforms.push(new FallingPlatform(scene, obj.x, obj.y));
          break;
        }
        case 'BreakableBox': {
          breakableBoxes.push(new BreakableBox(scene, obj.x, obj.y));
          break;
        }
        case 'UpgradeModule': {
          const upg = String(getTiledProp(obj, 'upgrade', 'dash')) as UpgradeType;
          upgradeModules.push(new UpgradeModule(scene, obj.x, obj.y, upg));
          break;
        }
        case 'CoreNode': {
          const req = Number(getTiledProp(obj, 'requiredChips', defaultRequiredChips));
          const next = String(getTiledProp(obj, 'nextLevel', defaultNextLevel ?? ''));
          requiredChips = req;
          coreNode = new CoreNode(
            scene,
            obj.x,
            obj.y,
            req,
            next.length > 0 ? next : defaultNextLevel
          );
          break;
        }
        default:
          break;
      }
    }

    return {
      map,
      groundLayer,
      slipperyLayer,
      onewayLayer,
      hazardsLayer,
      playerSpawn,
      chips,
      panels,
      movingPlatforms,
      lasers,
      checkpoints,
      killZones,
      trampolines,
      saws,
      fallingPlatforms,
      breakableBoxes,
      upgradeModules,
      coreNode,
      requiredChips,
    };
  }
}
