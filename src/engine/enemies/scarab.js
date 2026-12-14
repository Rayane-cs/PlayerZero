import {
  createAncientEnemy,
  getAncientEnemyAttackCollisionShape,
  renderAncientEnemy,
  updateAncientEnemy,
} from "./ancient-enemy.js";

export function createScarabEnemy(enemy, flightContext) {
  return createAncientEnemy(enemy, "Scarab", flightContext);
}

export function updateScarabEnemy(
  enemy,
  player,
  deltaSeconds,
  worldBounds,
  collisionRects,
) {
  updateAncientEnemy(enemy, player, deltaSeconds, worldBounds, collisionRects);
}

export function getScarabAttackCollisionShape(enemy) {
  return getAncientEnemyAttackCollisionShape(enemy);
}

export function renderScarabEnemy(context, enemy, sprites) {
  renderAncientEnemy(context, enemy, sprites);
}
