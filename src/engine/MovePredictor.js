/**
 * MovePredictor - Engine-independent Markov chain / N-gram player action predictor.
 * Records player actions and predicts the next action based on transition frequencies.
 */

export const PLAYER_ACTIONS = Object.freeze({
  IDLE: "idle",
  WALK: "walk",
  RUN: "run",
  JUMP: "jump",
  DOUBLE_JUMP: "doubleJump",
  WALL_JUMP: "wallJump",
  WALL_SLIDE: "wallSlide",
  POGO: "pogo",
  DASH: "dash",
  AIR_DASH: "airDash",
  ATTACK: "attack",
  DOWN_ATTACK: "downAttack",
  UP_ATTACK: "upAttack",
  HEAL: "heal",
  CLIMB: "climb",
  HURT: "hurt",
});

export const DEFAULT_CONFIG = Object.freeze({
  order: 2,
  maxHistory: 200,
  decayFactor: 0.995,
  minConfidence: 0.35,
  counterChance: 0.7,
  reactionDelayMs: 200,
});

function createTransitionKey(actions, order) {
  return actions.slice(-order).join("|");
}

function getActionFromAnimation(animation) {
  if (Object.values(PLAYER_ACTIONS).includes(animation)) return animation;
  const map = {
    idle: PLAYER_ACTIONS.IDLE,
    walk: PLAYER_ACTIONS.WALK,
    run: PLAYER_ACTIONS.RUN,
    jump: PLAYER_ACTIONS.JUMP,
    jumpAscent: PLAYER_ACTIONS.JUMP,
    midair: PLAYER_ACTIONS.JUMP,
    fall: PLAYER_ACTIONS.JUMP,
    land: PLAYER_ACTIONS.IDLE,
    dash: PLAYER_ACTIONS.DASH,
    airdash: PLAYER_ACTIONS.AIR_DASH,
    attack: PLAYER_ACTIONS.ATTACK,
    downAttack: PLAYER_ACTIONS.DOWN_ATTACK,
    upAttack: PLAYER_ACTIONS.UP_ATTACK,
    heal: PLAYER_ACTIONS.HEAL,
    climb: PLAYER_ACTIONS.CLIMB,
    climbDown: PLAYER_ACTIONS.CLIMB,
    wallSlide: PLAYER_ACTIONS.WALL_SLIDE,
    damage: PLAYER_ACTIONS.HURT,
    death: PLAYER_ACTIONS.HURT,
    hurt: PLAYER_ACTIONS.HURT,
    lookUp: PLAYER_ACTIONS.IDLE,
    lookDown: PLAYER_ACTIONS.IDLE,
  };
  return map[animation] || PLAYER_ACTIONS.IDLE;
}

export class MovePredictor {
  constructor(config = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.history = [];
    this.transitions = new Map();
    this.lastRecordedAction = null;
    this.pendingPrediction = null;
    this.reactionTimer = 0;
    this.debugEnabled = false;
  }

  recordAction(animation) {
    const action = getActionFromAnimation(animation);
    if (action === this.lastRecordedAction) return;
    this.history.push(action);
    if (this.history.length > this.config.maxHistory) {
      this.history.shift();
    }
    if (this.history.length >= 2) {
      for (let order = 1; order <= this.config.order; order++) {
        if (this.history.length > order) {
          const key = createTransitionKey(this.history.slice(0, -1), order);
          const nextAction = this.history[this.history.length - 1];
          if (!this.transitions.has(key)) {
            this.transitions.set(key, new Map());
          }
          const counts = this.transitions.get(key);
          counts.set(nextAction, (counts.get(nextAction) || 0) + 1);
        }
      }
    }
    this.lastRecordedAction = action;
    this.applyDecay();
  }

  applyDecay() {
    if (this.config.decayFactor >= 1) return;
    for (const [key, counts] of this.transitions) {
      for (const [action, count] of counts) {
        const newCount = count * this.config.decayFactor;
        if (newCount < 0.5) {
          counts.delete(action);
        } else {
          counts.set(action, newCount);
        }
      }
      if (counts.size === 0) {
        this.transitions.delete(key);
      }
    }
  }

  predict() {
    if (this.history.length < 2) return null;

    for (let order = this.config.order; order >= 1; order--) {
      if (this.history.length > order) {
        const key = createTransitionKey(this.history, order);
        const counts = this.transitions.get(key);
        if (counts && counts.size > 0) {
          let bestAction = null;
          let bestCount = 0;
          let total = 0;
          for (const [action, count] of counts) {
            total += count;
            if (count > bestCount) {
              bestCount = count;
              bestAction = action;
            }
          }
          const confidence = total > 0 ? bestCount / total : 0;
          if (confidence >= this.config.minConfidence) {
            return { action: bestAction, confidence, order };
          }
        }
      }
    }
    return null;
  }

  update(deltaTime) {
    if (this.reactionTimer > 0) {
      this.reactionTimer -= deltaTime * 1000;
      if (this.reactionTimer <= 0) {
        this.reactionTimer = 0;
        this.pendingPrediction = null;
      }
    }
  }

  requestCounter() {
    const prediction = this.predict();
    if (!prediction) return null;
    if (Math.random() > this.config.counterChance) return null;
    this.pendingPrediction = prediction;
    this.reactionTimer = this.config.reactionDelayMs;
    return prediction;
  }

  getPendingCounter() {
    if (this.reactionTimer > 0) return null;
    const prediction = this.pendingPrediction;
    this.pendingPrediction = null;
    return prediction;
  }

  reset() {
    this.history = [];
    this.transitions.clear();
    this.lastRecordedAction = null;
    this.pendingPrediction = null;
    this.reactionTimer = 0;
  }

  setDebug(enabled) {
    this.debugEnabled = enabled;
  }

  getDebugInfo() {
    if (!this.debugEnabled) return null;
    const prediction = this.predict();
    return {
      historyLength: this.history.length,
      recentActions: this.history.slice(-5),
      prediction: prediction ? { action: prediction.action, confidence: prediction.confidence.toFixed(2), order: prediction.order } : null,
      pendingCounter: this.pendingPrediction ? { action: this.pendingPrediction.action, confidence: this.pendingPrediction.confidence.toFixed(2) } : null,
      reactionTimer: this.reactionTimer,
      transitionCount: this.transitions.size,
    };
  }
}

export function createMovePredictor(config) {
  return new MovePredictor(config);
}