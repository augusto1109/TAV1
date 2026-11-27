import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#140d08');
    this.scene.start('PreloadScene');
  }
}
