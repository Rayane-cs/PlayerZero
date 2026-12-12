export const HEALTH_STAMINA_CONFIG = Object.freeze({
  health: Object.freeze({
    max: 7,
  }),
  stamina: Object.freeze({
    max: 5,
  }),
  healing: Object.freeze({
    staminaCost: 3,
    healthAmount: 1,
    cooldownSeconds: 3,
    environmentPauseSeconds: 1.5,
  }),
});

export const HEALTH_STAMINA_HUD_CONFIG = Object.freeze({
  maxHealth: HEALTH_STAMINA_CONFIG.health.max,
  maxStamina: HEALTH_STAMINA_CONFIG.stamina.max,
  symbolWidth: 44,
  symbolHeight: 68,
  symbolGap: 2,
});
