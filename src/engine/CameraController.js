export const CAMERA_SETTINGS = Object.freeze({
  zoom: 0.8,
  minZoom: 0.8,
  maxZoom: 1.7,
  zoomSmoothing: 6,
  horizontalFollowSpeed: 10,
  verticalFollowSpeed: 12,
  horizontalDeadZone: 180,
  verticalAnchorRatio: 0.72,
  verticalDeadZoneTopPadding: 14,
  verticalDeadZoneBottomPadding: 28,
  upwardLookAheadSpeed: 0.08,
  upwardLookAheadMax: 72,
  downwardLookAheadSpeed: 0.06,
  downwardLookAheadMax: 44,
  verticalKeyLookOffset: 60,
  horizontalLookAhead: 36,
  maxHorizontalSpeed: 1150,
  maxVerticalSpeed: 1350,
  repositionDuration: 0.45,
  shakeDecay: 2.6,
  maxShakeOffsetX: 10,
  maxShakeOffsetY: 14,
  jumpShakeTrauma: 0.44,
  landShakeMinTrauma: 0.42,
  landShakeMaxTrauma: 0.62,
  damageShakeTrauma: 0.88,
});

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function exponentialDamping(current, target, smoothing, deltaTime) {
  return current + (target - current) * (1 - Math.exp(-smoothing * deltaTime));
}

function hasPressedKey(keys, pressedKeys) {
  for (const key of keys) {
    if (pressedKeys.has(key)) return true;
  }
  return false;
}

export class CameraController {
  constructor(settings = CAMERA_SETTINGS) {
    this.settings = settings;
    this.follow = { x: 0, y: 0 };
    this.position = {
      x: 0,
      y: 0,
      zoom: this.getTargetZoom(),
    };
    this.reposition = null;
    this.trauma = 0;
    this.shakeTime = 0;
    this.shakeAxisScale = { x: 1, y: 1 };
    this.shakeOffset = { x: 0, y: 0 };
  }

  getTargetZoom() {
    return clamp(this.settings.zoom, this.settings.minZoom, this.settings.maxZoom);
  }

  getWorldViewport(viewport, zoom = this.position.zoom) {
    return { width: viewport.width / zoom, height: viewport.height / zoom };
  }

  setPosition(x, y) {
    this.follow.x = x;
    this.follow.y = y;
    this.position.x = x;
    this.position.y = y;
  }

