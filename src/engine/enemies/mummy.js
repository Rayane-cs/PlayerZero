import { getAnimationMotion } from "../AnimationMotion.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

const ENEMY_FADE_DURATION = 0.5 / ANIMATION_SPEED_MULTIPLIER;

export function renderMummyEnemy(context, enemy, sprite) {
  if (sprite) {
    const motion = getAnimationMotion({
      state: enemy.state || "idle",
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
