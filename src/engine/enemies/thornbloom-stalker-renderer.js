import { THORNBLOOM_ANIMATIONS } from "./thornbloom-stalker.js";
import { getAnimationMotion } from "../AnimationMotion.js";

function animationName(state) {
  if (state === "patrol") return "walk";
  if (state === "chase") return "run";
  return state;
}

export function renderThornbloomStalker(context, enemy, spriteSheets) {
  const name = animationName(enemy.state);
  const animation = THORNBLOOM_ANIMATIONS[name] || THORNBLOOM_ANIMATIONS.idle;
  const spriteSheet = spriteSheets?.get(name);
  if (!spriteSheet) {
    throw new Error(`Thornbloom Stalker ${name} sprite sheet is not loaded.`);
  }

  const frameIndex = animation.loop
    ? Math.floor(enemy.animationTime * animation.fps) % animation.frameCount
    : Math.min(
        animation.frameCount - 1,
        Math.floor(enemy.animationTime * animation.fps),
      );
  const sourceX = (frameIndex % animation.columns) * spriteSheet.frameWidth;
  const sourceY =
    Math.floor(frameIndex / animation.columns) * spriteSheet.frameHeight;
  const motion = getAnimationMotion({
    state: name,
    time: enemy.animationTime,
    frameCount: animation.frameCount,
    fps: animation.fps,
    loop: animation.loop,
  });

  context.save();
  context.translate(
    enemy.x + enemy.width / 2 + motion.offsetX,
    enemy.y + enemy.height + motion.offsetY,
  );
  context.rotate(motion.rotation);
  context.scale(motion.scaleX, motion.scaleY);
  context.scale(enemy.direction > 0 ? -1 : 1, 1);
  if (enemy.damageTime > 0) {
    context.filter = "brightness(0) invert(1)";
    context.shadowColor = "#fff";
    context.shadowBlur = 28;
  }
  context.drawImage(
    spriteSheet.image,
    sourceX,
    sourceY,
    spriteSheet.frameWidth,
    spriteSheet.frameHeight,
    -enemy.width / 2,
    -enemy.height,
    enemy.width,
    enemy.height,
  );
  context.restore();
}
