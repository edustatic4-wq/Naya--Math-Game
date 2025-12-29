import Phaser from 'phaser';
import { CONFIG } from './config.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  preload() {
    this.load.image('brickWall', CONFIG.ASSETS.BRICK_WALL);
    this.load.image('chef', CONFIG.ASSETS.CHEF);
  }

  create(data) {
    const score = data.score || 0;
    const level = data.level || 1;
    
    // Background - brick wall
    const bg = this.add.image(960, 540, 'brickWall');
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    
    // Dark overlay
    const overlay = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0x000000, 0.5);
    
    // Game over text
    const gameOverText = this.add.text(960, 250, 'No More Lives! 😢', {
      fontFamily: 'Arial Black',
      fontSize: '96px',
      color: '#FF4500',
      stroke: '#FFFFFF',
      strokeThickness: 10,
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: '#000000',
        blur: 10,
        fill: true
      }
    });
    gameOverText.setOrigin(0.5);
    
    // Level info
    const levelInfo = this.add.text(960, 370, `Failed on Level ${level}`, {
      fontFamily: 'Arial',
      fontSize: '42px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    levelInfo.setOrigin(0.5);
    
    // Animate game over text
    this.tweens.add({
      targets: gameOverText,
      scale: 1.05,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Chef looking sad
    const chef = this.add.image(960, 540, 'chef');
    chef.setScale(0.65);
    chef.setAlpha(0.9);
    
    this.tweens.add({
      targets: chef,
      y: '+=15',
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Message
    const message = this.add.text(960, 720, 'Keep practicing your math skills!', {
      fontFamily: 'Arial',
      fontSize: '42px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    });
    message.setOrigin(0.5);
    
    // Score display
    const scoreText = this.add.text(960, 810, `Final Score: ${score} ⭐`, {
      fontFamily: 'Arial Black',
      fontSize: '56px',
      color: '#FFD700',
      stroke: '#FF4500',
      strokeThickness: 6
    });
    scoreText.setOrigin(0.5);
    
    // Try again button
    const buttonBg = this.add.rectangle(760, 950, 350, 100, 0xFF6347);
    buttonBg.setStrokeStyle(6, 0xFFFFFF);
    
    const buttonText = this.add.text(760, 950, 'TRY AGAIN', {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#FFFFFF'
    });
    buttonText.setOrigin(0.5);
    
    buttonBg.setInteractive({ useHandCursor: true });
    buttonText.setInteractive({ useHandCursor: true });
    
    buttonBg.on('pointerover', () => {
      buttonBg.setFillStyle(0xFF7F50);
      this.tweens.add({
        targets: [buttonBg, buttonText],
        scale: 1.05,
        duration: 200,
        ease: 'Back.easeOut'
      });
    });
    
    buttonBg.on('pointerout', () => {
      buttonBg.setFillStyle(0xFF6347);
      this.tweens.add({
        targets: [buttonBg, buttonText],
        scale: 1,
        duration: 200,
        ease: 'Back.easeOut'
      });
    });
    
    const tryAgain = () => {
      this.scene.start('GameScene');
    };
    
    buttonBg.on('pointerdown', tryAgain);
    buttonText.on('pointerdown', tryAgain);
    
    // Menu button
    const menuBg = this.add.rectangle(1160, 950, 350, 100, 0x8B4513);
    menuBg.setStrokeStyle(6, 0xFFFFFF);
    
    const menuText = this.add.text(1160, 950, 'MAIN MENU', {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#FFFFFF'
    });
    menuText.setOrigin(0.5);
    
    menuBg.setInteractive({ useHandCursor: true });
    menuText.setInteractive({ useHandCursor: true });
    
    menuBg.on('pointerover', () => {
      menuBg.setFillStyle(0xA0522D);
      this.tweens.add({
        targets: [menuBg, menuText],
        scale: 1.05,
        duration: 200,
        ease: 'Back.easeOut'
      });
    });
    
    menuBg.on('pointerout', () => {
      menuBg.setFillStyle(0x8B4513);
      this.tweens.add({
        targets: [menuBg, menuText],
        scale: 1,
        duration: 200,
        ease: 'Back.easeOut'
      });
    });
    
    const goToMenu = () => {
      this.scene.start('WelcomeScene');
    };
    
    menuBg.on('pointerdown', goToMenu);
    menuText.on('pointerdown', goToMenu);
  }
}
