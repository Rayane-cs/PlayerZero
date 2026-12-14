/**
 * BossAIConfig - Unified configuration for adaptive boss AI.
 * Combines MovePredictor and PredictiveAiming settings with counter mappings.
 */

import { PLAYER_ACTIONS } from "./MovePredictor.js";

export const BOSS_COUNTERS = Object.freeze({
  [PLAYER_ACTIONS.ATTACK]: ["stepBack", "block"],
  [PLAYER_ACTIONS.DOWN_ATTACK]: ["sidestep", "preemptiveAttack"],
  [PLAYER_ACTIONS.UP_ATTACK]: ["sidestep", "stepBack"],
  [PLAYER_ACTIONS.DASH]: ["sidestep", "block"],
  [PLAYER_ACTIONS.AIR_DASH]: ["sidestep", "preemptiveAttack"],
  [PLAYER_ACTIONS.JUMP]: ["preemptiveAttack", "stepBack"],
  [PLAYER_ACTIONS.DOUBLE_JUMP]: ["preemptiveAttack", "sidestep"],
  [PLAYER_ACTIONS.WALL_JUMP]: ["sidestep", "preemptiveAttack"],
  [PLAYER_ACTIONS.WALL_SLIDE]: ["preemptiveAttack", "stepBack"],
  [PLAYER_ACTIONS.POGO]: ["sidestep", "stepBack"],
  [PLAYER_ACTIONS.RUN]: ["preemptiveAttack", "sidestep"],
  [PLAYER_ACTIONS.HEAL]: ["preemptiveAttack", "stepBack"],
  [PLAYER_ACTIONS.IDLE]: [],
});

export const BOSS_COUNTER_ACTIONS = Object.freeze({
  stepBack: { name: "stepBack", cooldown: 1.0, minDistance: 120 },
  sidestep: { name: "sidestep", cooldown: 0.8, minDistance: 80 },
  block: { name: "block", cooldown: 1.5, minDistance: 0 },
  preemptiveAttack: { name: "preemptiveAttack", cooldown: 1.2, minDistance: 200 },
});

export const DEFAULT_BOSS_AI_CONFIG = Object.freeze({
  predictor: {
    order: 2,
    maxHistory: 200,
    decayFactor: 0.995,
    minConfidence: 0.35,
    counterChance: 0.65,
    reactionDelayMs: 220,
    decisionIntervalSeconds: 0.35,
  },
  aiming: {
    leadTime: 0.28,
    velocitySmoothingFrames: 5,
    clampToBounds: true,
  },
  movement: {
    speedMultiplier: 1.25,
    predictiveChase: true,
    walkRange: 320,
    walkSpeedMultiplier: 0.55,
  },
  attackSelection: {
    forwardJumpDistance: 320,
    forwardJumpChance: 0.25,
    closeAttackVariationChance: 0.2,
    groundSlamMinDistance: 240,
    groundSlamMaxDistance: 300,
    groundSlamChance: 0.15,
    groundSlamCooldownSeconds: 12,
    groundSlamRetrySeconds: 4,
  },
  counters: BOSS_COUNTERS,
  counterActions: BOSS_COUNTER_ACTIONS,
  debugEnabled: false,
  enabled: true,
});

export function createBossAIConfig(overrides = {}) {
  return {
    predictor: { ...DEFAULT_BOSS_AI_CONFIG.predictor, ...overrides.predictor },
    aiming: { ...DEFAULT_BOSS_AI_CONFIG.aiming, ...overrides.aiming },
    movement: { ...DEFAULT_BOSS_AI_CONFIG.movement, ...overrides.movement },
    attackSelection: {
      ...DEFAULT_BOSS_AI_CONFIG.attackSelection,
      ...overrides.attackSelection,
    },
    counters: { ...DEFAULT_BOSS_AI_CONFIG.counters, ...overrides.counters },
    counterActions: { ...DEFAULT_BOSS_AI_CONFIG.counterActions, ...overrides.counterActions },
    debugEnabled: overrides.debugEnabled ?? DEFAULT_BOSS_AI_CONFIG.debugEnabled,
    enabled: overrides.enabled ?? DEFAULT_BOSS_AI_CONFIG.enabled,
  };
}