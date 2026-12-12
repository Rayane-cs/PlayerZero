import { PLAYER_ANIMATIONS } from "./player-animations.js";

export const PLAYER_ANIMATION_SHEET_ROOT = "/assets/sprites/player-templates";

const CHARACTER_ID = "character-one";
const CHARACTER_LABEL = "Niro";
const SPRITE_URL = "/assets/sprites/niro-idle-6x4.png";
const SPRITE_WIDTH = 1680;
const SPRITE_HEIGHT = 872;
const REQUIRED_ANIMATIONS = Object.keys(PLAYER_ANIMATIONS[CHARACTER_ID]);

function createCharacter() {
  const sourceAnimations = PLAYER_ANIMATIONS[CHARACTER_ID];
  return {
    label: CHARACTER_LABEL,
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
            assetUrl: animation.assetUrl || SPRITE_URL,
            imageWidth: animation.imageWidth || SPRITE_WIDTH,
            imageHeight: animation.imageHeight || SPRITE_HEIGHT,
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
  characters: {
    [CHARACTER_ID]: createCharacter(),
  },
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
    Object.keys(config.characters).length !== 1 ||
    !config.characters[CHARACTER_ID]
  ) {
    throw new Error("Player animation sheet configuration must define Niro exactly once.");
  }

  const character = config.characters[CHARACTER_ID];
  if (
    !character ||
    character.label !== CHARACTER_LABEL ||
    !character.animations ||
    Object.keys(character.animations).length !== REQUIRED_ANIMATIONS.length
  ) {
    throw new Error(`Player animation sheet configuration is invalid for ${CHARACTER_ID}.`);
  }

  for (const animationName of REQUIRED_ANIMATIONS) {
    const animation = character.animations[animationName];
    const sourceAnimation = PLAYER_ANIMATIONS[CHARACTER_ID][animationName];
    if (!animation) {
      throw new Error(
        `Player animation sheet configuration is missing ${CHARACTER_ID}/${animationName}.`,
      );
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
      animation.assetUrl !== (sourceAnimation.assetUrl || SPRITE_URL) ||
      animation.imageWidth !== (sourceAnimation.imageWidth || SPRITE_WIDTH) ||
      animation.imageHeight !== (sourceAnimation.imageHeight || SPRITE_HEIGHT) ||
      animation.frameLayout !== sourceAnimation.frameLayout ||
      !hasValidFrameLayout(animation)
    ) {
      throw new Error(
        `Player animation sheet configuration is invalid for ${CHARACTER_ID}/${animationName}.`,
      );
    }
  }

  return true;
}

validatePlayerAnimationSheetConfig();
