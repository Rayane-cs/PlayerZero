const ENEMY_FADE_DURATION = 0.5;

export function renderMummyEnemy(context, enemy, sprite) {
  if (sprite) {
    context.save();
    context.translate(enemy.x + enemy.width / 2, enemy.y);
    context.scale(enemy.direction || 1, 1);
    if (enemy.dying && enemy.fadeTime > 0) {
      context.globalAlpha = enemy.fadeTime / ENEMY_FADE_DURATION;
    }
    context.drawImage(sprite, -enemy.width / 2, 0, enemy.width, enemy.height);
    context.restore();
  } else {
    context.fillStyle = "#b7a987";
    if (enemy.dying && enemy.fadeTime > 0) {
      context.globalAlpha = enemy.fadeTime / ENEMY_FADE_DURATION;
    }
    context.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
  }

  context.strokeStyle = "#4a3524";
  context.lineWidth = 3;
  context.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
}
