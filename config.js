// Game configuration and constants
export const CONFIG = {
  WIDTH: 1920,
  HEIGHT: 1080,
  
  // Game settings
  POINTS_PER_CORRECT: 10,
  
  // Level definitions
  LEVELS: {
    1: {
      name: 'Backyard Party',
      themeName: 'Italian Restaurant',
      indicator: '🟢',
      color: '#90EE90',
      lives: 5,
      pizzaSpeed: 800,
      customerSpeed: 1500,
      problems: [
        { question: '1+1', answer: 2 },
        { question: '2+2', answer: 4 },
        { question: '3+4', answer: 7 },
        { question: '5+3', answer: 8 },
        { question: '4+6', answer: 10 },
        { question: '2+7', answer: 9 },
        { question: '6+2', answer: 8 },
        { question: '5+5', answer: 10 }
      ],
      background: 'https://rosebud.ai/assets/backyard-grass-bg.webp?yuOz',
      oven: 'https://rosebud.ai/assets/bbq-grill.webp?JB0C',
      fire: 'https://rosebud.ai/assets/fire-flames.webp?NCeG',
      decoration: 'https://rosebud.ai/assets/party-balloons.webp?wbD7',
      customers: [
        'https://rosebud.ai/assets/kid-customer-boy.webp?POOW',
        'https://rosebud.ai/assets/kid-customer-girl.webp?r8BI'
      ]
    },
    2: {
      name: 'Italian Restaurant',
      themeName: 'Space Station',
      indicator: '🟡',
      color: '#FFD700',
      lives: 4,
      pizzaSpeed: 600,
      customerSpeed: 1200,
      problems: [
        { question: '5-2', answer: 3 },
        { question: '8-3', answer: 5 },
        { question: '10-4', answer: 6 },
        { question: '12-5', answer: 7 },
        { question: '9-6', answer: 3 },
        { question: '15-7', answer: 8 },
        { question: '11-4', answer: 7 },
        { question: '13-6', answer: 7 },
        { question: '14-8', answer: 6 },
        { question: '10-2', answer: 8 }
      ],
      background: 'https://rosebud.ai/assets/italian-restaurant-bg.webp?hzbE',
      oven: 'https://rosebud.ai/assets/stone-pizza-oven-blue.webp?ZixE',
      fire: 'https://rosebud.ai/assets/blue-fire-flames.webp?azOh',
      decoration: 'https://rosebud.ai/assets/chandelier.webp?Yyr1',
      customers: [
        'https://rosebud.ai/assets/adult-customer-man.webp?POOW',
        'https://rosebud.ai/assets/adult-customer-woman.webp?lCGB'
      ]
    },
    3: {
      name: 'Space Station',
      themeName: 'Boss Battle',
      indicator: '🔴',
      color: '#FF6B6B',
      lives: 3,
      pizzaSpeed: 500,
      customerSpeed: 1000,
      problems: [
        { question: '7+8', answer: 15 },
        { question: '16-9', answer: 7 },
        { question: '9+6', answer: 15 },
        { question: '18-5', answer: 13 },
        { question: '8+7', answer: 15 },
        { question: '14-6', answer: 8 },
        { question: '12+4', answer: 16 },
        { question: '17-8', answer: 9 },
        { question: '6+9', answer: 15 },
        { question: '20-7', answer: 13 },
        { question: '11+5', answer: 16 },
        { question: '15-9', answer: 6 }
      ],
      background: 'https://rosebud.ai/assets/space-station-bg.webp?tOav',
      oven: 'https://rosebud.ai/assets/laser-oven.webp?k4Sf',
      fire: null, // No fire for laser oven
      decoration: null, // No decoration in space
      customers: [
        'https://rosebud.ai/assets/alien-customer-green.webp?z6Zp',
        'https://rosebud.ai/assets/alien-customer-blue.webp?rEii'
      ]
    }
  },
  
  // Asset URLs
  ASSETS: {
    PIZZA_WHOLE: 'https://rosebud.ai/assets/pizza-whole.webp?ES41',
    PIZZA_SLICE: 'https://rosebud.ai/assets/pizza-slice.webp?MOPL',
    CHEF: 'https://rosebud.ai/assets/Gemini_Generated_Image_prulkwprulkwprul-removebg-preview.png?PhWr',
    CUSTOMER: 'https://rosebud.ai/assets/customer-character.webp?Fhxv',
    BRICK_WALL: 'https://rosebud.ai/assets/brick-wall-background.webp?c3PL',
    PIZZA_OVEN: 'https://rosebud.ai/assets/pizza-oven.webp?DHfP',
    WOODEN_COUNTER: 'https://rosebud.ai/assets/wooden-counter.webp?G8V2',
    WOODEN_SHELF: 'https://rosebud.ai/assets/wooden-shelf.webp?hiDy',
    FIRE_FLAMES: 'https://rosebud.ai/assets/fire-flames.webp?NCeG',
    BACKGROUND_MUSIC: 'https://rosebud.ai/assets/-Naya-Compte-avec-Joie-.mp3?O5hP'
  },
  
  // Global music state
  musicEnabled: true,
  backgroundMusic: null
};
