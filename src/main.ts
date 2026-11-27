import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig';

const origUpdateText = Phaser.GameObjects.Text.prototype.updateText;
Phaser.GameObjects.Text.prototype.updateText = function (this: Phaser.GameObjects.Text) {
  if (this.style && this.style.resolution < 2) {
    this.style.resolution = 2;
  }
  const res = origUpdateText.call(this);
  if (this.texture) {
    this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
  return res;
};

window.addEventListener('DOMContentLoaded', () => {
  new Phaser.Game(gameConfig);
});
