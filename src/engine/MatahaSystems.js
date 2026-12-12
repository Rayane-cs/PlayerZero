function isStandingOn(player, platform) {
  return (
    player.grounded &&
    Math.abs(player.y + player.height - platform.y) <= 4 &&
    player.overlapsFeet(platform)
  );
}

export function createDynamicPlatforms(tiledMap) {
  return [
    ...tiledMap.movingPlatforms.map((object) => ({
      ...object,
      properties: object.properties,
      kind: "moving",
      startX: object.x,
      startY: object.y,
      targetX: object.properties.endX,
      targetY: object.properties.endY,
      speed: object.properties.speed,
      active: true,
    })),
    ...tiledMap.temporaryPlatforms.map((object) => ({
      ...object,
      properties: object.properties,
      kind: "temporary",
      startX: object.x,
      startY: object.y,
      collapseDelay: object.properties.collapseDelay,
      resetDelay: object.properties.resetDelay,
      timer: 0,
      state: "ready",
      active: true,
    })),
  ];
}

export function updateDynamicPlatforms(platforms, collisionRects, player, deltaMilliseconds) {
  const deltaSeconds = deltaMilliseconds / 1000;

  for (const platform of platforms) {
    const standing = platform.active && isStandingOn(player, platform);
    if (platform.kind === "temporary") {
      if (standing && platform.state === "ready") {
        platform.state = "countdown";
        platform.timer = platform.collapseDelay;
      } else if (platform.state === "countdown") {
        platform.timer -= deltaMilliseconds;
        if (platform.timer <= 0) {
          platform.active = false;
          platform.state = "resetting";
          platform.timer = platform.resetDelay;
          const index = collisionRects.indexOf(platform);
          if (index !== -1) collisionRects.splice(index, 1);
        }
      } else if (platform.state === "resetting") {
        platform.timer -= deltaMilliseconds;
        if (platform.timer <= 0) {
          platform.x = platform.startX;
          platform.y = platform.startY;
          platform.active = true;
          platform.state = "ready";
          collisionRects.push(platform);
        }
      }
    } else if (platform.kind === "moving") {
      const dx = platform.targetX - platform.x;
      const dy = platform.targetY - platform.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 0) {
        const travel = Math.min(distance, platform.speed * deltaSeconds);
        const moveX = (dx / distance) * travel;
        const moveY = (dy / distance) * travel;
        platform.x += moveX;
        platform.y += moveY;
        if (standing) {
          player.x += moveX;
          player.y += moveY;
        }
        if (travel === distance) {
          platform.targetX = platform.targetX === platform.startX
            ? platform.properties.endX
            : platform.startX;
          platform.targetY = platform.targetY === platform.startY
            ? platform.properties.endY
            : platform.startY;
        }
      }
    }
  }
}
