export function getAnimationMotion({
  state = "idle",
  time = 0,
  frameCount = 1,
  fps = 12,
  loop = true,
}) {
  const duration = frameCount > 0 && fps > 0 ? frameCount / fps : 0;
  const progress = duration > 0
    ? loop
      ? (time % duration) / duration
      : Math.min(1, time / duration)
    : 0;
  const wave = Math.sin(progress * Math.PI * 2);

  if (["walk", "patrol", "run", "chase"].includes(state)) {
    if (progress < 0.14) {
      return { scaleX: 0.94, scaleY: 1.06, rotation: -0.018, offsetX: -3, offsetY: 2 };
    }
    return {
      scaleX: 1 + wave * (state === "run" || state === "chase" ? 0.03 : 0.018),
      scaleY: 1 - wave * (state === "run" || state === "chase" ? 0.022 : 0.012),
      rotation: wave * (state === "run" || state === "chase" ? 0.024 : 0.012),
      offsetX: wave * (state === "run" || state === "chase" ? 4 : 2),
      offsetY: -Math.abs(wave) * 3,
    };
  }

  if (["attack", "melee", "ground-slam", "bandage-attack", "telegraph"].includes(state)) {
    if (progress < 0.18) {
      return { scaleX: 0.92, scaleY: 1.08, rotation: -0.055, offsetX: -6, offsetY: 3 };
    }
    if (progress < 0.72) {
      return { scaleX: 1.1, scaleY: 0.92, rotation: 0.075, offsetX: 9, offsetY: -4 };
    }
    return { scaleX: 0.98, scaleY: 1.02, rotation: -0.014, offsetX: -3, offsetY: 2 };
  }

  if (["preparation", "awakening"].includes(state)) {
    return { scaleX: 0.94, scaleY: 1.06, rotation: -0.025, offsetX: -4, offsetY: 3 };
  }

  if (["active", "mana-field"].includes(state)) {
    return {
      scaleX: 1.08 + wave * 0.025,
      scaleY: 0.94 - wave * 0.018,
      rotation: wave * 0.045,
      offsetX: wave * 5,
      offsetY: -Math.abs(wave) * 3,
    };
  }

  if (["recovery", "damage", "hurt"].includes(state)) {
    if (progress < 0.45) {
      return { scaleX: 1.08, scaleY: 0.94, rotation: -0.04, offsetX: -7, offsetY: 2 };
    }
    return { scaleX: 1, scaleY: 1, rotation: 0.01, offsetX: 2, offsetY: 0 };
  }

  if (["death", "defeated", "victory"].includes(state)) {
    if (progress < 0.14) {
      return { scaleX: 0.94, scaleY: 1.06, rotation: 0.03, offsetX: 3, offsetY: -2 };
    }
    if (progress < 0.42) {
      return { scaleX: 1.08, scaleY: 0.92, rotation: -0.08, offsetX: -7, offsetY: 5 };
    }
    return { scaleX: 0.98, scaleY: 1.02, rotation: 0.015, offsetX: 2, offsetY: 1 };
  }

  return {
    scaleX: 1 - wave * 0.008,
    scaleY: 1 + wave * 0.012,
    rotation: wave * 0.008,
    offsetX: wave * 1.5,
    offsetY: -wave * 1.5,
  };
}
