import {
  createAncientEnemy,
  getAncientEnemyAttackCollisionShape,
  renderAncientEnemy,
  updateAncientEnemy,
} from "./ancient-enemy.js";

export function createScarabEnemy(enemy) {
  return createAncientEnemy(enemy, "Scarab");
}

export function updateScarabEnemy(enemy, player, deltaSeconds, worldBounds) {
  updateAncientEnemy(enemy, player, deltaSeconds, worldBounds);
}

export function getScarabAttackCollisionShape(enemy) {
  return getAncientEnemyAttackCollisionShape(enemy);
}

export function renderScarabEnemy(context, enemy, sprites) {
  renderAncientEnemy(context, enemy, sprites);
}
