import { RankGrade, SkinId, UpgradeType } from '../config/levelsConfig';

export interface SaveSettings {
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface SaveData {
  unlockedLevels: string[];
  bestTimes: Record<string, number>;
  bestRanks: Record<string, RankGrade>;
  unlockedUpgrades: UpgradeType[];
  selectedSkin: SkinId;
  settings: SaveSettings;
}

const SAVE_KEY = 'bioligne_save_v1';

const RANK_WEIGHT: Record<RankGrade, number> = {
  S: 4,
  A: 3,
  B: 2,
  C: 1,
};

const DEFAULT_SAVE: SaveData = {
  unlockedLevels: ['level_01'],
  bestTimes: {},
  bestRanks: {},
  unlockedUpgrades: [],
  selectedSkin: 'mask',
  settings: {
    bgmVolume: 0.45,
    sfxVolume: 0.7,
    muted: false,
  },
};

class SaveManagerClass {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        return structuredClone(DEFAULT_SAVE);
      }
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return {
        unlockedLevels:
          Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
            ? parsed.unlockedLevels
            : ['level_01'],
        bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
        bestRanks: parsed.bestRanks && typeof parsed.bestRanks === 'object' ? parsed.bestRanks : {},
        unlockedUpgrades: Array.isArray(parsed.unlockedUpgrades) ? parsed.unlockedUpgrades : [],
        selectedSkin: parsed.selectedSkin ?? 'mask',
        settings: {
          bgmVolume: parsed.settings?.bgmVolume ?? DEFAULT_SAVE.settings.bgmVolume,
          sfxVolume: parsed.settings?.sfxVolume ?? DEFAULT_SAVE.settings.sfxVolume,
          muted: parsed.settings?.muted ?? DEFAULT_SAVE.settings.muted,
        },
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  public save(): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors
    }
  }

  public getData(): SaveData {
    return this.data;
  }

  public getSelectedSkin(): SkinId {
    return this.data.selectedSkin ?? 'mask';
  }

  public setSelectedSkin(skin: SkinId): void {
    this.data.selectedSkin = skin;
    this.save();
  }

  public unlockUpgrade(upgrade: UpgradeType): void {
    if (!this.data.unlockedUpgrades.includes(upgrade)) {
      this.data.unlockedUpgrades.push(upgrade);
      this.save();
    }
  }

  public hasUpgrade(upgrade: UpgradeType): boolean {
    return this.data.unlockedUpgrades.includes(upgrade);
  }

  public isLevelUnlocked(levelKey: string): boolean {
    return this.data.unlockedLevels.includes(levelKey);
  }

  public unlockLevel(levelKey: string): void {
    if (!this.data.unlockedLevels.includes(levelKey)) {
      this.data.unlockedLevels.push(levelKey);
      this.save();
    }
  }

  public recordLevelCompletion(
    levelKey: string,
    timeMs: number,
    rank: RankGrade,
    nextLevelKey: string | null
  ): boolean {
    let isNewRecord = false;
    const prevBest = this.data.bestTimes[levelKey];
    if (prevBest === undefined || timeMs < prevBest) {
      this.data.bestTimes[levelKey] = timeMs;
      isNewRecord = true;
    }

    const prevRank = this.data.bestRanks[levelKey];
    if (!prevRank || RANK_WEIGHT[rank] > RANK_WEIGHT[prevRank]) {
      this.data.bestRanks[levelKey] = rank;
    }

    if (nextLevelKey && !this.data.unlockedLevels.includes(nextLevelKey)) {
      this.data.unlockedLevels.push(nextLevelKey);
    }
    this.save();
    return isNewRecord;
  }

  public getBestTime(levelKey: string): number | null {
    return this.data.bestTimes[levelKey] ?? null;
  }

  public getBestRank(levelKey: string): RankGrade | null {
    return this.data.bestRanks[levelKey] ?? null;
  }

  public getSettings(): SaveSettings {
    return this.data.settings;
  }

  public updateSettings(partial: Partial<SaveSettings>): SaveSettings {
    this.data.settings = {
      ...this.data.settings,
      ...partial,
    };
    this.save();
    return this.data.settings;
  }
}

export const SaveManager = new SaveManagerClass();
