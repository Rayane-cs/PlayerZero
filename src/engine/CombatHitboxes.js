import { getPlayerAnimation, PLAYER_RENDER_SCALE } from "../player-animations.js";

const DOWN_ATTACK_SWORD_POSES = [
  null,
  { grip: { x: 108, y: 198 }, tip: { x: 190, y: 48 } },
  { grip: { x: 220, y: 190 }, tip: { x: 330, y: 98 } },
  { grip: { x: 226, y: 220 }, tip: { x: 350, y: 216 } },
  { grip: { x: 225, y: 210 }, tip: { x: 342, y: 300 } },
  { grip: { x: 220, y: 205 }, tip: { x: 338, y: 220 } },
  { grip: { x: 210, y: 208 }, tip: { x: 342, y: 302 } },
  { grip: { x: 192, y: 212 }, tip: { x: 345, y: 345 } },
  { grip: { x: 184, y: 214 }, tip: { x: 340, y: 340 } },
  { grip: { x: 180, y: 214 }, tip: { x: 350, y: 336 } },
];
const PLAYER_SWORD_POSES = {
  downAttack: DOWN_ATTACK_SWORD_POSES,
};

// Niro vertical forward slash (6x4, 24 frames, 18 fps).
// Actual slash frames only; anticipation/recovery are inactive.
const VERTICAL_SLASH_ACTIVE_START = 5;
const VERTICAL_SLASH_ACTIVE_END = 13;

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
  const reach = 165 * scale;
  const width = 150 * scale;
  const top = bottomY - renderHeight + 10 * scale;
  const height = renderHeight - 20 * scale;

  return {
    x: facing > 0 ? centerX + reach - width : centerX - reach,
    y: top,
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

  if (player.animation === "attack") {
    return getVerticalSlashCollisionShape(player, animation, frameIndex, renderHeight);
  }

  const poses = PLAYER_SWORD_POSES[player.animation];
  if (!poses) return null;
  const pose = poses[frameIndex];
  if (!pose) return null;

  const frame = animation.frames[frameIndex];
  const frameWidth = frame[2];
  const frameHeight = frame[3];
  const scale = renderHeight / frameHeight;
  const centerX = player.x + player.width / 2;
  const bottomY = player.y + player.height;
  const facing = player.facing < 0 ? -1 : 1;
  const toWorld = (point) => ({
    x: centerX + facing * (point.x - frameWidth / 2) * scale,
    y: bottomY - renderHeight + point.y * scale,
  });

  return createSwordCollisionShape(
    toWorld(pose.grip),
    toWorld(pose.tip),
    18 * scale,
  );
}
