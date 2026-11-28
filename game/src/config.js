// Gobble Dash — tuning constants. One place for every number the game
// balances on, so a tweak here retunes the whole run.

var CONFIG = {
  // Canvas the game draws on (game/index.html holds the same size).
  VIEW_W: 960,
  VIEW_H: 540,

  // The run: reach this many metres to escape the farm for good.
  ESCAPE_DISTANCE: 1000,

  // Stages along the run: farmyard, then barnyard, then the kitchen.
  STAGES: [
    { name: 'FARMYARD', from: 0, knifeRate: 0.55, farmerSpeed: 118, cornRate: 0.9 },
    { name: 'BARNYARD', from: 300, knifeRate: 0.9, farmerSpeed: 138, cornRate: 0.8 },
    { name: 'KITCHEN', from: 650, knifeRate: 1.25, farmerSpeed: 156, cornRate: 0.7 },
  ],

  // The turkey.
  TURKEY_SPEED: 215,
  TURKEY_RADIUS: 22,
  DASH_SPEED: 430,
  DASH_TIME: 0.22,
  DASH_COOLDOWN: 1.8,
  START_LIVES: 3,
  INVINCIBLE_TIME: 1.6,

  // The farmer.
  FARMER_RADIUS: 26,
  FARMER_LUNGE_RANGE: 130,
  FARMER_LUNGE_SPEED: 330,
  FARMER_LUNGE_WINDUP: 0.45,
  FARMER_SPOT_RANGE: 320,

  // Hazards.
  KNIFE_SPEED: 260,
  KNIFE_RADIUS: 16,
  OVEN_RADIUS: 74,
  OVEN_HEAT_RATE: 0.55,

  // Pickups.
  CORN_SCORE: 25,
  FEATHER_SCORE: 100,

  // Hay bales the turkey can hide behind: they break the farmer's sight.
  HAY_COUNT: 4,

  // Colours: one coherent autumn palette for the whole game.
  COLORS: {
    skyTop: '#f6c453',
    skyBottom: '#e8893a',
    ground: '#c98f4e',
    groundDark: '#a96f35',
    fence: '#7a4a21',
    hay: '#e8c25a',
    oven: '#5b5b66',
    ovenGlow: '#ff7b2f',
    knife: '#dfe6ee',
    turkeyBody: '#8a5a2b',
    turkeyWing: '#6e4520',
    turkeyHead: '#c98f4e',
    farmerShirt: '#3f6fb5',
    farmerPants: '#4a3220',
    farmerSkin: '#e8b98a',
    farmerHat: '#d8b13c',
    hudBg: 'rgba(43, 26, 16, 0.72)',
    hudText: '#ffe9b0',
    danger: '#ff5a3c',
    ok: '#7ddc5f',
  },
};
