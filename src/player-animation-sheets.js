import { PLAYER_ANIMATIONS } from "./player-animations.js";
import { CHARACTERS } from "./characters.js";

export const PLAYER_ANIMATION_SHEET_ROOT = "/assets/sprites/player-templates";

function createCharacter({ id, label }) {
  const sourceAnimations = PLAYER_ANIMATIONS[id];
  return {
    label,
    animations: Object.fromEntries(
      Object.entries(sourceAnimations).map(([name, animation]) => {
        const [frameWidth, frameHeight] = animation.frames[0].slice(2);
        return [
          name,
          {
            frameWidth,
            frameHeight,
            columns: animation.columns || animation.frames.length,
            rows: animation.rows || 1,
            totalFrames: animation.frames.length,
            fps: animation.fps,
            loop: animation.loop,
            assetUrl: animation.assetUrl,
            imageWidth: animation.imageWidth,
            imageHeight: animation.imageHeight,
            ...(animation.frameLayout ? { frameLayout: animation.frameLayout } : {}),
          },
        ];
      }),
    ),
  };
}

function hasValidFrameLayout(animation) {
  const validImageSize =
    Number.isInteger(animation.imageWidth) &&
    animation.imageWidth > 0 &&
    Number.isInteger(animation.imageHeight) &&
    animation.imageHeight > 0;

  if (animation.frameLayout === undefined) return true;
  if (animation.frameLayout === "horizontal") {
    return (
      animation.columns === animation.totalFrames &&
      animation.rows === 1 &&
      validImageSize &&
      animation.columns * animation.frameWidth <= animation.imageWidth &&
      animation.rows * animation.frameHeight <= animation.imageHeight
    );
  }
  if (animation.frameLayout === "grid") {
    return (
      validImageSize &&
      animation.columns * animation.frameWidth <= animation.imageWidth &&
      animation.rows * animation.frameHeight <= animation.imageHeight
    );
  }
  return false;
}

export const PLAYER_ANIMATION_SHEETS = {
  version: 1,
  characters: Object.fromEntries(
    CHARACTERS.map((character) => [character.id, createCharacter(character)]),
  ),
};

export function validatePlayerAnimationSheetConfig(config = PLAYER_ANIMATION_SHEETS) {
  if (
    !config ||
    config.version !== 1 ||
    !config.characters ||
    typeof config.characters !== "object"
  ) {
    throw new Error("Player animation sheet configuration has an unsupported format or version.");
  }
  if (
    Object.keys(config.characters).length !== CHARACTERS.length ||
    CHARACTERS.some(({ id }) => !config.characters[id])
  ) {
    throw new Error(
      "Player animation sheet configuration must define every playable character exactly once.",
    );
  }

  for (const { id, label } of CHARACTERS) {
    const character = config.characters[id];
    const sourceAnimations = PLAYER_ANIMATIONS[id];
    if (
      character.label !== label ||
      !character.animations ||
      Object.keys(character.animations).length !== Object.keys(sourceAnimations).length
    ) {
      throw new Error(`Player animation sheet configuration is invalid for ${id}.`);
    }

    for (const [animationName, sourceAnimation] of Object.entries(sourceAnimations)) {
      const animation = character.animations[animationName];
      if (!animation) {
        throw new Error(`Player animation sheet configuration is missing ${id}/${animationName}.`);
      }

      const positiveIntegers = [
        animation.frameWidth,
        animation.frameHeight,
        animation.columns,
        animation.rows,
        animation.totalFrames,
      ];
      if (
        !positiveIntegers.every((value) => Number.isInteger(value) && value > 0) ||
        animation.totalFrames > animation.columns * animation.rows ||
        !Number.isFinite(animation.fps) ||
        animation.fps <= 0 ||
        typeof animation.loop !== "boolean" ||
        (animation.fileName !== undefined &&
          (typeof animation.fileName !== "string" ||
            !/^[a-zA-Z0-9._-]+$/.test(animation.fileName))) ||
        animation.assetUrl !== sourceAnimation.assetUrl ||
        animation.imageWidth !== sourceAnimation.imageWidth ||
        animation.imageHeight !== sourceAnimation.imageHeight ||
        animation.frameLayout !== sourceAnimation.frameLayout ||
        !hasValidFrameLayout(animation)
      ) {
        throw new Error(
          `Player animation sheet configuration is invalid for ${id}/${animationName}.`,
        );
      }
    }
  }

  return true;
}

validatePlayerAnimationSheetConfig();
