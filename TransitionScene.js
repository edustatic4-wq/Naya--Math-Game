import Phaser from 'phaser';
import { CONFIG } from './config.js';

export class TransitionScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TransitionScene' });
  }
  
  init(data) {
    this.fromLevel = data.fromLevel;
    this.toLevel = data.toLevel;
    this.totalScore = data.totalScore;
  }

  create() {
    if (this.toLevel === 2) {
      this.createLevel1To2Transition();
    } else if (this.toLevel === 3) {
      this.createLevel2To3Transition();
    }
  }
  
  createLevel1To2Transition() {
    // Start with backyard background
    const bg = this.add.image(960, 540, 'background');
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    
    // Chef in current outfit
    const chef = this.add.image(960, 600, 'chef');
    chef.setScale(0.65);
    chef.setDepth(10);
    
    // Fade to black overlay
    const blackOverlay = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0x000000, 0);
    blackOverlay.setDepth(20);
    
    // Day to night transition - darken the background
    this.tweens.add({
      targets: [bg, chef],
      alpha: 0.3,
      duration: 2000,
      ease: 'Sine.easeInOut'
    });
    
    // Fade to black
    this.tweens.add({
      targets: blackOverlay,
      alpha: 0.9,
      duration: 2000,
      ease: 'Sine.easeInOut',
      delay: 500,
      onComplete: () => {
        // Show transition text
        const transitionText = this.add.text(960, 400, 'Next Stop:', {
          fontFamily: 'Arial Black',
          fontSize: '72px',
          color: '#FFD700'
        });
        transitionText.setOrigin(0.5);
        transitionText.setDepth(30);
        transitionText.setAlpha(0);
        
        const locationText = this.add.text(960, 500, 'Italian Restaurant! 🍝', {
          fontFamily: 'Arial Black',
          fontSize: '92px',
          color: '#FF6347'
        });
        locationText.setOrigin(0.5);
        locationText.setDepth(30);
        locationText.setAlpha(0);
        locationText.setScale(0.8);
        
        // Animate text in
        this.tweens.add({
          targets: transitionText,
          alpha: 1,
          y: 380,
          duration: 800,
          ease: 'Back.easeOut'
        });
        
        this.tweens.add({
          targets: locationText,
          alpha: 1,
          scale: 1,
          duration: 1000,
          delay: 300,
          ease: 'Back.easeOut'
        });
        
        // Chef outfit change animation
        this.time.delayedCall(1500, () => {
          chef.setAlpha(1);
          chef.setY(700);
          chef.setDepth(30);
          
          // Spin animation for outfit change
          this.tweens.add({
            targets: chef,
            angle: 720,
            scaleX: 0.6,
            scaleY: 0.6,
            duration: 1000,
            ease: 'Cubic.easeInOut'
          });
          
          // Stars sparkle during transformation
          this.createSparkles(chef.x, chef.y);
        });
        
        // Fade out and go to next level
        this.time.delayedCall(4000, () => {
          this.cameras.main.fadeOut(1000, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('GameScene', { 
              level: this.toLevel, 
              totalScore: this.totalScore 
            });
          });
        });
      }
    });
  }
  
  createLevel2To3Transition() {
    // Start with restaurant background
    const bg = this.add.image(960, 540, 'background');
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    
    // Chef
    const chef = this.add.image(960, 800, 'chef');
    chef.setScale(0.65);
    chef.setDepth(10);
    
    // Create Earth (scaled down restaurant background)
    const earth = this.add.image(960, 900, 'background');
    earth.setDisplaySize(400, 400);
    earth.setAlpha(0);
    earth.setDepth(5);
    
    // Create rocket
    const rocketBody = this.add.rectangle(960, 800, 80, 160, 0xFF4500);
    rocketBody.setDepth(11);
    
    const rocketTop = this.add.triangle(960, 720, 0, 80, 40, 0, 80, 80, 0xFF6347);
    rocketTop.setDepth(11);
    
    const rocketWindow = this.add.circle(960, 780, 25, 0x87CEEB);
    rocketWindow.setDepth(12);
    
    const rocketFin1 = this.add.triangle(900, 880, 0, 0, 50, 40, 0, 40, 0xDC143C);
    rocketFin1.setDepth(10);
    
    const rocketFin2 = this.add.triangle(1020, 880, 50, 0, 0, 40, 50, 40, 0xDC143C);
    rocketFin2.setDepth(10);
    
    const rocket = [rocketBody, rocketTop, rocketWindow, rocketFin1, rocketFin2];
    rocket.forEach(part => part.setAlpha(0));
    
    // Rocket appears around chef
    this.tweens.add({
      targets: rocket,
      alpha: 1,
      duration: 800,
      ease: 'Sine.easeIn',
      onComplete: () => {
        // Countdown
        const countdownText = this.add.text(960, 300, '3', {
          fontFamily: 'Arial Black',
          fontSize: '180px',
          color: '#FFD700',
          stroke: '#000000',
          strokeThickness: 10
        });
        countdownText.setOrigin(0.5);
        countdownText.setDepth(30);
        
        let count = 3;
        const countdownInterval = setInterval(() => {
          count--;
          if (count > 0) {
            countdownText.setText(count.toString());
            this.tweens.add({
              targets: countdownText,
              scale: 1.3,
              duration: 200,
              yoyo: true,
              ease: 'Back.easeOut'
            });
          } else {
            countdownText.setText('BLAST OFF! 🚀');
            countdownText.setFontSize('120px');
            this.tweens.add({
              targets: countdownText,
              scale: 1.5,
              alpha: 0,
              y: 200,
              duration: 1000,
              ease: 'Cubic.easeOut'
            });
            clearInterval(countdownInterval);
            
            // Launch!
            this.launchRocket(rocket, chef, bg, earth);
          }
        }, 1000);
      }
    });
  }
  
  launchRocket(rocket, chef, bg, earth) {
    // Create fire particles for rocket
    const createFire = () => {
      for (let i = 0; i < 3; i++) {
        const fire = this.add.circle(
          960 + Phaser.Math.Between(-20, 20), 
          960 + Phaser.Math.Between(0, 20), 
          Phaser.Math.Between(15, 30), 
          Phaser.Math.FloatBetween(0, 1) > 0.5 ? 0xFF4500 : 0xFFD700
        );
        fire.setDepth(9);
        fire.setAlpha(0.8);
        
        this.tweens.add({
          targets: fire,
          y: fire.y + 100,
          alpha: 0,
          scale: 0.3,
          duration: 500,
          ease: 'Cubic.easeOut',
          onComplete: () => fire.destroy()
        });
      }
    };
    
    // Continuous fire during launch
    const fireInterval = setInterval(() => {
      createFire();
    }, 100);
    
    // Shake effect
    this.cameras.main.shake(2000, 0.01);
    
    // Launch animation
    this.tweens.add({
      targets: [...rocket, chef],
      y: '-=1200',
      duration: 2000,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        clearInterval(fireInterval);
        
        // Transition to space
        this.createSpaceTransition(earth);
      }
    });
    
    // Background fades to space
    this.tweens.add({
      targets: bg,
      alpha: 0,
      duration: 1500,
      ease: 'Sine.easeInOut'
    });
  }
  
  createSpaceTransition(earth) {
    // Black space background
    const spaceBackground = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0x000000);
    spaceBackground.setDepth(0);
    
    // Create stars
    for (let i = 0; i < 150; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, CONFIG.WIDTH),
        Phaser.Math.Between(0, CONFIG.HEIGHT),
        Phaser.Math.Between(1, 3),
        0xFFFFFF
      );
      star.setDepth(1);
      star.setAlpha(Phaser.Math.FloatBetween(0.3, 1));
      
      // Twinkling
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.2, 1),
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    
    // Earth appears and shrinks
    earth.setAlpha(1);
    earth.setY(540);
    earth.setDepth(2);
    
    this.tweens.add({
      targets: earth,
      scale: 0.2,
      y: 900,
      duration: 2000,
      ease: 'Sine.easeOut'
    });
    
    // Show space station text
    const spaceText = this.add.text(960, 400, 'Welcome to the', {
      fontFamily: 'Arial Black',
      fontSize: '64px',
      color: '#00FFFF'
    });
    spaceText.setOrigin(0.5);
    spaceText.setDepth(30);
    spaceText.setAlpha(0);
    
    const stationText = this.add.text(960, 500, 'SPACE STATION! 🛸', {
      fontFamily: 'Arial Black',
      fontSize: '96px',
      color: '#FFD700',
      stroke: '#FF00FF',
      strokeThickness: 8
    });
    stationText.setOrigin(0.5);
    stationText.setDepth(30);
    stationText.setAlpha(0);
    
    this.tweens.add({
      targets: spaceText,
      alpha: 1,
      duration: 1000,
      ease: 'Sine.easeIn'
    });
    
    this.tweens.add({
      targets: stationText,
      alpha: 1,
      scale: 1.2,
      duration: 1200,
      delay: 500,
      ease: 'Back.easeOut'
    });
    
    // Fade out and start level 3
    this.time.delayedCall(4000, () => {
      this.cameras.main.fadeOut(1000, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene', { 
          level: this.toLevel, 
          totalScore: this.totalScore 
        });
      });
    });
  }
  
  createSparkles(x, y) {
    const colors = [0xFFD700, 0xFF69B4, 0x00FFFF, 0xFF00FF];
    
    for (let i = 0; i < 20; i++) {
      const sparkle = this.add.star(
        x + Phaser.Math.Between(-80, 80),
        y + Phaser.Math.Between(-80, 80),
        5,
        Phaser.Math.Between(8, 15),
        Phaser.Math.Between(4, 8),
        colors[i % colors.length]
      );
      sparkle.setDepth(25);
      sparkle.setAlpha(1);
      
      this.tweens.add({
        targets: sparkle,
        alpha: 0,
        scale: 0,
        angle: 360,
        duration: 1000,
        ease: 'Cubic.easeOut',
        onComplete: () => sparkle.destroy()
      });
    }
  }
  
  preload() {
    // Load the background from the level we're coming from
    const fromLevelConfig = CONFIG.LEVELS[this.fromLevel];
    this.load.image('background', fromLevelConfig.background);
    this.load.image('chef', CONFIG.ASSETS.CHEF);
  }
}
