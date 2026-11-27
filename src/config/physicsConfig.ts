export const PHYSICS_CONFIG = {
  // Gravidade e limites globais
  GRAVITY_Y: 1200,
  MAX_VELOCITY_X: 175,
  MAX_VELOCITY_Y: 750,

  // Movimentação em terreno sólido (aceleração gradual de autômato de madeira)
  GROUND_ACCEL: 1100,
  GROUND_DRAG: 1400,

  // Movimentação no ar
  AIR_ACCEL: 900,
  AIR_DRAG: 450,

  // Movimentação no Tronco Deslizante (slippery)
  SLIPPERY_ACCEL: 450,
  SLIPPERY_DRAG: 110,

  // Pulo, Pulo Variável e Pulo Duplo
  JUMP_VELOCITY: -520,
  DOUBLE_JUMP_VELOCITY: -475,
  TRAMPOLINE_VELOCITY: -760,
  BOX_BOUNCE_VELOCITY: -440,
  VARIABLE_JUMP_CUTOFF: -150,
  VARIABLE_JUMP_MULTIPLIER: 0.5,

  // Game Feel (Coyote Time & Jump Buffering)
  COYOTE_TIME_MS: 100,
  JUMP_BUFFER_MS: 120,

  // Upgrade 1: Dash Quântico
  DASH_SPEED: 550,
  DASH_DURATION_MS: 150,
  DASH_COOLDOWN_MS: 1200,
  DASH_TURBO_COOLDOWN_MS: 650,

  // Upgrade 3: Wall-Slide & Wall-Jump
  WALL_SLIDE_MAX_FALL: 95,
  WALL_JUMP_X: 280,
  WALL_JUMP_Y: -500,
  WALL_JUMP_LOCK_MS: 150,

  // Estados, Combate e Dano
  MAX_HP: 3,
  IFRAMES_DURATION_MS: 1500,
  HURT_DURATION_MS: 300,
  INTERACT_DURATION_MS: 250,
  KNOCKBACK_X: 180,
  KNOCKBACK_Y: -250,
  HITSTOP_MS: 40,
} as const;
