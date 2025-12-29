import Phaser from 'phaser';
import { CONFIG } from './config.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }
  
  init(data) {
    // Initialize level data
    this.currentLevel = data.level || 1;
    this.totalScore = data.totalScore || 0;
    this.score = 0; // Score for this level
    
    // Get level config
    this.levelConfig = CONFIG.LEVELS[this.currentLevel];
    this.lives = this.levelConfig.lives;
    
    // Track problems
    this.problems = [...this.levelConfig.problems]; // Copy array
    this.currentProblemIndex = 0;
    this.problemsSolved = 0;
    this.problemsMissed = 0;
    
    this.isProcessingAnswer = false;
  }

  preload() {
    // Load themed assets based on current level with unique keys
    const levelKey = `level${this.currentLevel}`;
    
    this.load.image(`${levelKey}_background`, this.levelConfig.background);
    this.load.image(`${levelKey}_oven`, this.levelConfig.oven);
    if (this.levelConfig.fire) {
      this.load.image(`${levelKey}_fire`, this.levelConfig.fire);
    }
    if (this.levelConfig.decoration) {
      this.load.image(`${levelKey}_decoration`, this.levelConfig.decoration);
    }
    
    // Load customers for this level
    this.levelConfig.customers.forEach((url, index) => {
      this.load.image(`${levelKey}_customer${index}`, url);
    });
    
    // Load common assets
    this.load.image('chef', CONFIG.ASSETS.CHEF);
    this.load.image('pizza', CONFIG.ASSETS.PIZZA_WHOLE);
    this.load.image('woodenCounter', CONFIG.ASSETS.WOODEN_COUNTER);
  }

  create() {
    // Level-specific asset key
    const levelKey = `level${this.currentLevel}`;
    
    // Themed Background
    const bg = this.add.image(960, 540, `${levelKey}_background`);
    bg.setDisplaySize(CONFIG.WIDTH, CONFIG.HEIGHT);
    bg.setDepth(0);
    
    // Add level-specific atmospheric elements
    if (this.currentLevel === 2) {
      // Italian Restaurant - warm lighting overlay
      const warmOverlay = this.add.rectangle(960, 540, CONFIG.WIDTH, CONFIG.HEIGHT, 0xFFA500, 0.15);
      warmOverlay.setDepth(0.5);
      
      // Flickering candles on tables
      for (let i = 0; i < 6; i++) {
        const x = 300 + i * 260;
        const y = 850 + Phaser.Math.Between(-30, 30);
        const candle = this.add.circle(x, y, 8, 0xFFD700, 0.8);
        candle.setDepth(3);
        
        this.tweens.add({
          targets: candle,
          alpha: 0.4,
          scale: 0.8,
          duration: Phaser.Math.Between(500, 800),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
        
        // Candle glow
        const glow = this.add.circle(x, y, 25, 0xFFD700, 0.2);
        glow.setDepth(2);
        this.tweens.add({
          targets: glow,
          alpha: 0.1,
          scale: 1.3,
          duration: Phaser.Math.Between(600, 1000),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
      
      // Wooden wine barrels in corner
      const barrel1 = this.add.ellipse(150, 780, 120, 100, 0x8B4513);
      barrel1.setStrokeStyle(3, 0x654321);
      barrel1.setDepth(2);
      
      const barrel2 = this.add.ellipse(1770, 800, 110, 95, 0x8B4513);
      barrel2.setStrokeStyle(3, 0x654321);
      barrel2.setDepth(2);
      
    } else if (this.currentLevel === 3) {
      // Space Station - nebula clouds
      const nebula1 = this.add.ellipse(400, 250, 300, 200, 0xFF00FF, 0.2);
      nebula1.setDepth(0.5);
      this.tweens.add({
        targets: nebula1,
        alpha: 0.3,
        scale: 1.1,
        duration: 4000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      const nebula2 = this.add.ellipse(1500, 300, 250, 180, 0x00FFFF, 0.2);
      nebula2.setDepth(0.5);
      this.tweens.add({
        targets: nebula2,
        alpha: 0.25,
        scale: 1.15,
        duration: 3500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Moving planets
      const saturn = this.add.ellipse(250, 200, 120, 120, 0xFFD700);
      saturn.setStrokeStyle(2, 0xFFA500);
      saturn.setDepth(1);
      // Saturn ring
      const saturnRing = this.add.ellipse(250, 200, 180, 40, 0xFFA500, 0.6);
      saturnRing.setDepth(1);
      this.tweens.add({
        targets: [saturn, saturnRing],
        x: 350,
        duration: 15000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      const jupiter = this.add.ellipse(1700, 250, 140, 140, 0xFF8C00);
      jupiter.setStrokeStyle(3, 0xFF6347);
      jupiter.setDepth(1);
      // Jupiter stripes
      for (let i = 0; i < 3; i++) {
        const stripe = this.add.ellipse(1700, 230 + i * 30, 140, 15, 0xFF6347, 0.5);
        stripe.setDepth(1.1);
        this.tweens.add({
          targets: stripe,
          x: 1600,
          duration: 15000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
      this.tweens.add({
        targets: jupiter,
        x: 1600,
        duration: 15000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Flying UFOs
      const ufo1 = this.createUFO(1800, 400);
      this.tweens.add({
        targets: ufo1,
        x: 100,
        y: 350,
        duration: 20000,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      const ufo2 = this.createUFO(200, 300);
      this.tweens.add({
        targets: ufo2,
        x: 1700,
        y: 380,
        duration: 18000,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: 5000
      });
      
      // Holographic displays
      const holo1 = this.add.rectangle(1600, 500, 150, 200, 0x00FFFF, 0.3);
      holo1.setStrokeStyle(2, 0x00FFFF);
      holo1.setDepth(2);
      this.tweens.add({
        targets: holo1,
        alpha: 0.5,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      const holo2 = this.add.rectangle(300, 520, 120, 180, 0xFF00FF, 0.3);
      holo2.setStrokeStyle(2, 0xFF00FF);
      holo2.setDepth(2);
      this.tweens.add({
        targets: holo2,
        alpha: 0.5,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    
    // Level-specific decoration
    if (this.levelConfig.decoration) {
      const decoration = this.add.image(960, 200, `${levelKey}_decoration`);
      if (this.currentLevel === 1) {
        // Balloons float
        decoration.setScale(0.4);
        this.tweens.add({
          targets: decoration,
          y: '+=20',
          duration: 2000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      } else if (this.currentLevel === 2) {
        // Golden Chandelier
        decoration.setScale(0.2);
        decoration.setY(150);
        this.tweens.add({
          targets: decoration,
          angle: 3,
          duration: 3000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
      decoration.setDepth(1);
    }
    
    // Pizza oven on the left
    this.oven = this.add.image(250, 600, `${levelKey}_oven`);
    const ovenScale = this.currentLevel === 3 ? 0.5 : 0.75;
    this.oven.setScale(ovenScale);
    this.oven.setDepth(15);
    
    // Animated fire in the oven (if applicable)
    if (this.levelConfig.fire) {
      const fireY = this.currentLevel === 2 ? 530 : 530;
      this.fire = this.add.image(250, fireY, `${levelKey}_fire`);
      const fireScale = this.currentLevel === 2 ? 0.15 : 0.18;
      this.fire.setScale(fireScale);
      this.fire.setAlpha(0.9);
      this.fire.setDepth(16);
      
      // Animate fire
      this.tweens.add({
        targets: this.fire,
        scaleX: fireScale + 0.03,
        scaleY: fireScale + 0.01,
        alpha: 0.85,
        duration: 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else if (this.currentLevel === 3) {
      // Add laser glow effect for space level
      const glow = this.add.circle(250, 600, 80, 0x00FFFF, 0.3);
      glow.setDepth(16);
      this.tweens.add({
        targets: glow,
        alpha: 0.5,
        scale: 1.2,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    
    // Wooden counter in center
    const counter = this.add.image(960, 720, 'woodenCounter');
    counter.setScale(1.2);
    counter.setDepth(4);
    
    // Top bar background
    const topBar = this.add.rectangle(960, 60, CONFIG.WIDTH, 120, 0x8B4513, 0.85);
    topBar.setDepth(100);
    
    // Top bar UI elements
    this.titleText = this.add.text(100, 60, '🍕 Pizza Party!', {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#FFD700'
    });
    this.titleText.setOrigin(0, 0.5);
    this.titleText.setDepth(101);
    
    this.scoreText = this.add.text(960, 60, `⭐ Score: ${this.totalScore}`, {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#FFD700'
    });
    this.scoreText.setOrigin(0.5);
    this.scoreText.setDepth(101);
    
    this.livesText = this.add.text(1820, 60, this.getLivesDisplay(), {
      fontFamily: 'Arial',
      fontSize: '38px',
      color: '#FF6B9D'
    });
    this.livesText.setOrigin(1, 0.5);
    this.livesText.setDepth(101);
    
    this.levelText = this.add.text(960, 110, `${this.levelConfig.indicator} Level ${this.currentLevel}`, {
      fontFamily: 'Arial Black',
      fontSize: '32px',
      color: this.levelConfig.color
    });
    this.levelText.setOrigin(0.5);
    this.levelText.setDepth(101);
    
    // Question progress indicator
    this.createQuestionProgress();
    
    // Music toggle button
    this.createMusicToggle();
    
    // Chef character at bottom center
    this.chef = this.add.image(960, 920, 'chef');
    this.chef.setScale(0.5);
    this.chef.setDepth(10);
    
    // Chef idle bounce animation
    this.tweens.add({
      targets: this.chef,
      y: '+=15',
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Customer placeholder (will spawn when problem is generated)
    this.customer = null;
    this.speechBubble = null;
    this.problemText = null;
    
    // Pizza answer containers
    this.pizzas = [];
    
    // Start first problem
    this.spawnCustomer();
  }
  
  getLivesDisplay() {
    return '❤️'.repeat(this.lives);
  }
  
  createQuestionProgress() {
    const totalProblems = this.problems.length;
    
    // Question counter text
    this.questionCounterText = this.add.text(100, 120, `Question: 1/${totalProblems}`, {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 3
    });
    this.questionCounterText.setDepth(101);
    
    // Visual progress dots
    this.progressDots = [];
    const dotStartX = 100;
    const dotY = 155;
    const dotSpacing = 25;
    
    for (let i = 0; i < totalProblems; i++) {
      const dot = this.add.circle(dotStartX + i * dotSpacing, dotY, 8, 0x666666);
      dot.setStrokeStyle(2, 0xFFFFFF);
      dot.setDepth(101);
      this.progressDots.push(dot);
    }
    
    // Highlight first dot as current
    if (this.progressDots.length > 0) {
      this.progressDots[0].setFillStyle(0xFFD700);
      this.progressDots[0].setScale(1.3);
    }
  }
  
  updateQuestionProgress() {
    const totalProblems = this.problems.length;
    const currentQuestion = this.currentProblemIndex + 1;
    
    // Update text
    this.questionCounterText.setText(`Question: ${currentQuestion}/${totalProblems}`);
    
    // Update dots - mark completed ones as green, current as gold, remaining as gray
    this.progressDots.forEach((dot, index) => {
      if (index < this.currentProblemIndex) {
        // Completed questions - green checkmark
        dot.setFillStyle(0x00FF00);
        dot.setScale(1);
      } else if (index === this.currentProblemIndex) {
        // Current question - gold and larger
        dot.setFillStyle(0xFFD700);
        dot.setScale(1.3);
        
        // Pulse animation for current dot
        this.tweens.add({
          targets: dot,
          scale: 1.5,
          duration: 300,
          yoyo: true,
          ease: 'Sine.easeInOut'
        });
      } else {
        // Upcoming questions - gray
        dot.setFillStyle(0x666666);
        dot.setScale(1);
      }
    });
  }
  
  spawnCustomer() {
    if (this.isProcessingAnswer) return;
    
    // Check if level is complete
    if (this.currentProblemIndex >= this.problems.length) {
      this.completeLevel();
      return;
    }
    
    // Clean up any existing customer first (safety check)
    if (this.customer && this.customer.active) {
      this.customer.destroy();
    }
    
    // Randomly select a customer from the level's customer pool
    const customerIndex = Phaser.Math.Between(0, this.levelConfig.customers.length - 1);
    const levelKey = `level${this.currentLevel}`;
    const customerKey = `${levelKey}_customer${customerIndex}`;
    
    if (this.currentLevel === 3) {
      // Space level - teleport effect
      this.customer = this.add.image(1550, 750, customerKey);
      const customerScale = 0.45;
      this.customer.setScale(0);
      this.customer.setFlipX(true);
      this.customer.setDepth(35);
      this.customer.setAlpha(0);
      
      // Teleport beam effect
      const beam = this.add.rectangle(1550, 540, 150, CONFIG.HEIGHT, 0x00FFFF, 0.6);
      beam.setDepth(34);
      
      this.tweens.add({
        targets: beam,
        alpha: 0,
        duration: 800,
        ease: 'Cubic.easeOut',
        onComplete: () => beam.destroy()
      });
      
      // Customer materializes
      this.tweens.add({
        targets: this.customer,
        scale: customerScale,
        alpha: 1,
        duration: 800,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.showProblem();
        }
      });
      
    } else {
      // Regular levels - walk in from right
      this.customer = this.add.image(2100, 750, customerKey);
      const customerScale = this.currentLevel === 1 ? 0.35 : 0.4;
      this.customer.setScale(customerScale);
      this.customer.setFlipX(true);
      this.customer.setDepth(35);
      
      // Walk customer in from right (use level speed)
      this.tweens.add({
        targets: this.customer,
        x: 1550,
        duration: this.levelConfig.customerSpeed,
        ease: 'Power2',
        onComplete: () => {
          this.showProblem();
        }
      });
    }
  }
  
  showProblem() {
    // Get the current problem from the level's problem list
    const problem = this.problems[this.currentProblemIndex];
    const problemString = `${problem.question}=?`;
    this.correctAnswer = problem.answer;
    
    // Create speech bubble background
    const bubbleWidth = 200;
    const bubbleHeight = 120;
    const bubbleX = 1550;
    const bubbleY = 580;
    
    const graphics = this.add.graphics();
    graphics.fillStyle(0xFFFFFF, 1);
    graphics.lineStyle(6, 0x000000, 1);
    
    // Rounded rectangle bubble
    graphics.fillRoundedRect(bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2, bubbleWidth, bubbleHeight, 20);
    graphics.strokeRoundedRect(bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2, bubbleWidth, bubbleHeight, 20);
    
    // Speech bubble tail
    const tail = new Phaser.Geom.Triangle(bubbleX - 20, bubbleY + bubbleHeight/2, bubbleX + 10, bubbleY + bubbleHeight/2, bubbleX, bubbleY + bubbleHeight/2 + 40);
    graphics.fillTriangleShape(tail);
    graphics.strokeTriangleShape(tail);
    
    this.speechBubble = graphics;
    this.speechBubble.setDepth(80);
    
    // Problem text
    this.problemText = this.add.text(bubbleX, bubbleY, problemString, {
      fontFamily: 'Arial Black',
      fontSize: '52px',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 2
    });
    this.problemText.setOrigin(0.5);
    this.problemText.setDepth(81);
    
    // Animate bubble appear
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
        this.generatePizzaAnswers();
      }
    });
  }
  
  generatePizzaAnswers() {
    // Generate 4 answer choices
    const answers = [this.correctAnswer];
    while (answers.length < 4) {
      const wrongAnswer = this.correctAnswer + Phaser.Math.Between(-5, 5);
      if (wrongAnswer >= 0 && wrongAnswer !== this.correctAnswer && !answers.includes(wrongAnswer)) {
        answers.push(wrongAnswer);
      }
    }
    
    // Shuffle answers
    Phaser.Utils.Array.Shuffle(answers);
    
    // Create pizzas with numbers sliding from oven
    const startX = 250; // Oven position
    const startY = 600;
    const counterY = 650;
    const spacing = 200;
    const baseX = 600;
    
    answers.forEach((answer, index) => {
      const targetX = baseX + (index * spacing);
      
      // Pizza
      const pizza = this.add.image(startX, startY, 'pizza');
      pizza.setScale(0);
      pizza.setData('answer', answer);
      pizza.setInteractive({ useHandCursor: true });
      pizza.setDepth(30);
      
      // Number on pizza
      const numberText = this.add.text(startX, startY, answer.toString(), {
        fontFamily: 'Arial Black',
        fontSize: '72px',
        color: '#FFFFFF',
        stroke: '#000000',
        strokeThickness: 8,
        shadow: {
          offsetX: 3,
          offsetY: 3,
          color: '#000000',
          blur: 5,
          fill: true
        }
      });
      numberText.setOrigin(0.5);
      numberText.setScale(0);
      numberText.setDepth(100);
      
      // Slide pizza from oven to counter (use level speed)
      this.tweens.add({
        targets: pizza,
        x: targetX,
        y: counterY,
        scale: 0.25,
        duration: this.levelConfig.pizzaSpeed,
        delay: index * 150,
        ease: 'Back.easeOut',
        onComplete: () => {
          // Add floating animation for space level
          if (this.currentLevel === 3) {
            this.tweens.add({
              targets: pizza,
              y: counterY - 15,
              duration: 1500,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut'
            });
          }
        }
      });
      
      this.tweens.add({
        targets: numberText,
        x: targetX,
        y: counterY,
        scale: 1,
        duration: this.levelConfig.pizzaSpeed,
        delay: index * 150,
        ease: 'Back.easeOut',
        onComplete: () => {
          // Add floating animation for space level
          if (this.currentLevel === 3) {
            this.tweens.add({
              targets: numberText,
              y: counterY - 15,
              duration: 1500,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut'
            });
          }
        }
      });
      
      // Hover effects
      pizza.on('pointerover', () => {
        this.tweens.add({
          targets: [pizza, numberText],
          scale: pizza.scale * 1.1,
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
      
      // Click handler
      pizza.on('pointerdown', () => {
        this.handlePizzaClick(pizza, numberText, answer);
      });
      
      this.pizzas.push({ pizza, numberText });
    });
  }
  
  handlePizzaClick(pizza, numberText, selectedAnswer) {
    if (this.isProcessingAnswer) return;
    this.isProcessingAnswer = true;
    
    // Disable all pizzas
    this.pizzas.forEach(p => {
      p.pizza.removeInteractive();
    });
    
    // Chef picks up pizza and tosses to customer
    this.tweens.add({
      targets: [pizza, numberText],
      x: this.chef.x,
      y: this.chef.y - 100,
      scale: 0.2,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        // Toss to customer with rotation
        this.tweens.add({
          targets: [pizza, numberText],
          x: this.customer.x,
          y: this.customer.y - 50,
          angle: 720,
          scale: 0.15,
          duration: 600,
          ease: 'Cubic.easeOut',
          onComplete: () => {
            this.checkAnswer(selectedAnswer, pizza, numberText);
          }
        });
      }
    });
  }
  
  checkAnswer(selectedAnswer, pizza, numberText) {
    if (selectedAnswer === this.correctAnswer) {
      // Correct answer!
      this.score += CONFIG.POINTS_PER_CORRECT;
      this.totalScore += CONFIG.POINTS_PER_CORRECT;
      this.problemsSolved++;
      this.scoreText.setText(`⭐ Score: ${this.totalScore}`);
      
      // Customer jumps happy
      this.tweens.add({
        targets: this.customer,
        y: this.customer.y - 80,
        duration: 300,
        yoyo: true,
        ease: 'Quad.easeOut'
      });
      
      // Chef celebrates
      this.tweens.add({
        targets: this.chef,
        y: this.chef.y - 60,
        scaleX: 0.38,
        scaleY: 0.38,
        duration: 300,
        yoyo: true,
        ease: 'Back.easeOut'
      });
      
      // Confetti particles (or sparkles for space)
      if (this.currentLevel === 3) {
        this.createSpaceSparkles(this.customer.x, this.customer.y - 100);
      } else {
        this.createConfetti(this.customer.x, this.customer.y - 100);
      }
      
      // Level-specific success message
      let successMessage = '+10';
      let messageColor = '#FFD700';
      let messageStroke = '#FF4500';
      
      if (this.currentLevel === 2) {
        successMessage = 'Magnifico!';
        messageColor = '#FFD700';
        messageStroke = '#8B0000';
      } else if (this.currentLevel === 3) {
        successMessage = 'Beep boop!';
        messageColor = '#00FFFF';
        messageStroke = '#FF00FF';
      }
      
      const pointsText = this.add.text(this.customer.x, this.customer.y - 100, successMessage, {
        fontFamily: 'Arial Black',
        fontSize: '64px',
        color: messageColor,
        stroke: messageStroke,
        strokeThickness: 6
      });
      pointsText.setOrigin(0.5);
      pointsText.setDepth(50);
      
      this.tweens.add({
        targets: pointsText,
        y: pointsText.y - 150,
        alpha: 0,
        duration: 1500,
        ease: 'Cubic.easeOut',
        onComplete: () => pointsText.destroy()
      });
      
    } else {
      // Wrong answer
      this.lives--;
      this.problemsMissed++;
      this.livesText.setText(this.getLivesDisplay());
      
      // Customer sad face animation (shake head)
      this.tweens.add({
        targets: this.customer,
        angle: -15,
        duration: 100,
        yoyo: true,
        repeat: 3,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.customer.setAngle(0);
        }
      });
      
      // Chef shakes head
      this.tweens.add({
        targets: this.chef,
        angle: -10,
        duration: 100,
        yoyo: true,
        repeat: 3,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.chef.setAngle(0);
        }
      });
      
      // Heart break animation
      this.createHeartBreak(this.customer.x, this.customer.y - 150);
      
      // Check game over
      if (this.lives <= 0) {
        this.time.delayedCall(2000, () => {
          this.scene.start('GameOverScene', { 
            score: this.totalScore,
            level: this.currentLevel
          });
        });
        return;
      }
    }
    
    // Move to next problem
    this.currentProblemIndex++;
    
    // Update question progress indicator
    this.updateQuestionProgress();
    
    // Clean up and next customer
    this.time.delayedCall(2000, () => {
      this.cleanupRound(pizza, numberText);
    });
  }
  
  cleanupRound(selectedPizza, selectedText) {
    // Customer walks away
    if (this.customer && this.customer.active) {
      this.tweens.add({
        targets: this.customer,
        x: 2100,
        duration: 1500,
        ease: 'Power2',
        onComplete: () => {
          if (this.customer && this.customer.active) {
            this.customer.destroy();
          }
        }
      });
    }
    
    // Remove speech bubble and problem
    if (this.speechBubble && this.problemText) {
      this.tweens.add({
        targets: [this.speechBubble, this.problemText],
        alpha: 0,
        scale: 0,
        duration: 300,
        onComplete: () => {
          if (this.speechBubble && this.speechBubble.active) {
            this.speechBubble.destroy();
          }
          if (this.problemText && this.problemText.active) {
            this.problemText.destroy();
          }
        }
      });
    }
    
    // Remove all pizzas
    this.pizzas.forEach(p => {
      this.tweens.add({
        targets: [p.pizza, p.numberText],
        alpha: 0,
        scale: 0,
        duration: 300,
        onComplete: () => {
          p.pizza.destroy();
          p.numberText.destroy();
        }
      });
    });
    
    this.pizzas = [];
    this.isProcessingAnswer = false;
    
    // Spawn next customer
    this.time.delayedCall(1000, () => {
      this.spawnCustomer();
    });
  }
  
  createConfetti(x, y) {
    const colors = [0xFFD700, 0xFF6347, 0x00FF00, 0xFF1493, 0x00BFFF];
    
    for (let i = 0; i < 30; i++) {
      const confetti = this.add.circle(x, y, 8, colors[i % colors.length]);
      confetti.setDepth(40);
      const angle = (Math.PI * 2 * i) / 30;
      const speed = 150 + Math.random() * 100;
      
      this.tweens.add({
        targets: confetti,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed - 50,
        alpha: 0,
        duration: 1200,
        ease: 'Cubic.easeOut',
        onComplete: () => confetti.destroy()
      });
    }
  }
  
  createHeartBreak(x, y) {
    // Create broken heart animation
    const heart1 = this.add.text(x - 20, y, '💔', {
      fontSize: '64px'
    });
    heart1.setDepth(50);
    
    const heart2 = this.add.text(x + 20, y, '💔', {
      fontSize: '64px'
    });
    heart2.setDepth(50);
    
    this.tweens.add({
      targets: heart1,
      x: x - 80,
      y: y + 100,
      angle: -45,
      alpha: 0,
      duration: 1000,
      ease: 'Cubic.easeOut',
      onComplete: () => heart1.destroy()
    });
    
    this.tweens.add({
      targets: heart2,
      x: x + 80,
      y: y + 100,
      angle: 45,
      alpha: 0,
      duration: 1000,
      ease: 'Cubic.easeOut',
      onComplete: () => heart2.destroy()
    });
  }
  
  completeLevel() {
    // Level completed! Show completion scene
    const totalProblems = this.problems.length;
    
    this.scene.start('LevelCompleteScene', {
      level: this.currentLevel,
      problemsSolved: this.problemsSolved,
      totalProblems: totalProblems,
      score: this.totalScore
    });
  }
  
  createUFO(x, y) {
    // Create a simple UFO sprite
    const container = this.add.container(x, y);
    
    // UFO dome
    const dome = this.add.ellipse(0, -10, 60, 35, 0xCCCCCC);
    dome.setStrokeStyle(2, 0x999999);
    
    // UFO base
    const base = this.add.ellipse(0, 5, 80, 20, 0x00FFFF);
    base.setStrokeStyle(2, 0x00CCCC);
    
    // UFO lights
    const light1 = this.add.circle(-25, 5, 5, 0xFFFF00);
    const light2 = this.add.circle(0, 5, 5, 0xFF00FF);
    const light3 = this.add.circle(25, 5, 5, 0x00FF00);
    
    container.add([base, dome, light1, light2, light3]);
    container.setDepth(2);
    
    // Blinking lights
    this.tweens.add({
      targets: [light1, light2, light3],
      alpha: 0.3,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Bobbing motion
    this.tweens.add({
      targets: container,
      y: y - 20,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    return container;
  }
  
  createSpaceSparkles(x, y) {
    const colors = [0x00FFFF, 0xFF00FF, 0xFFFF00, 0x00FF00, 0xFF0088];
    
    for (let i = 0; i < 40; i++) {
      const sparkle = this.add.star(
        x + Phaser.Math.Between(-50, 50),
        y + Phaser.Math.Between(-50, 50),
        5,
        Phaser.Math.Between(10, 20),
        Phaser.Math.Between(5, 10),
        colors[i % colors.length]
      );
      sparkle.setDepth(40);
      sparkle.setAlpha(1);
      
      this.tweens.add({
        targets: sparkle,
        x: x + Phaser.Math.Between(-200, 200),
        y: y + Phaser.Math.Between(-200, 200),
        alpha: 0,
        scale: 0,
        angle: 360,
        duration: 1500,
        ease: 'Cubic.easeOut',
        onComplete: () => sparkle.destroy()
      });
    }
  }
  
  createMusicToggle() {
    const btnSize = 50;
    const btnX = CONFIG.WIDTH - 70;
    const btnY = 60;
    
    // Button background
    const musicBg = this.add.circle(btnX, btnY, btnSize / 2, 0xFFD700);
    musicBg.setStrokeStyle(3, 0xFF6347);
    musicBg.setInteractive({ useHandCursor: true });
    musicBg.setDepth(1000);
    
    // Music icon text
    this.musicIcon = this.add.text(btnX, btnY, CONFIG.musicEnabled ? '🔊' : '🔇', {
      fontSize: '32px'
    });
    this.musicIcon.setOrigin(0.5);
    this.musicIcon.setDepth(1001);
    
    // Hover effect
    musicBg.on('pointerover', () => {
      this.tweens.add({
        targets: [musicBg, this.musicIcon],
        scale: 1.15,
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
          CONFIG.backgroundMusic.resume();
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
