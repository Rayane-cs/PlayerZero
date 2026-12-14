import { PLAYER_MOVEMENT_CONFIG } from "../../PlayerMovementConfig.js";

const COLLISION_EPSILON = 1e-6;
const MAX_GROUNDING_STEP = PLAYER_MOVEMENT_CONFIG.maxCollisionStep;
const GROUND_SAMPLES = [0.1, 0.5, 0.9];

function getPolygonSurfaceY(points, x) {
  const intersections = [];
  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    if (
      (start.x <= x && end.x > x) ||
      (end.x <= x && start.x > x)
    ) {
      intersections.push(
        start.y + ((x - start.x) / (end.x - start.x)) * (end.y - start.y),
      );
    }
  }
  return intersections.length ? Math.min(...intersections) : null;
}

function getSurfaceYAtX(surface, x) {
  if (Array.isArray(surface.points)) {
    return getPolygonSurfaceY(surface.points, x);
  }
  return x >= surface.x && x <= surface.x + surface.width
    ? surface.y
    : null;
}

function findLandingSurface(
  enemy,
  collisionRects,
  previousY,
  previousFootY,
  nextFootY,
) {
  let landingY = null;
  for (const surface of collisionRects) {
    if (String(surface.type).toLowerCase() === "door") continue;
    for (const sample of GROUND_SAMPLES) {
      const x = enemy.x + enemy.width * sample;
      const surfaceY = getSurfaceYAtX(surface, x);
      if (surfaceY === null) continue;

      const crossedSurface =
        previousFootY <= surfaceY + COLLISION_EPSILON &&
        nextFootY >= surfaceY;
      const spawnedInsideSurface =
        previousFootY > surfaceY + COLLISION_EPSILON &&
        previousY < surfaceY &&
        nextFootY >= surfaceY;
      if (
        (crossedSurface || spawnedInsideSurface) &&
        (landingY === null || surfaceY < landingY)
      ) {
        landingY = surfaceY;
      }
    }
  }
  return landingY;
}

export function updateEnemyGrounding(enemy, collisionRects, deltaSeconds) {
  const delta = Math.max(0, Number.isFinite(deltaSeconds) ? deltaSeconds : 0);
  if (!collisionRects?.length || delta === 0) return;

  const contactRatio = enemy.groundContactRatio ?? 1;
  const contactHeight = enemy.height * contactRatio;
  const stepCount = Math.max(
    1,
    Math.ceil(
      (PLAYER_MOVEMENT_CONFIG.maxFallSpeed * delta) / MAX_GROUNDING_STEP,
    ),
  );
  const stepTime = delta / stepCount;
  enemy.fallVelocityY = enemy.fallVelocityY || 0;
  enemy.grounded = false;

  for (let step = 0; step < stepCount; step += 1) {
    const previousY = enemy.y;
    const previousFootY = previousY + contactHeight;
    enemy.fallVelocityY = Math.min(
      enemy.fallVelocityY + PLAYER_MOVEMENT_CONFIG.gravityFall * stepTime,
      PLAYER_MOVEMENT_CONFIG.maxFallSpeed,
    );
    enemy.y += enemy.fallVelocityY * stepTime;
    const nextFootY = enemy.y + contactHeight;
    const landingY = findLandingSurface(
      enemy,
      collisionRects,
      previousY,
      previousFootY,
      nextFootY,
    );

    if (landingY !== null) {
      enemy.y = landingY - contactHeight;
      enemy.fallVelocityY = 0;
      enemy.grounded = true;
      break;
    }
  }
}
