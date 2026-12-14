import {
  createAncientEnemy,
  getAncientEnemyAttackCollisionShape,
  renderAncientEnemy,
  updateAncientEnemy,
} from "./ancient-enemy.js";

export function createJackalEnemy(enemy) {
  return createAncientEnemy(enemy, "Jackal");
}

export function updateJackalEnemy(enemy, player, deltaSeconds, worldBounds) {
  updateAncientEnemy(enemy, player, deltaSeconds, worldBounds);
}

export function getJackalAttackCollisionShape(enemy) {
  return getAncientEnemyAttackCollisionShape(enemy);
}

export function renderJackalEnemy(context, enemy, sprites) {
  renderAncientEnemy(context, enemy, sprites);
}
