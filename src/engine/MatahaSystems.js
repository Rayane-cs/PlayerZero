// Retain the previous speed for maps without an explicit per-platform value.
const DEFAULT_MOVING_PLATFORM_SPEED = 100;

function isStandingOn(player, platform) {
  return (
    player.grounded &&
    Math.abs(player.y + player.height - platform.y) <= 4 &&
    player.overlapsFeet(platform)
  );
}

function createPropertyMovingPlatforms(tiledMap) {
  const tilesByObjectId = new Map();
  for (const layer of tiledMap.layers) {
    for (const tile of layer.tileObjects || []) {
      tilesByObjectId.set(tile.objectId, tile);
    }
  }
  const collisionShapesById = new Map();
  for (const shape of tiledMap.collisionRects) {
    if (!collisionShapesById.has(shape.id)) {
      collisionShapesById.set(shape.id, []);
    }
    collisionShapesById.get(shape.id).push(shape);
  }
  return tiledMap.movingObjects.map((object) => {
    const properties = object.properties;
    const asset = tilesByObjectId.get(object.id) || object;
    const collisionShapes =
      collisionShapesById.get(properties.collision) || [];
    const firstX = properties.first_x;
    const firstY = properties.first_y;
    const lastX = properties.last_x;
    const lastY = properties.last_y;
    const pathLength = Math.hypot(lastX - firstX, lastY - firstY);
    const anchor = asset.objectOrigin || asset;
    const distanceToFirst = Math.hypot(anchor.x - firstX, anchor.y - firstY);
    const distanceToLast = Math.hypot(anchor.x - lastX, anchor.y - lastY);
    const startsAtLast = distanceToLast < distanceToFirst;

    return {
      kind: "property-moving",
      firstX,
      firstY,
      lastX,
      lastY,
      positionX: startsAtLast ? lastX : firstX,
      positionY: startsAtLast ? lastY : firstY,
      distance: startsAtLast ? pathLength : 0,
      speed: properties.speed ?? DEFAULT_MOVING_PLATFORM_SPEED,
      moveInTouch: properties.move_in_touch === 1,
      triggered: properties.move_in_touch !== 1,
      representations: [asset, ...collisionShapes],
      collisionShapes,
      active: true,
    };
  });
}

function translateRepresentation(object, moveX, moveY) {
  object.x += moveX;
  object.y += moveY;
  if (object.objectOrigin) {
    object.objectOrigin.x += moveX;
    object.objectOrigin.y += moveY;
  }
  if (object.points) {
    for (const point of object.points) {
      point.x += moveX;
      point.y += moveY;
    }
  }
}

export function createDynamicPlatforms(tiledMap) {
  return [
    ...createPropertyMovingPlatforms(tiledMap),
    ...tiledMap.movingPlatforms
      .filter((object) => object.properties.moving !== 1)
      .map((object) => ({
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
  const players = Array.isArray(player) ? player : [player];

  for (const platform of platforms) {
    const standingPlayers = platform.active
      ? players.filter((candidate) =>
          platform.kind === "property-moving"
            ? platform.collisionShapes.some((shape) => isStandingOn(candidate, shape))
            : isStandingOn(candidate, platform),
        )
      : [];
    const standing = standingPlayers.length > 0;
    if (platform.kind === "property-moving") {
      if (platform.moveInTouch && !platform.triggered) {
        if (
          !standing &&
          !players.some((candidate) =>
            platform.collisionShapes.some((shape) => candidate.touches(shape)),
          )
        ) {
          continue;
        }
        platform.triggered = true;
        if (!standing) continue;
      }
      if (platform.moveInTouch && !standing) continue;
      const pathX = platform.lastX - platform.firstX;
      const pathY = platform.lastY - platform.firstY;
      const pathLength = Math.hypot(pathX, pathY);
      if (pathLength === 0) continue;

      platform.distance =
        (platform.distance + platform.speed * deltaSeconds) % (pathLength * 2);
      const distanceFromStart =
        platform.distance <= pathLength
          ? platform.distance
          : pathLength * 2 - platform.distance;
      const nextX = platform.firstX + (pathX / pathLength) * distanceFromStart;
      const nextY = platform.firstY + (pathY / pathLength) * distanceFromStart;
      const moveX = nextX - platform.positionX;
      const moveY = nextY - platform.positionY;
      for (const object of platform.representations) {
        translateRepresentation(object, moveX, moveY);
      }
      platform.positionX = nextX;
      platform.positionY = nextY;
      for (const rider of standingPlayers) {
        rider.x += moveX;
        rider.y += moveY;
      }
      continue;
    }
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
        for (const rider of standingPlayers) {
          rider.x += moveX;
          rider.y += moveY;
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