  addShake(amount, { x = 1, y = 1 } = {}) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (this.trauma <= 0) {
      this.shakeAxisScale = { x, y };
      this.shakeTime = 0;
    } else {
      this.shakeAxisScale = {
        x: Math.max(this.shakeAxisScale.x, x),
        y: Math.max(this.shakeAxisScale.y, y),
      };
    }
    this.trauma = clamp(this.trauma + amount, 0, 1);
  }

  clearShake() {
    this.trauma = 0;
    this.shakeTime = 0;
    this.shakeAxisScale = { x: 1, y: 1 };
    this.shakeOffset = { x: 0, y: 0 };
    this.position.x = this.follow.x;
    this.position.y = this.follow.y;
  }

  updateShakeOffset(deltaTime) {
    if (this.trauma <= 0) {
      this.shakeOffset = { x: 0, y: 0 };
      return;
    }

    if (deltaTime > 0) {
      this.trauma = Math.max(0, this.trauma - this.settings.shakeDecay * deltaTime);
      this.shakeTime += deltaTime;
    }
    if (this.trauma <= 0) {
      this.shakeOffset = { x: 0, y: 0 };
      return;
    }

    const strength = this.trauma * this.trauma;
    this.shakeOffset = {
      x:
        this.settings.maxShakeOffsetX *
        this.shakeAxisScale.x *
        strength *
        Math.sin(this.shakeTime * 47 + 0.8),
      y:
        this.settings.maxShakeOffsetY *
        this.shakeAxisScale.y *
        strength *
        Math.sin(this.shakeTime * 61 + 1.4),
    };
  }

  getVerticalFraming(player, worldViewport) {
    const halfHeight = (player.height || 0) / 2;
    const minBottomHalfCenter = Math.min(
      worldViewport.height * 0.5 + halfHeight,
      worldViewport.height * 0.72,
    );
    const maxSafeCenter = Math.max(
      minBottomHalfCenter,
      worldViewport.height - halfHeight - 28,
    );
    const anchorCenter = clamp(
      worldViewport.height * this.settings.verticalAnchorRatio,
      minBottomHalfCenter,
      maxSafeCenter,
    );
    const deadZoneMinimum = clamp(
      minBottomHalfCenter + this.settings.verticalDeadZoneTopPadding,
      minBottomHalfCenter,
      anchorCenter,
    );
    const deadZoneMaximum = clamp(
      anchorCenter + this.settings.verticalDeadZoneBottomPadding,
      anchorCenter,
      maxSafeCenter,
    );
    return {
      minBottomHalfCenter,
      anchorCenter,
      deadZoneMinimum,
      deadZoneMaximum,
    };
  }

  repositionTo(player, viewport, bounds, duration = 0) {
    this.clearShake();
    const targetZoom = this.getTargetZoom();
    const worldViewport = this.getWorldViewport(viewport, targetZoom);
    const target = this.getCenteredTarget(player, worldViewport, bounds);
    const start = this.clampTarget(
      this.follow.x,
      this.follow.y,
      bounds,
      worldViewport,
    );
    if (duration <= 0) {
      this.reposition = null;
      this.position.zoom = targetZoom;
      this.setPosition(target.x, target.y);
      return;
    }

    this.reposition = {
      startX: start.x,
      startY: start.y,
      targetX: target.x,
      targetY: target.y,
      elapsed: 0,
      duration,
    };
    this.setPosition(start.x, start.y);
  }

  getCenteredTarget(player, viewport, bounds) {
    const playerX = (player.renderX ?? player.x) + player.width / 2;
    const playerY = (player.renderY ?? player.y) + player.height / 2;
    const { anchorCenter } = this.getVerticalFraming(player, viewport);
    return this.clampTarget(
      playerX - viewport.width / 2,
      playerY - anchorCenter,
      bounds,
      viewport,
    );
  }

  clampTarget(x, y, bounds, viewport) {
    let minimumX = bounds.left;
    let maximumX = bounds.right - viewport.width;
    if (maximumX < minimumX) {
      minimumX = (bounds.left + maximumX) / 2;
      maximumX = minimumX;
    }

    let minimumY = bounds.top;
    let maximumY = bounds.bottom - viewport.height;
    if (maximumY < minimumY) {
      minimumY = (bounds.top + maximumY) / 2;
      maximumY = minimumY;
    }

    return {
      x: clamp(x, minimumX, maximumX),
      y: clamp(y, minimumY, maximumY),
    };
  }

  update(player, viewport, bounds, deltaTime, { updateShake = true } = {}) {
    this.position.zoom = exponentialDamping(
      this.position.zoom,
      this.getTargetZoom(),
      this.settings.zoomSmoothing,
      deltaTime,
    );
    const worldViewport = this.getWorldViewport(viewport);

    if (this.reposition) {
      const transition = this.reposition;
      transition.elapsed = Math.min(
        transition.elapsed + deltaTime,
        transition.duration,
      );
      const progress = transition.elapsed / transition.duration;
      const eased = 1 - (1 - progress) * (1 - progress) * (1 - progress);
      this.follow.x =
        transition.startX + (transition.targetX - transition.startX) * eased;
      this.follow.y =
        transition.startY + (transition.targetY - transition.startY) * eased;

      if (transition.elapsed >= transition.duration) {
        this.setPosition(transition.targetX, transition.targetY);
        this.reposition = null;
      }
      if (updateShake) this.updateShakeOffset(deltaTime);
      return this.applyOutputPosition(bounds, worldViewport);
    }

    const playerX = (player.renderX ?? player.x) + player.width / 2;
    const playerY = (player.renderY ?? player.y) + player.height / 2;
    const screenX = playerX - this.follow.x;
    const screenY = playerY - this.follow.y;
    const horizontalEdge =
      this.settings.horizontalDeadZone / 2 +
      player.facing * this.settings.horizontalLookAhead;

    let targetX = this.follow.x;
    const horizontalMinimum = worldViewport.width / 2 - horizontalEdge;
    const horizontalMaximum = worldViewport.width / 2 + horizontalEdge;
    if (screenX < horizontalMinimum) {
      targetX = playerX - horizontalMinimum;
    } else if (screenX > horizontalMaximum) {
      targetX = playerX - horizontalMaximum;
    }

    const {
      minBottomHalfCenter,
      anchorCenter,
      deadZoneMinimum,
      deadZoneMaximum,
    } = this.getVerticalFraming(player, worldViewport);
    let targetY = this.follow.y;

    if (player.climbing) {
      targetY = playerY - anchorCenter;
    } else if (screenY < deadZoneMinimum && !(player.velocityY < 0)) {
      targetY = playerY - deadZoneMinimum;
    } else if (screenY > deadZoneMaximum) {
      targetY = playerY - deadZoneMaximum;
    }

    // Hold up/down to look above/below the player.
    const verticalKeyInput =
      Number(hasPressedKey(player.climbUpKeys, player.keys)) -
      Number(hasPressedKey(player.climbDownKeys, player.keys));
    if (verticalKeyInput !== 0) {
      targetY -= verticalKeyInput * this.settings.verticalKeyLookOffset;
    }

    const target = this.clampTarget(targetX, targetY, bounds, worldViewport);
    const horizontalSmoothed = exponentialDamping(
      this.follow.x,
      target.x,
      this.settings.horizontalFollowSpeed,
      deltaTime,
    );
    const verticalSmoothed = exponentialDamping(
      this.follow.y,
      target.y,
      this.settings.verticalFollowSpeed,
      deltaTime,
    );
    const horizontalDistance = horizontalSmoothed - this.follow.x;
    const verticalDistance = verticalSmoothed - this.follow.y;
    const horizontalLimit = this.settings.maxHorizontalSpeed * deltaTime;
    const verticalLimit = this.settings.maxVerticalSpeed * deltaTime;

    this.follow.x += clamp(horizontalDistance, -horizontalLimit, horizontalLimit);
    this.follow.y += clamp(verticalDistance, -verticalLimit, verticalLimit);

    const clampedFollow = this.clampTarget(
      this.follow.x,
      this.follow.y,
      bounds,
      worldViewport,
    );
    this.follow.x = clampedFollow.x;
    this.follow.y = clampedFollow.y;

    if (updateShake) this.updateShakeOffset(deltaTime);
    return this.applyOutputPosition(bounds, worldViewport);
  }

  applyOutputPosition(bounds, viewport) {
    const clampedFollow = this.clampTarget(
      this.follow.x,
      this.follow.y,
      bounds,
      viewport,
    );
    this.follow.x = clampedFollow.x;
    this.follow.y = clampedFollow.y;

    const shaken = this.clampTarget(
      this.follow.x + this.shakeOffset.x,
      this.follow.y + this.shakeOffset.y,
      bounds,
      viewport,
    );
    this.position.x = shaken.x;
    this.position.y = shaken.y;
    return this.position;
  }

  clampedPosition(bounds, viewport) {
    return this.applyOutputPosition(bounds, viewport);
  }
}
