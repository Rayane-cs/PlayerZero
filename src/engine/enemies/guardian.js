import { getAnimationMotion } from "../AnimationMotion.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

const ENEMY_FADE_DURATION = 0.5 / ANIMATION_SPEED_MULTIPLIER;

export function renderGuardianEnemy(context, enemy, sprite) {
  if (sprite) {
    const motion = getAnimationMotion({
      state: enemy.state === "telegraph" ? "attack" : enemy.state,
      time: enemy.animationTime || 0,
      frameCount: 1,
      fps: 12 * ANIMATION_SPEED_MULTIPLIER,
      loop: true,
    });
    context.save();
    context.translate(
      enemy.x + enemy.width / 2 + motion.offsetX,
      enemy.y + motion.offsetY,
    );
    context.rotate(motion.rotation);
    context.scale((enemy.direction || 1) * motion.scaleX, motion.scaleY);
    if (enemy.dying && enemy.fadeTime > 0) {
      context.globalAlpha = enemy.fadeTime / ENEMY_FADE_DURATION;
    }
    if (enemy.damageTime > 0) {
      context.filter = "brightness(0) invert(1)";
    }
    context.drawImage(sprite, -enemy.width / 2, 0, enemy.width, enemy.height);
    context.restore();
  } else {
    context.fillStyle = "#a77a45";
    if (enemy.dying && enemy.fadeTime > 0) {
      context.globalAlpha = enemy.fadeTime / ENEMY_FADE_DURATION;
    }
    if (enemy.damageTime > 0) {
      context.save();
      context.filter = "brightness(0) invert(1)";
    }
    context.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    if (enemy.damageTime > 0) {
      context.restore();
    }
  }

  context.strokeStyle = "#f0d99b";
  context.lineWidth = 3;
  context.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
  context.fillStyle = enemy.state === "telegraph"
    ? "rgba(255, 75, 35, 0.28)"
    : enemy.state === "recover"
      ? "rgba(255, 220, 92, 0.3)"
      : "rgba(255, 75, 35, 0.12)";
  context.fillRect(
    enemy.arenaLeft,
    enemy.y + enemy.height - 18,
    enemy.arenaRight - enemy.arenaLeft,
    18,
  );
  context.fillStyle = "#351e16";
  context.fillRect(enemy.x, enemy.y - 20, enemy.width, 10);
  context.fillStyle = "#e7bb55";
  context.fillRect(enemy.x, enemy.y - 20, enemy.width * enemy.health / enemy.maxHealth, 10);
}
