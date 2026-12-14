/**
 * PredictiveAiming - Linear extrapolation for player position prediction.
 * Estimates future player position based on current velocity with smoothing.
 */

export const DEFAULT_AIMING_CONFIG = Object.freeze({
  leadTime: 0.25,
  velocitySmoothingFrames: 5,
  clampToBounds: true,
  debugEnabled: false,
});

export class PredictiveAiming {
  constructor(config = {}) {
    this.config = { ...DEFAULT_AIMING_CONFIG, ...config };
    this.velocityHistory = [];
    this.lastPosition = { x: 0, y: 0 };
    this.smoothedVelocity = { x: 0, y: 0 };
    this.debugEnabled = false;
    this.initialized = false;
    this.levelBounds = null;
  }

  update(player, deltaTime, levelBounds = null) {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0) return;
    const currentPos = { x: player.x, y: player.y };
    this.levelBounds = levelBounds || player.worldBounds || null;
    if (!this.initialized) {
      this.initialized = true;
      this.lastPosition = currentPos;
      return;
    }
    const rawVx = (currentPos.x - this.lastPosition.x) / deltaTime;
    const rawVy = (currentPos.y - this.lastPosition.y) / deltaTime;

    this.velocityHistory.push({ x: rawVx, y: rawVy });
    if (this.velocityHistory.length > this.config.velocitySmoothingFrames) {
      this.velocityHistory.shift();
    }

    let sumX = 0, sumY = 0;
    for (const v of this.velocityHistory) {
      sumX += v.x;
      sumY += v.y;
    }
    this.smoothedVelocity.x = sumX / this.velocityHistory.length;
    this.smoothedVelocity.y = sumY / this.velocityHistory.length;

    this.lastPosition = currentPos;
  }

  predictPosition(player, customLeadTime = null) {
    const leadTime = customLeadTime ?? this.config.leadTime;
    let predictedX = player.x + this.smoothedVelocity.x * leadTime;
    let predictedY = player.y + this.smoothedVelocity.y * leadTime;

    const bounds = this.levelBounds || player.worldBounds;
    if (this.config.clampToBounds && bounds) {
      predictedX = Math.max(bounds.left, Math.min(bounds.right - player.width, predictedX));
      predictedY = Math.max(bounds.top, Math.min(bounds.bottom - player.height, predictedY));
    }

    return { x: predictedX, y: predictedY };
  }

  getSmoothedVelocity() {
    return { ...this.smoothedVelocity };
  }

  getRawVelocity() {
    if (this.velocityHistory.length === 0) return { x: 0, y: 0 };
    const last = this.velocityHistory[this.velocityHistory.length - 1];
    return { x: last.x, y: last.y };
  }

  reset() {
    this.velocityHistory = [];
    this.lastPosition = { x: 0, y: 0 };
    this.smoothedVelocity = { x: 0, y: 0 };
    this.initialized = false;
    this.levelBounds = null;
  }

  setDebug(enabled) {
    this.debugEnabled = enabled;
  }

  getDebugInfo(player) {
    if (!this.debugEnabled) return null;
    const predicted = this.predictPosition(player);
    return {
      currentPos: { x: player.x.toFixed(1), y: player.y.toFixed(1) },
      predictedPos: { x: predicted.x.toFixed(1), y: predicted.y.toFixed(1) },
      smoothedVelocity: { x: this.smoothedVelocity.x.toFixed(1), y: this.smoothedVelocity.y.toFixed(1) },
      leadTime: this.config.leadTime,
    };
  }
}

export function createPredictiveAiming(config) {
  return new PredictiveAiming(config);
}