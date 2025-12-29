import Phaser from 'phaser';
import { CONFIG } from './config.js';

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  create(data) {
    const level = data.level || 1;
    const problemsSolved = data.problemsSolved || 0;
    const totalProblems = data.totalProblems || 0;
    const score = data.score || 0;
    const nextLevel = level + 1;
    const hasNextLevel = CONFIG.LEVELS[nextLevel] !== undefined;
    
    // Calculate accuracy
    const accuracy = totalProblems > 0 ? Math.round((problemsSolved / totalProblems) * 100) : 0;
    
    // Background - brick wall
    const bg = this.add.image(960, 540, 'brickWall');
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    
    // Dark overlay
    const overlay = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0x000000, 0.6);
    
    // Create confetti particles in background
    this.createConfettiBackground();
    
    // Modal container background
    const modalBg = this.add.rectangle(960, 540, 900, 700, 0xFFFFFF);
    modalBg.setStrokeStyle(12, 0xFFD700);
    
    // Level complete title
    const levelText = this.add.text(960, 240, `🎉 Level ${level} Complete! 🎉`, {
      fontFamily: 'Arial Black',
      fontSize: '72px',
      color: '#FFD700',
      stroke: '#FF4500',
      strokeThickness: 8
    });
    levelText.setOrigin(0.5);
    
    // Animate title
    this.tweens.add({
      targets: levelText,
      scale: 1.05,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Three gold stars
    const starY = 340;
    const starSpacing = 120;
    
    for (let i = 0; i < 3; i++) {
      const star = this.add.text(960 + (i - 1) * starSpacing, starY, '⭐', {
        fontSize: '80px'
      });
      star.setOrigin(0.5);
      star.setAlpha(0);
      star.setScale(0);
      
      // Animate stars appearing one by one
      this.tweens.add({
        targets: star,
        alpha: 1,
        scale: 1.2,
        duration: 400,
        delay: 300 + (i * 200),
        ease: 'Back.easeOut',
        onComplete: () => {
          // Slight bounce
          this.tweens.add({
            targets: star,
            scale: 1,
            duration: 200,
            ease: 'Bounce.easeOut'
          });
        }
      });
    }
    
    // Stats section
    const statsY = 480;
    const lineHeight = 60;
    
    const problemsText = this.add.text(960, statsY, `Problems Solved: ${problemsSolved}/${totalProblems}`, {
      fontFamily: 'Arial',
      fontSize: '42px',
      color: '#333333',
      fontStyle: 'bold'
    });
    problemsText.setOrigin(0.5);
    
    const accuracyText = this.add.text(960, statsY + lineHeight, `Accuracy: ${accuracy}%`, {
      fontFamily: 'Arial',
      fontSize: '42px',
      color: '#333333',
      fontStyle: 'bold'
    });
    accuracyText.setOrigin(0.5);
    
    const scoreText = this.add.text(960, statsY + lineHeight * 2, `Score: ${score}`, {
      fontFamily: 'Arial',
      fontSize: '42px',
      color: '#333333',
      fontStyle: 'bold'
    });
    scoreText.setOrigin(0.5);
    
    // Continue button
    if (hasNextLevel) {
      // Show "Next:" preview text
      const nextLevelConfig = CONFIG.LEVELS[nextLevel];
      const nextTheme = nextLevelConfig.themeName;
      
      const nextText = this.add.text(960, 660, `Next: ${nextTheme}!`, {
        fontFamily: 'Arial',
        fontSize: '36px',
        color: '#666666',
        fontStyle: 'italic'
      });
      nextText.setOrigin(0.5);
      
      const buttonBg = this.add.rectangle(960, 750, 500, 100, 0xFFD700);
      buttonBg.setStrokeStyle(8, 0xFF4500);
      
      const buttonText = this.add.text(960, 750, `Continue →`, {
        fontFamily: 'Arial Black',
        fontSize: '42px',
        color: '#333333'
      });
      buttonText.setOrigin(0.5);
      
      buttonBg.setInteractive({ useHandCursor: true });
      buttonText.setInteractive({ useHandCursor: true });
      
      buttonBg.on('pointerover', () => {
        buttonBg.setFillStyle(0xFFA500);
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scale: 1.05,
          duration: 200,
          ease: 'Back.easeOut'
        });
      });
      
      buttonBg.on('pointerout', () => {
        buttonBg.setFillStyle(0xFFD700);
        this.tweens.add({
          targets: [buttonBg, buttonText],
          scale: 1,
          duration: 200,
          ease: 'Back.easeOut'
        });
      });
      
      const continueToNextLevel = () => {
        // Go to transition scene instead of directly to next level
        this.scene.start('TransitionScene', { 
          fromLevel: level, 
          toLevel: nextLevel, 
          totalScore: score 
        });
      };
      
      buttonBg.on('pointerdown', continueToNextLevel);
      buttonText.on('pointerdown', continueToNextLevel);
      
      // Button pulse animation
      this.tweens.add({
        targets: [buttonBg, buttonText],
        y: '+=8',
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      // Level 3 complete - GO TO BOSS BATTLE!
      const bossWarning = this.add.text(960, 680, '⚠️ BOSS APPROACHING! ⚠️', {
        fontFamily: 'Arial Black',
        fontSize: '42px',
        color: '#FF0000',
        stroke: '#FFFFFF',
        strokeThickness: 6
      });
      bossWarning.setOrigin(0.5);
      
      this.tweens.add({
        targets: bossWarning,
        scale: 1.15,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Boss battle button
      const bossBg = this.add.rectangle(960, 780, 450, 100, 0xFF0000);
      bossBg.setStrokeStyle(8, 0xFFD700);
      
      const bossText = this.add.text(960, 780, '⚔️ FIGHT BOSS ⚔️', {
        fontFamily: 'Arial Black',
        fontSize: '42px',
        color: '#FFFFFF'
      });
      bossText.setOrigin(0.5);
      
      bossBg.setInteractive({ useHandCursor: true });
      bossText.setInteractive({ useHandCursor: true });
      
      bossBg.on('pointerover', () => {
        bossBg.setFillStyle(0xFF4500);
        this.tweens.add({
          targets: [bossBg, bossText],
          scale: 1.08,
          duration: 200,
          ease: 'Back.easeOut'
        });
      });
      
      bossBg.on('pointerout', () => {
        bossBg.setFillStyle(0xFF0000);
        this.tweens.add({
          targets: [bossBg, bossText],
          scale: 1,
          duration: 200,
          ease: 'Back.easeOut'
        });
      });
      
      const goToBoss = () => {
        this.scene.start('BossScene', { score: score });
      };
      
      bossBg.on('pointerdown', goToBoss);
      bossText.on('pointerdown', goToBoss);
      
      // Button pulse
      this.tweens.add({
        targets: [bossBg, bossText],
        y: '+=10',
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }
  
  createConfettiBackground() {
    const colors = [0xFFD700, 0xFF6347, 0x00FF00, 0xFF1493, 0x00BFFF, 0xFFA500];
    
    // Create falling confetti
    for (let i = 0; i < 50; i++) {
      const x = Phaser.Math.Between(200, 1720);
      const y = Phaser.Math.Between(-200, -50);
      const color = colors[i % colors.length];
      
      const confetti = this.add.circle(x, y, 10, color);
      
      this.tweens.add({
        targets: confetti,
        y: 1200,
        x: x + Phaser.Math.Between(-100, 100),
        angle: Phaser.Math.Between(0, 720),
        duration: Phaser.Math.Between(3000, 5000),
        delay: i * 50,
        ease: 'Linear',
        onComplete: () => confetti.destroy()
      });
    }
  }
  
  preload() {
    this.load.image('brickWall', CONFIG.ASSETS.BRICK_WALL);
  }
}
