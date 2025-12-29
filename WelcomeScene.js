import Phaser from 'phaser';
import { CONFIG } from './config.js';

export class WelcomeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WelcomeScene' });
  }

  preload() {
    this.load.image('brickWall', CONFIG.ASSETS.BRICK_WALL);
    this.load.image('pizzaOven', CONFIG.ASSETS.PIZZA_OVEN);
    this.load.image('fire', CONFIG.ASSETS.FIRE_FLAMES);
    this.load.image('chef', CONFIG.ASSETS.CHEF);
    this.load.image('pizza', CONFIG.ASSETS.PIZZA_WHOLE);
    this.load.image('customer', CONFIG.ASSETS.CUSTOMER);
    this.load.audio('bgMusic', CONFIG.ASSETS.BACKGROUND_MUSIC);
  }

  create() {
    // Initialize background music (only once)
    if (!CONFIG.backgroundMusic) {
      CONFIG.backgroundMusic = this.sound.add('bgMusic', {
        loop: true,
        volume: 0.5
      });
      
      if (CONFIG.musicEnabled) {
        CONFIG.backgroundMusic.play();
      }
    }
    
    // Background - brick wall
    const bg = this.add.image(960, 540, 'brickWall');
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    
    // Pizza oven
    const oven = this.add.image(280, 650, 'pizzaOven');
    oven.setScale(0.65);
    
    // Fire animation
    const fire = this.add.image(280, 580, 'fire');
    fire.setScale(0.15);
    fire.setAlpha(0.9);
    
    this.tweens.add({
      targets: fire,
      scaleX: 0.18,
      scaleY: 0.16,
      alpha: 0.85,
      duration: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Title
    const title = this.add.text(960, 200, '🍕 Pizza Party Math! 🍕', {
      fontFamily: 'Arial Black',
      fontSize: '96px',
      color: '#FFD700',
      stroke: '#FF4500',
      strokeThickness: 12,
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: '#000000',
        blur: 10,
        fill: true
      }
    });
    title.setOrigin(0.5);
    
    // Animate title
    this.tweens.add({
      targets: title,
      scale: 1.05,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Chef character
    const chef = this.add.image(700, 600, 'chef');
    chef.setScale(0.65);
    
    this.tweens.add({
      targets: chef,
      y: '+=20',
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Customer character
    const customer = this.add.image(1220, 600, 'customer');
    customer.setScale(0.4);
    customer.setFlipX(true);
    
    this.tweens.add({
      targets: customer,
      y: '+=20',
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Animated pizzas
    const pizza1 = this.add.image(500, 420, 'pizza');
    pizza1.setScale(0.3);
    
    const pizza2 = this.add.image(1420, 420, 'pizza');
    pizza2.setScale(0.3);
    
    this.tweens.add({
      targets: pizza1,
      angle: 360,
      duration: 3000,
      repeat: -1,
      ease: 'Linear'
    });
    
    this.tweens.add({
      targets: pizza2,
      angle: -360,
      duration: 3000,
      repeat: -1,
      ease: 'Linear'
    });
    
    // Instructions
    const instructions = this.add.text(960, 760, 'Help the chef serve pizzas with the right answers!', {
      fontFamily: 'Arial',
      fontSize: '36px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#333333',
      strokeThickness: 4
    });
    instructions.setOrigin(0.5);
    
    // Game info
    const info = this.add.text(960, 820, 'Click pizzas to solve math problems • 5 Lives', {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    info.setOrigin(0.5);
    
    // Start button
    const buttonBg = this.add.rectangle(960, 940, 400, 100, 0xFF6347);
    buttonBg.setStrokeStyle(8, 0xFFFFFF);
    
    const buttonText = this.add.text(960, 940, 'START GAME', {
      fontFamily: 'Arial Black',
      fontSize: '48px',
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
    
    const startGame = () => {
      this.scene.start('GameScene', { level: 1, totalScore: 0 });
    };
    
    buttonBg.on('pointerdown', startGame);
    buttonText.on('pointerdown', startGame);
    
    // Button pulse animation
    this.tweens.add({
      targets: [buttonBg, buttonText],
      y: '+=10',
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Music toggle button in top right
    this.createMusicToggle();
  }
  
  createMusicToggle() {
    const btnSize = 60;
    const btnX = CONFIG.WIDTH - 80;
    const btnY = 80;
    
    // Button background
    const musicBg = this.add.circle(btnX, btnY, btnSize / 2, 0xFFD700);
    musicBg.setStrokeStyle(4, 0xFF6347);
    musicBg.setInteractive({ useHandCursor: true });
    musicBg.setDepth(1000);
    
    // Music icon text
    this.musicIcon = this.add.text(btnX, btnY, CONFIG.musicEnabled ? '🔊' : '🔇', {
      fontSize: '40px'
    });
    this.musicIcon.setOrigin(0.5);
    this.musicIcon.setDepth(1001);
    
    // Hover effect
    musicBg.on('pointerover', () => {
      this.tweens.add({
        targets: [musicBg, this.musicIcon],
        scale: 1.1,
        duration: 200,
        ease: 'Back.easeOut'
      });
    });
    
    musicBg.on('pointerout', () => {
      this.tweens.add({
        targets: [musicBg, this.musicIcon],
        scale: 1,
        duration: 200,
        ease: 'Back.easeOut'
      });
    });
    
    // Toggle music on click
    musicBg.on('pointerdown', () => {
      CONFIG.musicEnabled = !CONFIG.musicEnabled;
      
      if (CONFIG.musicEnabled) {
        this.musicIcon.setText('🔊');
        if (CONFIG.backgroundMusic) {
          CONFIG.backgroundMusic.play();
        }
      } else {
        this.musicIcon.setText('🔇');
        if (CONFIG.backgroundMusic) {
          CONFIG.backgroundMusic.pause();
        }
      }
      
      // Pulse animation
      this.tweens.add({
        targets: [musicBg, this.musicIcon],
        scale: 1.3,
        duration: 150,
        yoyo: true,
        ease: 'Back.easeOut'
      });
    });
  }
}
