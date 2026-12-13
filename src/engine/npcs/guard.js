import { getAnimationMotion } from "../AnimationMotion.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

export const GUARD_NPC_SPRITE_URL = new URL(
  "../../scenes/worlds/world-1/npc/mummy.png",
  import.meta.url,
).href;

const FRAME_COLUMNS = 8;
const FRAME_ROWS = 2;
const FRAME_WIDTH = 768;
const FRAME_HEIGHT = 2048;
const FRAME_COUNT = FRAME_COLUMNS * FRAME_ROWS;
const FRAME_RATE = 12 * ANIMATION_SPEED_MULTIPLIER;
const RENDER_SCALE = 1.5;
// Frame cells include transparent space below the feet; align the visible baseline to the ground.
const FRAME_GROUND_RATIO = 0.78;

export function validateGuardNpcSprite(image) {
  if (
    image.width < FRAME_WIDTH * FRAME_COLUMNS ||
    image.height < FRAME_HEIGHT * FRAME_ROWS
  ) {
    throw new Error(`World 1 guard sprite has invalid 8 by 2 frame dimensions: ${GUARD_NPC_SPRITE_URL}`);
  }
}

export function renderGuardNpc(context, sprite, tiledMap, time) {
  if (!sprite || !tiledMap.interactables) return;
  const guard = tiledMap.interactables.find(
    (object) => object.type === "Guard" && object.name === "pyramid-guard",
  );
  if (!guard) return;

  const frame = Math.floor((time * FRAME_RATE) / 1000) % FRAME_COUNT;
  const column = frame % FRAME_COLUMNS;
  const row = Math.floor(frame / FRAME_COLUMNS);
  const centerX = guard.x + guard.width / 2;
  const bottomY = guard.y + guard.height;
  const height = guard.height * RENDER_SCALE;
  const width = height * (FRAME_WIDTH / FRAME_HEIGHT);
  const motion = getAnimationMotion({
    state: "idle",
    time: time / 1000,
    frameCount: FRAME_COUNT,
    fps: FRAME_RATE,
  });

  context.save();
  context.translate(centerX + motion.offsetX, motion.offsetY);
  context.rotate(motion.rotation);
  context.scale(motion.scaleX, motion.scaleY);
  context.scale(-1, 1);
  context.drawImage(
    sprite,
    column * FRAME_WIDTH,
    row * FRAME_HEIGHT,
    FRAME_WIDTH,
    FRAME_HEIGHT,
    -width / 2,
    bottomY - height * FRAME_GROUND_RATIO,
    width,
    height,
  );
  context.restore();
}
