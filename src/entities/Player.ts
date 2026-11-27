import Phaser from 'phaser';
import { SkinId, UpgradeType } from '../config/levelsConfig';
import { PHYSICS_CONFIG } from '../config/physicsConfig';
import { EventBus, GameEvents } from '../core/EventBus';
import { SaveManager } from '../core/SaveManager';
import { AudioManager } from '../systems/AudioManager';

export enum PlayerState {
  IDLE = 'IDLE',
  RUN = 'RUN',
  JUMP = 'JUMP',
  DOUBLE_JUMP = 'DOUBLE_JUMP',
  FALL = 'FALL',
  WALL_SLIDE = 'WALL_SLIDE',
  DASH = 'DASH',
  INTERACT = 'INTERACT',
  HURT = 'HURT',
  DEAD = 'DEAD',
}

interface PlayerKeys {
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  up: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
  e: Phaser.Input.Keyboard.Key;
  enter: Phaser.Input.Keyboard.Key;
  q: Phaser.Input.Keyboard.Key;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  public playerState: PlayerState = PlayerState.IDLE;
  public hp: number = PHYSICS_CONFIG.MAX_HP;
  public maxHp: number = PHYSICS_CONFIG.MAX_HP;
  public skinId: SkinId;

  // Upgrades ativos no setor
  public hasDashUpgrade = false;
  public hasDoubleJumpUpgrade = false;
  public hasWallJumpUpgrade = false;

  private keys!: PlayerKeys;
  private coyoteTimerMs = 0;
  private jumpBufferTimerMs = 0;
  private hurtTimerMs = 0;
  private interactTimerMs = 0;
  private iframeTimerMs = 0;

  // Dash e Pulo Duplo / Wall-Jump
  private dashTimerMs = 0;
  private dashCooldownMs = 0;
  private dashDir = 1;
  private afterimageAccumMs = 0;
  private usedDoubleJump = false;
  private isVariableJumpActive = false;
  private doubleJumpAnimTimerMs = 0;
  private wallJumpLockTimerMs = 0;

  private onSlipperySurface = false;
  private wasGrounded = false;
  private spawnX: number;
  private spawnY: number;

