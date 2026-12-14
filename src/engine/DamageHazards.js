import {
  getPlayerSwordCollisionShape,
  hitboxesOverlap,
} from "./CombatHitboxes.js";

function pointOnSegment(point, start, end) {
  const cross =
    (point.x - start.x) * (end.y - start.y) -
    (point.y - start.y) * (end.x - start.x);
  return (
    Math.abs(cross) < 1e-8 &&
    point.x >= Math.min(start.x, end.x) &&
    point.x <= Math.max(start.x, end.x) &&
    point.y >= Math.min(start.y, end.y) &&
    point.y <= Math.max(start.y, end.y)
  );
}

function pointInPolygon(point, points) {
  let inside = false;
  for (
    let index = 0, previous = points.length - 1;
    index < points.length;
    previous = index, index += 1
  ) {
    const currentPoint = points[index];
    const previousPoint = points[previous];
    if (pointOnSegment(point, previousPoint, currentPoint)) return true;
    if (
      (currentPoint.y > point.y) !== (previousPoint.y > point.y) &&
      point.x <
        ((previousPoint.x - currentPoint.x) * (point.y - currentPoint.y)) /
          (previousPoint.y - currentPoint.y) +
          currentPoint.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

function orientation(start, point, end) {
  const cross =
    (point.y - start.y) * (end.x - point.x) -
    (point.x - start.x) * (end.y - point.y);
  return Math.abs(cross) < 1e-8 ? 0 : Math.sign(cross);
}

function segmentsIntersect(a, b, c, d) {
  const first = orientation(a, b, c);
  const second = orientation(a, b, d);
  const third = orientation(c, d, a);
  const fourth = orientation(c, d, b);
  if (first * second < 0 && third * fourth < 0) return true;
  return (
    (first === 0 && pointOnSegment(c, a, b)) ||
    (second === 0 && pointOnSegment(d, a, b)) ||
    (third === 0 && pointOnSegment(a, c, d)) ||
    (fourth === 0 && pointOnSegment(b, c, d))
  );
}

function polygonOverlapsRectangle(points, rectangle) {
  if (
    points.length < 3 ||
    rectangle.x >= Math.max(...points.map(({ x }) => x)) ||
    rectangle.x + rectangle.width <= Math.min(...points.map(({ x }) => x)) ||
    rectangle.y >= Math.max(...points.map(({ y }) => y)) ||
    rectangle.y + rectangle.height <= Math.min(...points.map(({ y }) => y))
  ) {
    return false;
  }

  const corners = [
    { x: rectangle.x, y: rectangle.y },
    { x: rectangle.x + rectangle.width, y: rectangle.y },
    { x: rectangle.x + rectangle.width, y: rectangle.y + rectangle.height },
    { x: rectangle.x, y: rectangle.y + rectangle.height },
  ];
  if (corners.some((corner) => pointInPolygon(corner, points))) return true;
  if (
    points.some(
      ({ x, y }) =>
        x >= rectangle.x &&
        x <= rectangle.x + rectangle.width &&
        y >= rectangle.y &&
        y <= rectangle.y + rectangle.height,
    )
  ) {
    return true;
  }

  const rectangleEdges = corners.map((corner, index) => [
    corner,
    corners[(index + 1) % corners.length],
  ]);
  return points.some((point, index) => {
    const nextPoint = points[(index + 1) % points.length];
    return rectangleEdges.some(([start, end]) =>
      segmentsIntersect(point, nextPoint, start, end),
    );
  });
}

function overlapsHazard(player, hazard) {
  if (!player.overlaps(hazard)) return false;
  if (!hazard.points && !hazard.polygons) return true;
  const polygons = hazard.polygons || [hazard.points];
  return player
    .getCollisionBoxes()
    .some((box) =>
      polygons.some((points) => polygonOverlapsRectangle(points, box)),
    );
}

export function hitboxOverlapsHazard(hitbox, hazard) {
  const polygons = hazard.polygons || (hazard.points ? [hazard.points] : null);
  if (polygons) {
    return polygons.some((points) => polygonOverlapsRectangle(points, hitbox));
  }
  return (
    hitbox.x < hazard.x + hazard.width &&
    hitbox.x + hitbox.width > hazard.x &&
    hitbox.y < hazard.y + hazard.height &&
    hitbox.y + hitbox.height > hazard.y
  );
}

export function resolveDownAttackPogo(player, hazards, collisionRects) {
  if (player.animation !== "downAttack") return false;
  const attack = getPlayerSwordCollisionShape(player);
  if (!attack) return false;

  const surfaceAttack = {
    ...attack,
    y: attack.y - 2,
    height: attack.height + 2,
  };
  const hitHazard = hazards.some((hazard) =>
    hitboxOverlapsHazard(attack, hazard),
  );
  const hitBounceableSurface = collisionRects.some(
    (rect) =>
      rect.type !== "Door" &&
      (rect.bounceable === true ||
        rect.properties?.bounceable === true ||
        String(rect.type).toLowerCase() === "bounceable") &&
      hitboxesOverlap(surfaceAttack, rect),
  );
  return (
    (hitHazard || hitBounceableSurface) &&
    player.bounceFromDownAttackHit()
  );
}

export function isPlayerOnHazard(player, hazards) {
  return hazards.some((hazard) => overlapsHazard(player, hazard));
}

export function applyDamageHazards(player, hazards, time) {
  let hits = 0;
  for (const hazard of hazards) {
    if (
      player.invulnerabilityTime > 0 ||
      !overlapsHazard(player, hazard) ||
      time < (hazard.nextDamageTime ?? 0)
    ) {
      continue;
    }
    if (player.takeDamage(hazard.damage) === 0) continue;
    hazard.nextDamageTime = time + hazard.damageCooldown;
    hits += 1;
  }
  return hits;
}
