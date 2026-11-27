import Phaser from 'phaser';
import { RankGrade, UpgradeType } from '../config/levelsConfig';

export const EventBus = new Phaser.Events.EventEmitter();

export const GameEvents = {
  PLAYER_HEALTH_CHANGED: 'player:healthChanged',
  PLAYER_DASH_UPDATED: 'player:dashUpdated',
  PLAYER_UPGRADE_UNLOCKED: 'player:upgradeUnlocked',
  LEVEL_CHIP_COLLECTED: 'level:chipCollected',
  LEVEL_MECHANISM_ACTIVATED: 'level:mechanismActivated',
  LEVEL_CHECKPOINT_REACHED: 'level:checkpointReached',
  UI_SHOW_TOAST: 'ui:showToast',
  LEVEL_COMPLETED: 'level:completed',
  PLAYER_DIED: 'player:died',
  AUDIO_MUTE_CHANGED: 'audio:muteChanged',
} as const;

export interface HealthChangedPayload {
  current: number;
  max: number;
}

export interface DashUpdatedPayload {
  unlocked: boolean;
  readyRatio: number; // 0..1 (1 = pronto)
  hasDoubleJump: boolean;
  hasWallJump: boolean;
}

export interface UpgradeUnlockedPayload {
  upgrade: UpgradeType;
  title: string;
  description: string;
}

export interface ChipCollectedPayload {
  collected: number;
  required: number;
}

export interface MechanismActivatedPayload {
  targetId: string;
}

export interface CheckpointReachedPayload {
  id: string;
  x: number;
  y: number;
}

export interface ToastPayload {
  message: string;
  color?: string;
  durationMs?: number;
}

export interface LevelCompletedPayload {
  levelKey: string;
  timeMs: number;
  deaths: number;
  collectedChips: number;
  requiredChips: number;
  rank: RankGrade;
}