  private coreGlow!: Phaser.GameObjects.Arc;
  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private slideEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  public ridingPlatformDeltaX = 0;
  public ridingPlatformDeltaY = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    initialUpgrades: UpgradeType[] = []
  ) {
    const selectedSkin = SaveManager.getSelectedSkin();
    super(scene, x, y, `${selectedSkin}_idle`, 0);
    this.skinId = selectedSkin;
    this.spawnX = x;
    this.spawnY = y;

    initialUpgrades.forEach((u) => this.enableUpgradeFlag(u));

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.5);
    this.setDepth(20);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(15, 26);
    body.setOffset(8.5, 6);
    body.setMaxVelocity(PHYSICS_CONFIG.MAX_VELOCITY_X, PHYSICS_CONFIG.MAX_VELOCITY_Y);
    body.setDragX(PHYSICS_CONFIG.GROUND_DRAG);
    body.setCollideWorldBounds(false);

    this.setupCoreGlow();
    this.setupParticles();
    this.setupInput();
    this.play(`${this.skinId}-idle`, true);
    this.playTeleportEffect(x, y, 'appear');
    this.emitDashStatus();
  }

  private enableUpgradeFlag(upgrade: UpgradeType): void {
    if (upgrade === 'dash') this.hasDashUpgrade = true;
    if (upgrade === 'double_jump') this.hasDoubleJumpUpgrade = true;
    if (upgrade === 'wall_jump') this.hasWallJumpUpgrade = true;
  }

  public grantUpgrade(upgrade: UpgradeType): void {
    this.enableUpgradeFlag(upgrade);
    this.dashCooldownMs = 0;
    this.usedDoubleJump = false;
    this.emitDashStatus();
  }

  public isDashing(): boolean {
    return this.playerState === PlayerState.DASH && this.dashTimerMs > 0;
  }

  public bounceFromTrampoline(velocityY: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(velocityY);
    this.isVariableJumpActive = false;
    this.usedDoubleJump = false;
    this.coyoteTimerMs = 0;
    this.jumpBufferTimerMs = 0;
    this.playerState = PlayerState.JUMP;
    this.slideEmitter.explode(10, this.x, this.y + 18);
  }

  public playTeleportEffect(x: number, y: number, mode: 'appear' | 'disappear'): void {
    const texKey = mode === 'appear' ? 'arbo_appear' : 'arbo_disappear';
    const animKey = mode === 'appear' ? 'teleport-appear' : 'teleport-disappear';
    if (!this.scene.textures.exists(texKey)) return;

    const fx = this.scene.add.sprite(x, y, texKey, 0).setScale(1.1).setDepth(28);
    fx.setTint(0x00f0ff);
    fx.play(animKey);
    fx.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      fx.destroy();
    });
  }

  private setupCoreGlow(): void {
    this.coreGlow = this.scene.add.circle(this.x, this.y, 16, 0x00f0ff, 0.14);
    this.coreGlow.setStrokeStyle(1.5, 0x00f0ff, 0.35);
    this.coreGlow.setDepth(19);
  }

  private setupParticles(): void {
    this.dustEmitter = this.scene.add.particles(0, 0, 'dust_particle', {
      speed: { min: 20, max: 65 },
      angle: { min: 200, max: 340 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.75, end: 0 },
      lifespan: 280,
      emitting: false,
    });
    this.dustEmitter.setDepth(18);

    this.slideEmitter = this.scene.add.particles(0, 0, 'ice_particle', {
      speed: { min: 25, max: 85 },
      angle: { min: 180, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x00f0ff, 0x39ff14],
      lifespan: 250,
      emitting: false,
    });
    this.slideEmitter.setDepth(18);
  }

  private setupInput(): void {
    const kb = this.scene.input.keyboard;
    if (!kb) return;

    this.keys = {
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
    };
  }

  public setSlipperySurface(isSlippery: boolean): void {
    this.onSlipperySurface = isSlippery;
  }

  public isInteractJustPressed(): boolean {
    if (!this.keys || this.playerState === PlayerState.DEAD) return false;
    return (
      Phaser.Input.Keyboard.JustDown(this.keys.e) ||
      Phaser.Input.Keyboard.JustDown(this.keys.enter)
    );
  }

  public triggerInteractAnimation(): void {
    if (this.playerState === PlayerState.DEAD || this.playerState === PlayerState.HURT) return;
    this.playerState = PlayerState.INTERACT;
    this.interactTimerMs = PHYSICS_CONFIG.INTERACT_DURATION_MS;
  }

  public setCheckpoint(x: number, y: number): void {
    this.spawnX = x;
    this.spawnY = y;
    if (this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + 1);
      EventBus.emit(GameEvents.PLAYER_HEALTH_CHANGED, {
        current: this.hp,
        max: this.maxHp,
      });
    }
  }

  public takeDamage(amount: number, sourceX?: number): void {
    if (
      this.playerState === PlayerState.DEAD ||
      this.iframeTimerMs > 0 ||
      this.isDashing()
    ) {
      return;
    }

    this.hp = Math.max(0, this.hp - amount);
    EventBus.emit(GameEvents.PLAYER_HEALTH_CHANGED, {
      current: this.hp,
      max: this.maxHp,
    });

    AudioManager.playHurt();
    this.scene.cameras.main.shake(120, 0.006);

    if (this.hp <= 0) {
      this.killInstant();
      return;
    }

    this.playerState = PlayerState.HURT;
    this.hurtTimerMs = PHYSICS_CONFIG.HURT_DURATION_MS;
    this.iframeTimerMs = PHYSICS_CONFIG.IFRAMES_DURATION_MS;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setMaxVelocity(PHYSICS_CONFIG.MAX_VELOCITY_X, PHYSICS_CONFIG.MAX_VELOCITY_Y);
    const dir = sourceX !== undefined ? (this.x < sourceX ? -1 : 1) : this.flipX ? 1 : -1;
    body.setAccelerationX(0);
    body.setVelocity(dir * PHYSICS_CONFIG.KNOCKBACK_X, PHYSICS_CONFIG.KNOCKBACK_Y);
  }

  public killInstant(): void {
    if (this.playerState === PlayerState.DEAD) return;

    this.playerState = PlayerState.DEAD;
    this.hp = 0;
    EventBus.emit(GameEvents.PLAYER_HEALTH_CHANGED, {
      current: 0,
      max: this.maxHp,
    });
    EventBus.emit(GameEvents.PLAYER_DIED);

    AudioManager.playHurt();
    this.scene.cameras.main.shake(160, 0.009);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setAcceleration(0, 0);
    body.setVelocity(0, 0);
    body.enable = false;

    this.playTeleportEffect(this.x, this.y, 'disappear');
    this.setTint(0xff1e56);

    this.scene.tweens.add({
      targets: [this, this.coreGlow],
      alpha: 0,
      scale: 0.4,
      duration: 300,
      onComplete: () => {
        this.respawnAtCheckpoint();
      },
    });
  }

  public respawnAtCheckpoint(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.setPosition(this.spawnX, this.spawnY);
    body.reset(this.spawnX, this.spawnY);
    body.setAllowGravity(true);
    body.setMaxVelocity(PHYSICS_CONFIG.MAX_VELOCITY_X, PHYSICS_CONFIG.MAX_VELOCITY_Y);
    body.enable = true;

    this.hp = this.maxHp;
    this.playerState = PlayerState.IDLE;
    this.iframeTimerMs = 900;
    this.hurtTimerMs = 0;
    this.dashTimerMs = 0;
    this.dashCooldownMs = 0;
    this.coyoteTimerMs = 0;
    this.jumpBufferTimerMs = 0;
    this.usedDoubleJump = false;

    this.clearTint();
    this.setAlpha(1);
    this.setScale(1.5);
    this.coreGlow.setAlpha(1);
    this.coreGlow.setScale(1);

    EventBus.emit(GameEvents.PLAYER_HEALTH_CHANGED, {
      current: this.hp,
      max: this.maxHp,
    });
    this.emitDashStatus();
    this.playTeleportEffect(this.spawnX, this.spawnY, 'appear');
  }

  private getEffectiveDashCooldown(): number {
    return this.hasWallJumpUpgrade
      ? PHYSICS_CONFIG.DASH_TURBO_COOLDOWN_MS
      : PHYSICS_CONFIG.DASH_COOLDOWN_MS;
  }

  private emitDashStatus(): void {
    const maxCd = this.getEffectiveDashCooldown();
    const ratio = this.hasDashUpgrade
      ? Phaser.Math.Clamp(1 - this.dashCooldownMs / maxCd, 0, 1)
      : 0;
    EventBus.emit(GameEvents.PLAYER_DASH_UPDATED, {
      unlocked: this.hasDashUpgrade,
      readyRatio: ratio,
      hasDoubleJump: this.hasDoubleJumpUpgrade,
      hasWallJump: this.hasWallJumpUpgrade,
    });
  }

  private spawnAfterimage(): void {
    const ghost = this.scene.add
      .sprite(this.x, this.y, this.texture.key, this.frame.name)
      .setScale(this.scaleX, this.scaleY)
      .setFlipX(this.flipX)
      .setTint(0x00f0ff)
      .setAlpha(0.55)
      .setDepth(18);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      scale: 1.2,
      duration: 180,
      onComplete: () => ghost.destroy(),
    });
  }

  public preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (!this.body || !this.keys) return;

    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.ridingPlatformDeltaX !== 0 || this.ridingPlatformDeltaY !== 0) {
      this.x += this.ridingPlatformDeltaX;
      this.y += this.ridingPlatformDeltaY;
      this.ridingPlatformDeltaX = 0;
      this.ridingPlatformDeltaY = 0;
    }

    this.coreGlow.setPosition(this.x, this.y + 2);

    if (this.playerState === PlayerState.DEAD) {
      return;
    }

    // Cooldown do Dash Quântico
    if (this.dashCooldownMs > 0) {
      this.dashCooldownMs = Math.max(0, this.dashCooldownMs - delta);
      this.emitDashStatus();
    }

    if (this.wallJumpLockTimerMs > 0) {
      this.wallJumpLockTimerMs = Math.max(0, this.wallJumpLockTimerMs - delta);
    }

    if (this.doubleJumpAnimTimerMs > 0) {
      this.doubleJumpAnimTimerMs = Math.max(0, this.doubleJumpAnimTimerMs - delta);
    }

    // Piscar de i-frames
    if (this.iframeTimerMs > 0) {
      this.iframeTimerMs = Math.max(0, this.iframeTimerMs - delta);
      if (this.iframeTimerMs > 0) {
        this.setAlpha(Math.sin(time * 0.035) > 0 ? 0.38 : 0.95);
      } else {
        this.setAlpha(1);
      }
    } else {
      this.setAlpha(1);
    }

    const isGrounded = body.blocked.down || body.touching.down;

    if (isGrounded && !this.wasGrounded) {
      this.dustEmitter.explode(6, this.x, this.y + 20);
      AudioManager.playLand();
    }
    if (isGrounded) {
      this.usedDoubleJump = false;
      this.coyoteTimerMs = PHYSICS_CONFIG.COYOTE_TIME_MS;
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - delta);
    }
    this.wasGrounded = isGrounded;

    // Tratamento ativo do DASH QUÂNTICO
    if (this.playerState === PlayerState.DASH) {
      this.dashTimerMs -= delta;
      this.afterimageAccumMs += delta;
      if (this.afterimageAccumMs >= 28) {
        this.afterimageAccumMs = 0;
        this.spawnAfterimage();
      }
      body.setVelocity(this.dashDir * PHYSICS_CONFIG.DASH_SPEED, 0);

      if (this.dashTimerMs <= 0) {
        body.setAllowGravity(true);
        body.setMaxVelocity(PHYSICS_CONFIG.MAX_VELOCITY_X, PHYSICS_CONFIG.MAX_VELOCITY_Y);
        body.setVelocityX(this.dashDir * PHYSICS_CONFIG.MAX_VELOCITY_X);
        this.playerState = isGrounded ? PlayerState.IDLE : PlayerState.FALL;
      }
      return;
    }

    // Tratamento de HURT
    if (this.playerState === PlayerState.HURT) {
      this.hurtTimerMs -= delta;
      this.play(`${this.skinId}-hit`, true);
      if (this.hurtTimerMs <= 0) {
        this.playerState = isGrounded ? PlayerState.IDLE : PlayerState.FALL;
      }
      this.onSlipperySurface = false;
      return;
    }

    // Acionamento do DASH QUÂNTICO (Upgrade 1 — Tecla Q)
    const dashJustPressed = Phaser.Input.Keyboard.JustDown(this.keys.q);

    if (this.hasDashUpgrade && dashJustPressed && this.dashCooldownMs <= 0) {
      const moveLeft = this.keys.left.isDown || this.keys.a.isDown;
      const moveRight = this.keys.right.isDown || this.keys.d.isDown;
      this.dashDir = moveLeft ? -1 : moveRight ? 1 : this.flipX ? -1 : 1;
      this.setFlipX(this.dashDir < 0);

      this.playerState = PlayerState.DASH;
      this.dashTimerMs = PHYSICS_CONFIG.DASH_DURATION_MS;
      this.dashCooldownMs = this.getEffectiveDashCooldown();
      this.afterimageAccumMs = 0;

      AudioManager.playDash();
      this.slideEmitter.explode(10, this.x, this.y);
      this.spawnAfterimage();

      body.setAllowGravity(false);
      body.setMaxVelocity(PHYSICS_CONFIG.DASH_SPEED, PHYSICS_CONFIG.MAX_VELOCITY_Y);
      body.setAccelerationX(0);
      body.setVelocity(this.dashDir * PHYSICS_CONFIG.DASH_SPEED, 0);
      this.emitDashStatus();
      return;
    }

    // Jump Buffering
    const jumpJustPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w) ||
      Phaser.Input.Keyboard.JustDown(this.keys.up);

    if (jumpJustPressed) {
      this.jumpBufferTimerMs = PHYSICS_CONFIG.JUMP_BUFFER_MS;
    } else {
      this.jumpBufferTimerMs = Math.max(0, this.jumpBufferTimerMs - delta);
    }

    const jumpHeld =
      this.keys.space.isDown || this.keys.w.isDown || this.keys.up.isDown;

    // Input Horizontal
    const moveLeft = this.keys.left.isDown || this.keys.a.isDown;
    const moveRight = this.keys.right.isDown || this.keys.d.isDown;
    const dirX = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

    if (this.wallJumpLockTimerMs <= 0) {
      if (isGrounded) {
        if (this.onSlipperySurface) {
          body.setDragX(PHYSICS_CONFIG.SLIPPERY_DRAG);
          body.setAccelerationX(dirX * PHYSICS_CONFIG.SLIPPERY_ACCEL);
        } else {
          body.setDragX(PHYSICS_CONFIG.GROUND_DRAG);
          body.setAccelerationX(dirX * PHYSICS_CONFIG.GROUND_ACCEL);
        }
      } else {
        body.setDragX(PHYSICS_CONFIG.AIR_DRAG);
        body.setAccelerationX(dirX * PHYSICS_CONFIG.AIR_ACCEL);
      }

      if (dirX < 0) {
        this.setFlipX(true);
      } else if (dirX > 0) {
        this.setFlipX(false);
      }
    }

    // Verificação de WALL-SLIDE (Upgrade 3)
    const touchingLeftWall = body.blocked.left;
    const touchingRightWall = body.blocked.right;
    const isWallSliding =
      this.hasWallJumpUpgrade &&
      !isGrounded &&
      body.velocity.y > 0 &&
      ((touchingLeftWall && moveLeft) || (touchingRightWall && moveRight));

    if (isWallSliding) {
      if (body.velocity.y > PHYSICS_CONFIG.WALL_SLIDE_MAX_FALL) {
        body.setVelocityY(PHYSICS_CONFIG.WALL_SLIDE_MAX_FALL);
      }
      if (Math.random() < 0.25) {
        this.dustEmitter.explode(1, this.x + (touchingLeftWall ? -10 : 10), this.y);
      }
    }

    // 1. Pulo Normal (Chão / Coyote Time)
    if (this.jumpBufferTimerMs > 0 && this.coyoteTimerMs > 0) {
      body.setVelocityY(PHYSICS_CONFIG.JUMP_VELOCITY);
      this.isVariableJumpActive = true;
      this.jumpBufferTimerMs = 0;
      this.coyoteTimerMs = 0;
      this.dustEmitter.explode(5, this.x, this.y + 20);
      AudioManager.playJump();
    }
    // 2. Wall-Jump (Upgrade 3)
    else if (
      this.hasWallJumpUpgrade &&
      jumpJustPressed &&
      !isGrounded &&
      (touchingLeftWall || touchingRightWall)
    ) {
      const pushDir = touchingLeftWall ? 1 : -1;
      this.wallJumpLockTimerMs = PHYSICS_CONFIG.WALL_JUMP_LOCK_MS;
      this.setFlipX(pushDir < 0);
      body.setVelocity(pushDir * PHYSICS_CONFIG.WALL_JUMP_X, PHYSICS_CONFIG.WALL_JUMP_Y);
      this.isVariableJumpActive = false;
      this.jumpBufferTimerMs = 0;
      this.usedDoubleJump = false; // Permite ainda usar o pulo duplo após wall-jump!
      this.slideEmitter.explode(8, this.x, this.y);
      AudioManager.playJump();
    }
    // 3. Pulo Duplo Quântico no Ar (Upgrade 2)
    else if (
      this.hasDoubleJumpUpgrade &&
      jumpJustPressed &&
      !isGrounded &&
      this.coyoteTimerMs <= 0 &&
      !this.usedDoubleJump
    ) {
      this.usedDoubleJump = true;
      this.isVariableJumpActive = false;
      this.doubleJumpAnimTimerMs = 340;
      this.jumpBufferTimerMs = 0;
      body.setVelocityY(PHYSICS_CONFIG.DOUBLE_JUMP_VELOCITY);
      this.slideEmitter.explode(12, this.x, this.y + 18);
      AudioManager.playJump();
    }

    // Pulo Variável (apenas corta pulos normais iniciados pelo botão de pulo, nunca trampolins!)
    if (body.velocity.y >= 0) {
      this.isVariableJumpActive = false;
    } else if (
      this.isVariableJumpActive &&
      !jumpHeld &&
      body.velocity.y < PHYSICS_CONFIG.VARIABLE_JUMP_CUTOFF
    ) {
      body.setVelocityY(body.velocity.y * PHYSICS_CONFIG.VARIABLE_JUMP_MULTIPLIER);
      this.isVariableJumpActive = false;
    }

    // Tratamento de INTERACT
    if (this.playerState === PlayerState.INTERACT) {
      this.interactTimerMs -= delta;
      if (this.interactTimerMs <= 0) {
        this.playerState = isGrounded ? PlayerState.IDLE : PlayerState.FALL;
      }
    }

    // Máquina de Estados
    if (this.playerState !== PlayerState.INTERACT) {
      if (isWallSliding) {
        this.playerState = PlayerState.WALL_SLIDE;
      } else if (!isGrounded) {
        if (this.doubleJumpAnimTimerMs > 0) {
          this.playerState = PlayerState.DOUBLE_JUMP;
        } else {
          this.playerState = body.velocity.y < 0 ? PlayerState.JUMP : PlayerState.FALL;
        }
      } else if (Math.abs(body.velocity.x) > 12) {
        this.playerState = PlayerState.RUN;
      } else {
        this.playerState = PlayerState.IDLE;
      }
    }

    this.updateAnimation();
    this.onSlipperySurface = false;
  }

  private updateAnimation(): void {
    switch (this.playerState) {
      case PlayerState.IDLE:
      case PlayerState.INTERACT:
        this.play(`${this.skinId}-idle`, true);
        break;
      case PlayerState.RUN:
        this.play(`${this.skinId}-run`, true);
        break;
      case PlayerState.JUMP:
        this.play(`${this.skinId}-jump`, true);
        break;
      case PlayerState.DOUBLE_JUMP:
        this.play(`${this.skinId}-double-jump`, true);
        break;
      case PlayerState.FALL:
        this.play(`${this.skinId}-fall`, true);
        break;
      case PlayerState.WALL_SLIDE:
        this.play(`${this.skinId}-wall-jump`, true);
        break;
      case PlayerState.HURT:
        this.play(`${this.skinId}-hit`, true);
        break;
      default:
        break;
    }
  }
}
