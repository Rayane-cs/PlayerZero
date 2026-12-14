import { getPlayerAnimation, PLAYER_RENDER_SCALE } from "../player-animations.js";

// Slash hit windows scaled from the previous 24-frame Niro sheets.
// Actual slash frames only; anticipation/recovery are inactive.
const VERTICAL_SLASH_ACTIVE_START = 2;
const VERTICAL_SLASH_ACTIVE_END = 4;
const DOWN_ATTACK_ACTIVE_START = 1;
const UP_ATTACK_ACTIVE_START = 2;
const UP_ATTACK_ACTIVE_END = 4;

function getVertices(shape) {
  if (Array.isArray(shape.points)) return shape.points;
  return [
    { x: shape.x, y: shape.y },
    { x: shape.x + shape.width, y: shape.y },
    { x: shape.x + shape.width, y: shape.y + shape.height },
    { x: shape.x, y: shape.y + shape.height },
  ];
}

function polygonsOverlap(left, right) {
  for (const vertices of [left, right]) {
    for (let index = 0; index < vertices.length; index += 1) {
      const start = vertices[index];
      const end = vertices[(index + 1) % vertices.length];
      const axis = { x: -(end.y - start.y), y: end.x - start.x };
      let leftMin = Infinity;
      let leftMax = -Infinity;
      let rightMin = Infinity;
      let rightMax = -Infinity;

      for (const point of left) {
        const projection = point.x * axis.x + point.y * axis.y;
        leftMin = Math.min(leftMin, projection);
        leftMax = Math.max(leftMax, projection);
      }
      for (const point of right) {
        const projection = point.x * axis.x + point.y * axis.y;
        rightMin = Math.min(rightMin, projection);
        rightMax = Math.max(rightMax, projection);
      }
      if (leftMax <= rightMin || rightMax <= leftMin) return false;
    }
  }
  return true;
}

export function createSwordCollisionShape(start, end, thickness) {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const length = Math.hypot(deltaX, deltaY);
  if (length === 0) return null;

  const offsetX = (-deltaY / length) * thickness / 2;
  const offsetY = (deltaX / length) * thickness / 2;
  return {
    points: [
      { x: start.x + offsetX, y: start.y + offsetY },
      { x: end.x + offsetX, y: end.y + offsetY },
      { x: end.x - offsetX, y: end.y - offsetY },
      { x: start.x - offsetX, y: start.y - offsetY },
    ],
  };
}

export function hitboxesOverlap(left, right) {
  if (!left || !right) return false;
  return polygonsOverlap(getVertices(left), getVertices(right));
}

export function getCollisionShapeCenter(shape) {
  const vertices = getVertices(shape);
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;

  for (const point of vertices) {
    left = Math.min(left, point.x);
    right = Math.max(right, point.x);
    top = Math.min(top, point.y);
    bottom = Math.max(bottom, point.y);
  }

  return { x: (left + right) / 2, y: (top + bottom) / 2 };
}

function getVerticalSlashCollisionShape(
  player,
  animation,
  frameIndex,
  renderHeight,
) {
  if (frameIndex < VERTICAL_SLASH_ACTIVE_START || frameIndex > VERTICAL_SLASH_ACTIVE_END) {
    return null;
  }

  const frame = animation.frames[frameIndex];
  const frameHeight = frame[3];
  const scale = renderHeight / frameHeight;
  const facing = player.facing < 0 ? -1 : 1;
  const centerX = player.x + player.width / 2;
  const bottomY = player.y + player.height;

  // Tall forward rectangle (independent of sprite transparency), mirrored by facing.
  const reach = 300 * scale;
  const width = 300 * scale;
  const top = bottomY - renderHeight + 10 * scale;
  const height = renderHeight - 20 * scale;

  return {
    x: facing > 0 ? centerX + reach - width : centerX - reach,
    y: top,
    width,
    height,
  };
}

function getDownAttackCollisionShape(
  player,
  animation,
  frameIndex,
  renderHeight,
) {
  if (frameIndex < DOWN_ATTACK_ACTIVE_START) return null;

  const frameHeight = animation.frames[frameIndex][3];
  const scale = renderHeight / frameHeight;
  const width = 300 * scale;
  const height = 30;
  const centerX = player.x + player.width / 2;
  const bottomY = player.y + player.height;

  return {
    x: centerX - width / 2,
    y: bottomY,
    width,
    height,
  };
}

function getUpAttackCollisionShape(
  player,
  animation,
  frameIndex,
  renderHeight,
) {
  if (
    frameIndex < UP_ATTACK_ACTIVE_START ||
    frameIndex > UP_ATTACK_ACTIVE_END
  ) {
    return null;
  }

  const frameHeight = animation.frames[frameIndex][3];
  const scale = renderHeight / frameHeight;
  const width = 60;
  const height = 300 * scale;
  const centerX = player.x + player.width / 2;
  const facing = player.facing < 0 ? -1 : 1;
  const centerY = player.y + player.height / 2;

  return {
    x: facing > 0 ? centerX : centerX - width,
    y: centerY - height / 2,
    width,
    height,
  };
}

export function getPlayerSwordCollisionShape(
  player,
  { renderHeight = player.height * PLAYER_RENDER_SCALE } = {},
) {
  if (player.attackTime <= 0) return null;

  const animation = getPlayerAnimation(
    player.animation,
    player.health,
    player.characterId || "character-one",
  );
  const frameIndex = Math.min(
    Math.floor((Number.isFinite(player.animationTime) ? player.animationTime : 0) * animation.fps),
    animation.frames.length - 1,
  );

  if (player.animation === "downAttack") {
    return getDownAttackCollisionShape(player, animation, frameIndex, renderHeight);
  }

  if (player.animation === "upAttack") {
    return getUpAttackCollisionShape(player, animation, frameIndex, renderHeight);
  }

  if (player.animation === "attack") {
    return getVerticalSlashCollisionShape(player, animation, frameIndex, renderHeight);
  }

  return null;
}
