import Phaser from 'phaser';
import { CONFIG } from './config.js';
import { WelcomeScene } from './WelcomeScene.js';
import { GameScene } from './GameScene.js';
import { LevelCompleteScene } from './LevelCompleteScene.js';
import { TransitionScene } from './TransitionScene.js';
import { BossScene } from './BossScene.js';
import { GameOverScene } from './GameOverScene.js';

const config = {
  type: Phaser.AUTO,
  width: CONFIG.WIDTH,
  height: CONFIG.HEIGHT,
  parent: document.body,
  backgroundColor: '#D2691E',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [WelcomeScene, GameScene, LevelCompleteScene, TransitionScene, BossScene, GameOverScene]
};

const game = new Phaser.Game(config);
