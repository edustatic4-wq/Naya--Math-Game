import Phaser from 'phaser';
import { CONFIG } from './config.js';

export class BossScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BossScene' });
  }
  
  init(data) {
    this.totalScore = data.score || 0;
    this.lives = 4; // Player starts with 4 lives for boss
    this.bossHP = 5;
    this.currentProblemIndex = 0;
    this.isProcessingAnswer = false;
    
    // Boss problems - ultra hard
    this.bossProblems = [
      { question: '13+7', answer: 20 },
      { question: '20-11', answer: 9 },
      { question: '8+12', answer: 20 },
      { question: '19-14', answer: 5 },
      { question: '15+5', answer: 20 }
    ];
  }
  
  preload() {
    this.load.image('spaceBackground', CONFIG.LEVELS[3].background);
    this.load.image('chef', CONFIG.ASSETS.CHEF);
    this.load.image('pizza', CONFIG.ASSETS.PIZZA_WHOLE);
  }
  
  create() {
    // Space background - darkened for epic atmosphere
    const bg = this.add.image(960, 540, 'spaceBackground');
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    bg.setDepth(0);
    
    // Darken background dramatically
    const overlay = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0x000000, 0.5);
    overlay.setDepth(1);
    
    // Stars background
    for (let i = 0; i < 100; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, CONFIG.WIDTH),
        Phaser.Math.Between(0, CONFIG.HEIGHT),
        Phaser.Math.Between(1, 3),
        0xFFFFFF
      );
      star.setDepth(0.5);
      star.setAlpha(Phaser.Math.FloatBetween(0.3, 0.9));
      
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.1, 1),
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1
      });
    }
    
    // Lightning effects randomly
    this.createLightning();
    
    // Red warning lights flashing
    this.warningLight = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0xFF0000, 0);
    this.warningLight.setDepth(199);
    
    // Flash red warning
    this.tweens.add({
      targets: this.warningLight,
      alpha: 0.3,
      duration: 300,
      yoyo: true,
      repeat: 5,
      ease: 'Sine.easeInOut'
    });
    
    // ⚠️ BOSS APPROACHING warning
    const warningText = this.add.text(960, 540, '⚠️ BOSS APPROACHING! ⚠️', {
      fontFamily: 'Arial Black',
      fontSize: '96px',
      color: '#FF0000',
      stroke: '#FFFFFF',
      strokeThickness: 10
    });
    warningText.setOrigin(0.5);
    warningText.setDepth(200);
    
    this.tweens.add({
      targets: warningText,
      scale: 1.2,
      duration: 400,
      yoyo: true,
      repeat: 4,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.tweens.add({
          targets: warningText,
          alpha: 0,
          duration: 500,
          onComplete: () => warningText.destroy()
        });
      }
    });
    
    // Screen shake and alarm
    this.cameras.main.shake(2000, 0.015);
    
    // Top bar (appears after warning)
    this.time.delayedCall(2500, () => {
      const topBar = this.add.rectangle(960, 60, CONFIG.WIDTH, 120, 0x000000, 0.8);
      topBar.setDepth(100);
      
      const titleText = this.add.text(960, 60, '⚔️ GALACTIC PIZZA EMPEROR ⚔️', {
        fontFamily: 'Arial Black',
        fontSize: '48px',
        color: '#FF0000',
        stroke: '#FFD700',
        strokeThickness: 8
      });
      titleText.setOrigin(0.5);
      titleText.setDepth(101);
      
      this.tweens.add({
        targets: titleText,
        scale: 1.08,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Player lives
      this.livesText = this.add.text(100, 110, `Lives: ${'❤️'.repeat(this.lives)}`, {
        fontFamily: 'Arial',
        fontSize: '32px',
        color: '#FF6B9D'
      });
      this.livesText.setDepth(101);
      
      // Score
      this.scoreText = this.add.text(1820, 110, `Score: ${this.totalScore}`, {
        fontFamily: 'Arial Black',
        fontSize: '32px',
        color: '#FFD700'
      });
      this.scoreText.setOrigin(1, 0);
      this.scoreText.setDepth(101);
      
      // Chef at bottom in space suit
      this.chef = this.add.image(960, 920, 'chef');
      this.chef.setScale(0.5);
      this.chef.setDepth(10);
      
      this.tweens.add({
        targets: this.chef,
        y: '+=10',
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Create Giant Galactic Pizza Emperor Boss
      this.createBoss();
      
      // Wait then show first problem
      this.time.delayedCall(2000, () => {
        this.showBossProblem();
      });
    });
  }
  
  createLightning() {
    // Random lightning strikes in background
    this.time.addEvent({
      delay: Phaser.Math.Between(3000, 6000),
      callback: () => {
        const lightning = this.add.line(
          0, 0,
          Phaser.Math.Between(200, 1720), 0,
          Phaser.Math.Between(200, 1720), Phaser.Math.Between(400, 800),
          0xFFFFFF, 1
        );
        lightning.setLineWidth(5);
        lightning.setDepth(2);
        lightning.setAlpha(0.8);
        
        // Flash
        this.tweens.add({
          targets: lightning,
          alpha: 0,
          duration: 100,
          repeat: 2,
          onComplete: () => lightning.destroy()
        });
        
        this.createLightning();
      },
      callbackScope: this
    });
  }
  
  createBoss() {
    // Giant Galactic Pizza Emperor - massive and imposing
    this.boss = this.add.container(960, 280);
    this.boss.setDepth(50);
    this.boss.setScale(0);
    
    // Boss body - giant alien pizza creature
    this.bossBody = this.add.image(0, 0, 'pizza');
    this.bossBody.setScale(1.5);
    this.bossBody.setTint(0xAA00FF); // Purple alien tint
    this.boss.add(this.bossBody);
    
    // Glowing aura
    const aura = this.add.circle(0, 0, 280, 0xFF00FF, 0.2);
    this.boss.add(aura);
    this.bossAura = aura;
    
    this.tweens.add({
      targets: aura,
      scale: 1.2,
      alpha: 0.3,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Glowing eyes - menacing
    const leftEye = this.add.circle(-90, -50, 35, 0xFF0000);
    leftEye.setStrokeStyle(4, 0xFFFF00);
    const leftGlow = this.add.circle(-90, -50, 50, 0xFF0000, 0.3);
    
    const rightEye = this.add.circle(90, -50, 35, 0xFF0000);
    rightEye.setStrokeStyle(4, 0xFFFF00);
    const rightGlow = this.add.circle(90, -50, 50, 0xFF0000, 0.3);
    
    this.boss.add([leftGlow, leftEye, rightGlow, rightEye]);
    this.leftEye = leftEye;
    this.rightEye = rightEye;
    
    // Eyes glow animation
    this.tweens.add({
      targets: [leftEye, rightEye],
      scale: 1.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Crown on top
    const crown = this.add.star(0, -180, 5, 30, 60, 0xFFD700);
    crown.setStrokeStyle(3, 0xFF4500);
    this.boss.add(crown);
    
    this.tweens.add({
      targets: crown,
      angle: 10,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Boss mouth (menacing)
    const mouth = this.add.graphics();
    mouth.lineStyle(10, 0x000000, 1);
    mouth.fillStyle(0x8B0000, 1);
    mouth.beginPath();
    mouth.arc(0, 40, 60, 0.15 * Math.PI, 0.85 * Math.PI, false);
    mouth.lineTo(0, 80);
    mouth.closePath();
    mouth.fillPath();
    mouth.strokePath();
    this.boss.add(mouth);
    
    // Tentacles - 6 waving tentacles
    this.tentacles = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x = Math.cos(angle) * 180;
      const y = Math.sin(angle) * 120 + 60;
      
      const tentacle = this.add.ellipse(x, y, 40, 160, 0x8B00FF);
      tentacle.setStrokeStyle(4, 0x000000);
      tentacle.setRotation(angle + Math.PI / 2);
      this.boss.add(tentacle);
      this.tentacles.push(tentacle);
      
      // Wavy tentacle animation
      this.tweens.add({
        targets: tentacle,
        angle: tentacle.angle + Phaser.Math.Between(-20, 20),
        duration: Phaser.Math.Between(800, 1200),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    
    // Boss dramatic entrance - grows from nothing
    this.tweens.add({
      targets: this.boss,
      scale: 1.1,
      duration: 1500,
      ease: 'Back.easeOut',
      onStart: () => {
        this.cameras.main.shake(1000, 0.012);
      }
    });
    
    // Boss idle breathing animation
    this.tweens.add({
      targets: this.boss,
      scaleX: 1.15,
      scaleY: 1.05,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      delay: 1500,
      ease: 'Sine.easeInOut'
    });
    
    // HP Bar background
    const hpBarBg = this.add.rectangle(960, 180, 400, 50, 0x333333);
    hpBarBg.setStrokeStyle(4, 0xFFFFFF);
    hpBarBg.setDepth(60);
    
    // HP Hearts
    this.hpHearts = [];
    for (let i = 0; i < 5; i++) {
      const heart = this.add.text(800 + i * 70, 180, '❤️', {
        fontSize: '48px'
      });
      heart.setOrigin(0.5);
      heart.setDepth(61);
      this.hpHearts.push(heart);
    }
    
    // Boss name plate
    const nameText = this.add.text(960, 220, 'PIZZA MONSTER', {
      fontFamily: 'Arial Black',
      fontSize: '36px',
      color: '#FF0000',
      stroke: '#000000',
      strokeThickness: 6
    });
    nameText.setOrigin(0.5);
    nameText.setDepth(61);
  }
  
  showBossProblem() {
    if (this.currentProblemIndex >= this.bossProblems.length) {
      // All problems answered - shouldn't happen unless boss is defeated
      return;
    }
    
    const problem = this.bossProblems[this.currentProblemIndex];
    const problemString = `${problem.question}=?`;
    this.correctAnswer = problem.answer;
    
    // Boss speech bubble
    const bubbleWidth = 200;
    const bubbleHeight = 120;
    const bubbleX = 960;
    const bubbleY = 450;
    
    const graphics = this.add.graphics();
    graphics.fillStyle(0xFFFFFF, 1);
    graphics.lineStyle(6, 0xFF0000, 1);
    
    graphics.fillRoundedRect(bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2, bubbleWidth, bubbleHeight, 20);
    graphics.strokeRoundedRect(bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2, bubbleWidth, bubbleHeight, 20);
    
    // Tail pointing up to boss
    const tail = new Phaser.Geom.Triangle(bubbleX - 10, bubbleY - bubbleHeight/2, bubbleX + 10, bubbleY - bubbleHeight/2, bubbleX, bubbleY - bubbleHeight/2 - 30);
    graphics.fillTriangleShape(tail);
    graphics.strokeTriangleShape(tail);
    
    this.speechBubble = graphics;
    this.speechBubble.setDepth(80);
    
    this.problemText = this.add.text(bubbleX, bubbleY, problemString, {
      fontFamily: 'Arial Black',
      fontSize: '52px',
      color: '#FF0000',
      stroke: '#000000',
      strokeThickness: 3
    });
    this.problemText.setOrigin(0.5);
    this.problemText.setDepth(81);
    
    // Animate appearance
    this.speechBubble.setAlpha(0);
    this.speechBubble.setScale(0);
    this.problemText.setAlpha(0);
    this.problemText.setScale(0);
    
    this.tweens.add({
      targets: [this.speechBubble, this.problemText],
      alpha: 1,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.generateAnswerPizzas();
      }
    });
  }
  
  generateAnswerPizzas() {
    const answers = [this.correctAnswer];
    while (answers.length < 4) {
      const wrongAnswer = this.correctAnswer + Phaser.Math.Between(-7, 7);
      if (wrongAnswer >= 0 && wrongAnswer !== this.correctAnswer && !answers.includes(wrongAnswer)) {
        answers.push(wrongAnswer);
      }
    }
    
    Phaser.Utils.Array.Shuffle(answers);
    
    this.pizzas = [];
    this.pizzaGlows = [];
    const spacing = 200;
    const baseX = 600;
    const counterY = 650;
    
    answers.forEach((answer, index) => {
      const targetX = baseX + (index * spacing);
      
      // Glowing effect around pizza
      const glow = this.add.circle(targetX, counterY + 200, 80, 0x00FFFF, 0.3);
      glow.setDepth(29);
      glow.setScale(0);
      this.pizzaGlows.push(glow);
      
      this.tweens.add({
        targets: glow,
        scale: 1,
        alpha: 0.5,
        duration: 400,
        delay: index * 100,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: glow,
            scale: 1.2,
            alpha: 0.3,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      });
      
      const pizza = this.add.image(targetX, counterY + 200, 'pizza');
      pizza.setScale(0);
      pizza.setInteractive({ useHandCursor: true });
      pizza.setDepth(30);
      pizza.setTint(0x00FFFF); // Glowing cyan tint
      
      const numberText = this.add.text(targetX, counterY + 200, answer.toString(), {
        fontFamily: 'Arial Black',
        fontSize: '72px',
        color: '#00FFFF',
        stroke: '#000000',
        strokeThickness: 8,
        shadow: {
          offsetX: 3,
          offsetY: 3,
          color: '#00FFFF',
          blur: 10,
          fill: true
        }
      });
      numberText.setOrigin(0.5);
      numberText.setScale(0);
      numberText.setDepth(100);
      
      // Slide up
      this.tweens.add({
        targets: [pizza, numberText],
        y: counterY,
        scale: pizza === pizza ? 0.25 : 1,
        duration: 400,
        delay: index * 100,
        ease: 'Back.easeOut'
      });
      
      // Hover
      pizza.on('pointerover', () => {
        this.tweens.add({
          targets: [pizza, numberText],
          scale: 0.28,
          duration: 200,
          ease: 'Back.easeOut'
        });
        this.tweens.add({
          targets: numberText,
          scale: 1.12,
          duration: 200,
          ease: 'Back.easeOut'
        });
      });
      
      pizza.on('pointerout', () => {
        this.tweens.add({
          targets: [pizza, numberText],
          scale: 0.25,
          duration: 200,
          ease: 'Back.easeOut'
        });
        this.tweens.add({
          targets: numberText,
          scale: 1,
          duration: 200,
          ease: 'Back.easeOut'
        });
      });
      
      pizza.on('pointerdown', () => {
        this.handlePizzaClick(pizza, numberText, answer);
      });
      
      this.pizzas.push({ pizza, numberText, answer });
    });
  }
  
  handlePizzaClick(pizza, numberText, selectedAnswer) {
    if (this.isProcessingAnswer) return;
    this.isProcessingAnswer = true;
    
    // Disable all pizzas
    this.pizzas.forEach(p => p.pizza.removeInteractive());
    
    // Create laser trail effect
    const laserTrail = this.add.line(
      0, 0,
      pizza.x, pizza.y,
      960, 280,
      0x00FFFF, 1
    );
    laserTrail.setLineWidth(8);
    laserTrail.setDepth(40);
    
    this.tweens.add({
      targets: laserTrail,
      alpha: 0,
      duration: 600,
      onComplete: () => laserTrail.destroy()
    });
    
    // Pizza flies to boss with laser effect
    this.tweens.add({
      targets: [pizza, numberText],
      x: 960,
      y: 280,
      scale: 0.15,
      angle: 720,
      duration: 600,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.checkAnswer(selectedAnswer, pizza, numberText);
      }
    });
  }
  
  checkAnswer(selectedAnswer, pizza, numberText) {
    if (selectedAnswer === this.correctAnswer) {
      // Correct! Hit the boss
      this.totalScore += 20;
      this.scoreText.setText(`Score: ${this.totalScore}`);
      
      // Massive explosion at boss
      this.createExplosion(960, 280);
      
      // Boss flashes red and roars "ZORGHHH!"
      this.tweens.add({
        targets: this.bossBody,
        tint: 0xFF0000,
        duration: 100,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          this.bossBody.setTint(0xAA00FF);
        }
      });
      
      // "ZORGHHH!" text
      const roarText = this.add.text(960, 400, 'ZORGHHH!', {
        fontFamily: 'Arial Black',
        fontSize: '96px',
        color: '#FF0000',
        stroke: '#000000',
        strokeThickness: 10
      });
      roarText.setOrigin(0.5);
      roarText.setDepth(100);
      roarText.setScale(0);
      
      this.tweens.add({
        targets: roarText,
        scale: 1.5,
        alpha: 0,
        y: 350,
        duration: 1000,
        ease: 'Cubic.easeOut',
        onComplete: () => roarText.destroy()
      });
      
      // Boss shakes violently
      this.tweens.add({
        targets: this.boss,
        x: '+=30',
        duration: 50,
        yoyo: true,
        repeat: 8
      });
      
      // Tentacles shake
      this.tentacles.forEach(tentacle => {
        this.tweens.add({
          targets: tentacle,
          angle: tentacle.angle + 40,
          duration: 300,
          yoyo: true,
          ease: 'Back.easeOut'
        });
      });
      
      // Camera shake
      this.cameras.main.shake(500, 0.015);
      
      // Remove HP heart with explosion
      this.bossHP--;
      if (this.bossHP >= 0 && this.bossHP < this.hpHearts.length) {
        const heart = this.hpHearts[4 - this.bossHP];
        this.createExplosion(heart.x, heart.y);
        this.tweens.add({
          targets: heart,
          alpha: 0.2,
          scale: 0.3,
          angle: 360,
          duration: 500,
          ease: 'Back.easeIn'
        });
      }
      
      // Check if boss defeated
      if (this.bossHP <= 0) {
        this.time.delayedCall(1000, () => {
          this.defeatBoss();
        });
        return;
      }
      
      // Next problem
      this.currentProblemIndex++;
      
    } else {
      // Wrong! Boss shoots laser beam
      this.lives--;
      this.livesText.setText(`Lives: ${'❤️'.repeat(this.lives)}`);
      
      // Boss fires laser at chef
      const laser = this.add.line(
        0, 0,
        960, 280,
        this.chef.x, this.chef.y,
        0xFF0000, 1
      );
      laser.setLineWidth(15);
      laser.setDepth(45);
      
      this.tweens.add({
        targets: laser,
        alpha: 0,
        duration: 400,
        onComplete: () => laser.destroy()
      });
      
      // Chef dodges
      const dodgeDirection = Phaser.Math.Between(0, 1) === 0 ? -150 : 150;
      this.tweens.add({
        targets: this.chef,
        x: this.chef.x + dodgeDirection,
        duration: 200,
        yoyo: true,
        ease: 'Back.easeOut'
      });
      
      this.tweens.add({
        targets: this.chef,
        angle: dodgeDirection > 0 ? -20 : 20,
        duration: 200,
        yoyo: true,
        onComplete: () => {
          this.chef.setAngle(0);
        }
      });
      
      // Boss laugh animation
      this.tweens.add({
        targets: this.boss,
        scaleX: 1.25,
        scaleY: 1.15,
        duration: 300,
        yoyo: true,
        ease: 'Back.easeOut'
      });
      
      // Check game over
      if (this.lives <= 0) {
        this.time.delayedCall(1500, () => {
          this.scene.start('GameOverScene', {
            score: this.totalScore,
            level: 'Boss'
          });
        });
        return;
      }
    }
    
    // Clean up and continue
    this.time.delayedCall(1500, () => {
      pizza.destroy();
      numberText.destroy();
      this.cleanupRound();
    });
  }
  
  cleanupRound() {
    // Remove speech bubble
    if (this.speechBubble) {
      this.tweens.add({
        targets: [this.speechBubble, this.problemText],
        alpha: 0,
        duration: 200,
        onComplete: () => {
          this.speechBubble.destroy();
          this.problemText.destroy();
        }
      });
    }
    
    // Remove remaining pizzas
    this.pizzas.forEach(p => {
      this.tweens.add({
        targets: [p.pizza, p.numberText],
        alpha: 0,
        y: '+=100',
        duration: 300,
        onComplete: () => {
          p.pizza.destroy();
          p.numberText.destroy();
        }
      });
    });
    
    this.pizzas = [];
    this.isProcessingAnswer = false;
    
    // Next problem
    this.time.delayedCall(800, () => {
      this.showBossProblem();
    });
  }
  
  createExplosion(x, y) {
    const colors = [0xFF6347, 0xFFD700, 0xFF4500, 0xFFA500];
    
    for (let i = 0; i < 40; i++) {
      const particle = this.add.circle(x, y, Phaser.Math.Between(5, 15), colors[i % colors.length]);
      particle.setDepth(70);
      const angle = (Math.PI * 2 * i) / 40;
      const speed = 100 + Math.random() * 150;
      
      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        duration: 800,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }
  
  defeatBoss() {
    // SUPERNOVA EXPLOSION EFFECT
    
    // Create expanding shockwave rings
    for (let i = 0; i < 5; i++) {
      const ring = this.add.circle(960, 280, 50, 0xFFFFFF, 0);
      ring.setStrokeStyle(10, 0xFF00FF);
      ring.setDepth(60);
      
      this.tweens.add({
        targets: ring,
        radius: 800,
        alpha: 0,
        duration: 1500,
        delay: i * 200,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy()
      });
    }
    
    // Boss explodes with spinning particles
    for (let i = 0; i < 200; i++) {
      this.time.delayedCall(i * 8, () => {
        const angle = (i / 200) * Math.PI * 6;
        const distance = Phaser.Math.Between(50, 400);
        const colors = [0xFF0000, 0xFF00FF, 0xFFFF00, 0x00FFFF, 0xFFFFFF];
        
        const particle = this.add.circle(
          960, 280,
          Phaser.Math.Between(8, 20),
          colors[i % colors.length]
        );
        particle.setDepth(70);
        
        this.tweens.add({
          targets: particle,
          x: 960 + Math.cos(angle) * distance,
          y: 280 + Math.sin(angle) * distance,
          alpha: 0,
          scale: 0,
          duration: Phaser.Math.Between(1000, 1500),
          ease: 'Cubic.easeOut',
          onComplete: () => particle.destroy()
        });
      });
    }
    
    // Boss breaks apart
    this.tweens.add({
      targets: this.boss,
      alpha: 0,
      angle: 720,
      scaleX: 0,
      scaleY: 0,
      duration: 1500,
      ease: 'Cubic.easeIn'
    });
    
    // White flash
    const flash = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0xFFFFFF, 0);
    flash.setDepth(65);
    this.tweens.add({
      targets: flash,
      alpha: 0.8,
      duration: 200,
      yoyo: true,
      repeat: 3,
      onComplete: () => flash.destroy()
    });
    
    // Massive camera shake
    this.cameras.main.shake(2000, 0.025);
    
    // Victory screen
    this.time.delayedCall(2500, () => {
      this.showVictoryScreen();
    });
  }
  
  showVictoryScreen() {
    // Dark overlay
    const overlay = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0x000000, 0.8);
    overlay.setDepth(200);
    
    // Confetti stars continuously falling
    this.createConfettiStars();
    
    // Victory text
    const victoryText = this.add.text(960, 320, '🏆 GALAXY SAVED! 🏆', {
      fontFamily: 'Arial Black',
      fontSize: '108px',
      color: '#FFD700',
      stroke: '#FF00FF',
      strokeThickness: 14,
      shadow: {
        offsetX: 6,
        offsetY: 6,
        color: '#000000',
        blur: 15,
        fill: true
      }
    });
    victoryText.setOrigin(0.5);
    victoryText.setDepth(201);
    victoryText.setAlpha(0);
    
    this.tweens.add({
      targets: victoryText,
      alpha: 1,
      scale: 1.1,
      duration: 600,
      ease: 'Back.easeOut'
    });
    
    this.tweens.add({
      targets: victoryText,
      scale: 1.15,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Champion Medal
    const medal = this.add.star(960, 480, 8, 35, 70, 0xFFD700);
    medal.setStrokeStyle(6, 0xFF4500);
    medal.setDepth(202);
    medal.setAlpha(0);
    medal.setScale(0);
    
    this.tweens.add({
      targets: medal,
      alpha: 1,
      scale: 1,
      duration: 600,
      delay: 400,
      ease: 'Back.easeOut'
    });
    
    this.tweens.add({
      targets: medal,
      angle: 360,
      duration: 3000,
      repeat: -1,
      ease: 'Linear'
    });
    
    // Medal shine effect
    const medalShine = this.add.circle(960, 480, 80, 0xFFFFFF, 0.3);
    medalShine.setDepth(201);
    medalShine.setAlpha(0);
    
    this.tweens.add({
      targets: medalShine,
      alpha: 0.5,
      scale: 1.5,
      duration: 1000,
      delay: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Final score
    const scoreText = this.add.text(960, 600, `Final Score: ${this.totalScore}`, {
      fontFamily: 'Arial Black',
      fontSize: '64px',
      color: '#00FFFF',
      stroke: '#000000',
      strokeThickness: 8
    });
    scoreText.setOrigin(0.5);
    scoreText.setDepth(201);
    scoreText.setAlpha(0);
    
    this.tweens.add({
      targets: scoreText,
      alpha: 1,
      duration: 500,
      delay: 700,
      ease: 'Back.easeOut'
    });
    
    // Continue button
    const buttonBg = this.add.rectangle(960, 750, 450, 100, 0x00FFFF);
    buttonBg.setStrokeStyle(8, 0xFFD700);
    buttonBg.setDepth(201);
    buttonBg.setAlpha(0);
    
    const buttonText = this.add.text(960, 750, 'PLAY AGAIN', {
      fontFamily: 'Arial Black',
      fontSize: '52px',
      color: '#000000'
    });
    buttonText.setOrigin(0.5);
    buttonText.setDepth(202);
    buttonText.setAlpha(0);
    
    this.tweens.add({
      targets: [buttonBg, buttonText],
      alpha: 1,
      duration: 500,
      delay: 1000,
      ease: 'Back.easeOut'
    });
    
    buttonBg.setInteractive({ useHandCursor: true });
    buttonText.setInteractive({ useHandCursor: true });
    
    buttonBg.on('pointerover', () => {
      buttonBg.setFillStyle(0xFF00FF);
      this.tweens.add({
        targets: [buttonBg, buttonText],
        scale: 1.08,
        duration: 200
      });
    });
    
    buttonBg.on('pointerout', () => {
      buttonBg.setFillStyle(0x00FFFF);
      this.tweens.add({
        targets: [buttonBg, buttonText],
        scale: 1,
        duration: 200
      });
    });
    
    const continueGame = () => {
      this.scene.start('WelcomeScene');
    };
    
    buttonBg.on('pointerdown', continueGame);
    buttonText.on('pointerdown', continueGame);
    
    // Button pulse
    this.tweens.add({
      targets: [buttonBg, buttonText],
      y: '+=10',
      duration: 800,
      yoyo: true,
      repeat: -1,
      delay: 1000,
      ease: 'Sine.easeInOut'
    });
  }
  
  createConfettiStars() {
    // Continuously spawn falling star confetti
    const spawnStar = () => {
      const colors = [0xFFD700, 0xFF00FF, 0x00FFFF, 0xFFFF00, 0xFF0088];
      const x = Phaser.Math.Between(100, 1820);
      const star = this.add.star(
        x, -50,
        5,
        Phaser.Math.Between(15, 30),
        Phaser.Math.Between(8, 15),
        colors[Phaser.Math.Between(0, colors.length - 1)]
      );
      star.setDepth(205);
      star.setAlpha(0.9);
      
      this.tweens.add({
        targets: star,
        y: CONFIG.HEIGHT + 50,
        x: x + Phaser.Math.Between(-100, 100),
        angle: Phaser.Math.Between(-360, 360),
        duration: Phaser.Math.Between(3000, 5000),
        ease: 'Linear',
        onComplete: () => star.destroy()
      });
    };
    
    // Spawn stars continuously
    for (let i = 0; i < 30; i++) {
      this.time.delayedCall(i * 150, spawnStar);
    }
    
    this.time.addEvent({
      delay: 300,
      callback: spawnStar,
      loop: true
    });
  }
}
