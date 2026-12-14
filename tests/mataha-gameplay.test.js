import assert from "node:assert/strict";
import { closeSync, openSync, readSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  applyEncounterContactDamage,
  createMatahaEncounters,
  resolveMatahaBreakableAttacks,
  resolveMatahaAttacks,
  spawnMatahaEncounter,
  updateMatahaEncounters,
} from "../src/engine/MatahaEncounters.js";
import {
  getCollisionShapeCenter,
  getPlayerSwordCollisionShape,
} from "../src/engine/CombatHitboxes.js";
import { getScorpionCollisionShape } from "../src/engine/enemies/scorpion.js";
import { PLAYER_ANIMATIONS } from "../src/player-animations.js";
import { TiledMapLoader } from "../src/engine/TiledMapLoader.js";
import {
  createMatahaSecretTaskProgress,
  isMatahaSecretTaskComplete,
  recordMatahaSecretTaskDefeat,
} from "../src/engine/world-task-progress.js";
import {
  createDynamicPlatforms,
  updateDynamicPlatforms,
} from "../src/engine/MatahaSystems.js";
import { Player } from "../src/Player.js";

function createScorpionSpawn(overrides = {}) {
  return {
    id: 9,
    name: "Scorpion",
    type: "ScorpSpawn",
    x: 100,
    y: 100,
    width: 100,
    height: 64,
    properties: {
      enemyType: "Scorpion",
      health: 2,
      damage: 1,
    },
    ...overrides,
  };
}

function createAncientSpawn(enemyType) {
  return {
    id: enemyType === "Jackal" ? 10 : 11,
    name: enemyType,
    type: `${enemyType}Spawn`,
    x: 100,
    y: 100,
    width: 100,
    height: 64,
    properties: {
      enemyType,
      health: 2,
      damage: 1,
    },
  };
}

test("Mataha respawning cycles through spawn points and respects the active cap", () => {
  const spawnPoints = [
    createScorpionSpawn({ id: 20 }),
    createAncientSpawn("Jackal"),
  ];
  const enemies = [];
  const mapContext = {
    worldBounds: { left: 0, right: 1000, top: 0, bottom: 1000 },
    collisionRects: [],
  };
  let spawnIndex = 0;

  for (const enemyType of ["Scorpion", "Jackal", "Scorpion"]) {
    spawnIndex = spawnMatahaEncounter(
      spawnPoints,
      spawnIndex,
      enemies,
      3,
      mapContext,
    );
    assert.equal(enemies[enemies.length - 1].enemyType, enemyType);
  }

  assert.equal(enemies.length, 3);
  assert.equal(spawnMatahaEncounter(spawnPoints, spawnIndex, enemies, 3, mapContext), null);
  enemies[0].active = false;
  spawnIndex = spawnMatahaEncounter(
    spawnPoints,
    spawnIndex,
    enemies,
    3,
    mapContext,
  );
  assert.equal(spawnIndex, 4);
  assert.equal(enemies[enemies.length - 1].enemyType, "Jackal");
});

test("Tiled breakable objects start with three health", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [
      {
        firstgid: 1,
        name: "stone",
        tilewidth: 10,
        tileheight: 10,
        tilecount: 1,
        columns: 1,
        image: "stone.png",
        imagewidth: 10,
        imageheight: 10,
      },
    ],
    layers: [
      {
        type: "objectgroup",
        name: "PlayerSpawn",
        properties: { room: 1 },
        objects: [
          { id: 1, name: "PlayerSpawn", type: "PlayerSpawn", x: 0, y: 0 },
        ],
      },
      {
        type: "objectgroup",
        name: "Ground",
        objects: [
          {
            id: 2,
            name: "StoneBreakable",
            type: "BREAKABLE",
            x: 20,
            y: 40,
            width: 10,
            height: 20,
            gid: 1,
          },
        ],
      },
    ],
  };
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  const previousImage = globalThis.Image;
  globalThis.window = { location: { href: "http://localhost/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => JSON.stringify(mapData),
  });
  globalThis.Image = class {
    constructor() {
      this.width = 10;
      this.height = 10;
    }

    set src(_) {
      queueMicrotask(() => this.onload?.());
    }
  };

  try {
    const map = await new TiledMapLoader().load("/room-1.json");
    const [breakable] = map.layers
      .find((layer) => layer.name === "Ground")
      .tileObjects;
    assert.equal(breakable.breakable, true);
    assert.equal(breakable.health, 3);
    assert.equal(breakable.lastHitAttackId, -1);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousImage === undefined) delete globalThis.Image;
    else globalThis.Image = previousImage;
  }
});

test("Tiled Doors layers expose tutorial exits as interactable doors", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 10,
    height: 10,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    layers: [
      {
        type: "objectgroup",
        name: "PlayerSpawn",
        objects: [
          { id: 1, name: "player_spawn", type: "PlayerSpawn", x: 10, y: 20 },
        ],
      },
      {
        type: "objectgroup",
        name: "WorldBounds",
        objects: [
          {
            id: 2,
            name: "world_bounds",
            type: "WorldBounds",
            x: 0,
            y: 0,
            width: 320,
            height: 320,
          },
        ],
      },
      {
        type: "objectgroup",
        name: "Doors",
        objects: [
          {
            id: 3,
            name: "tutorial-exit",
            type: "Door",
            x: 250,
            y: 100,
            width: 40,
            height: 80,
            properties: { targetScene: "World1Scene", targetRoom: 1 },
          },
        ],
      },
    ],
  };
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  globalThis.window = { location: { href: "http://localhost/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => JSON.stringify(mapData),
  });

  try {
    const map = await new TiledMapLoader().load("/tutorial-room.json");
    assert.deepEqual(
      map.interactables.map(({ name, type, properties }) => [
        name,
        type,
        properties.targetScene,
      ]),
      [["tutorial-exit", "Door", "World1Scene"]],
    );
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    globalThis.fetch = previousFetch;
  }
});

test("Tiled Scarab fields trigger Scarab AI without becoming solid collision", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    layers: [
      {
        type: "objectgroup",
        name: "PlayerSpawn",
        properties: { room: 1 },
        objects: [
          { id: 1, name: "PlayerSpawn", type: "PlayerSpawn", x: 0, y: 0 },
        ],
      },
      {
        type: "objectgroup",
        name: "EnemySpawns",
        objects: [
          {
            id: 2,
            name: "Scarab",
            type: "ScarabSpawn",
            x: 100,
            y: 100,
            width: 80,
            height: 60,
            properties: { fieldID: 4 },
          },
        ],
      },
      {
        type: "objectgroup",
        name: "Collision",
        objects: [
          { id: 3, name: "Ground", type: "Platform", x: 0, y: 300, width: 500, height: 32 },
          {
            id: 4,
            name: "scarab_field",
            type: "scarab_field",
            ellipse: true,
            x: 50,
            y: 50,
            width: 300,
            height: 200,
          },
          {
            id: 5,
            name: "scarab_field",
            type: "scarab_field",
            x: 120,
            y: 110,
            width: 50,
            height: 50,
          },
        ],
      },
    ],
  };
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  globalThis.window = { location: { href: "http://localhost/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => JSON.stringify(mapData),
  });

  try {
    const map = await new TiledMapLoader().load("/room-1.json");
    const [spawn] = map.enemySpawns;
    assert.equal(spawn.properties.enemyType, "Scarab");
    assert.equal(spawn.scarabField.name, "scarab_field");
    assert.equal(spawn.scarabField.id, 4);
    assert.equal(map.collisionRects.some((rect) => rect.id === 4), false);
    assert.equal(map.collisionRects.some((rect) => rect.id === 5), false);

    const flightContext = {
      worldBounds: { left: 0, right: 1000, top: 0, bottom: 1000 },
      collisionRects: map.collisionRects,
    };
    const [scarab] = createMatahaEncounters(
      [spawn],
      new Set(),
      flightContext,
    );
    scarab.x = 700;
    scarab.y = 700;
    const player = { x: 0, y: 0, width: 50, height: 60 };
    updateMatahaEncounters(
      [scarab],
      player,
      0.016,
      flightContext.collisionRects,
      flightContext.worldBounds,
    );
    assert.equal(scarab.state, "wander");

    player.x = 175;
    player.y = 120;
    updateMatahaEncounters(
      [scarab],
      player,
      0.016,
      flightContext.collisionRects,
      flightContext.worldBounds,
    );
    assert.ok(["chase", "attack"].includes(scarab.state));

    scarab.state = "wander";
    scarab.x = 700;
    scarab.y = 700;
    player.x = 700;
    player.y = 700;
    updateMatahaEncounters(
      [scarab],
      player,
      0.016,
      flightContext.collisionRects,
      flightContext.worldBounds,
    );
    assert.ok(["chase", "attack"].includes(scarab.state));
  } finally {
    globalThis.fetch = previousFetch;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("Tiled secret-room trigger and enemy markers load the task roster", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    layers: [
      {
        type: "objectgroup",
        name: "PlayerSpawn",
        properties: { room: 1 },
        objects: [
          { id: 1, name: "PlayerSpawn", type: "PlayerSpawn", x: 0, y: 0 },
        ],
      },
      {
        type: "objectgroup",
        name: "secret room",
        objects: [
          { id: 2, type: "scorpions-spawn", point: true, x: 100, y: 200 },
          { id: 3, type: "scorpions-spawn", point: true, x: 200, y: 200 },
          { id: 4, type: "scorpions-spawn", point: true, x: 300, y: 200 },
          { id: 5, type: "scarab-spawn", point: true, x: 400, y: 200 },
          { id: 6, type: "scarab-spawn", point: true, x: 500, y: 200 },
          { id: 7, type: "jackal-spawn", point: true, x: 600, y: 200 },
          {
            id: 8,
            name: "entrence",
            type: "entrence",
            x: 20,
            y: 40,
            width: 180,
            height: 300,
          },
        ],
      },
      {
        type: "objectgroup",
        name: "Collision",
        objects: [
          {
            id: 9,
            name: "scarab_field",
            type: "scarab_field",
            x: 350,
            y: 100,
            width: 500,
            height: 200,
          },
          { id: 10, name: "floor", type: "Ground", x: 0, y: 400, width: 900, height: 32 },
        ],
      },
    ],
  };
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  globalThis.window = { location: { href: "http://localhost/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => JSON.stringify(mapData),
  });

  try {
    const map = await new TiledMapLoader().load("/room-1.json");
    assert.deepEqual(
      map.enemySpawns.map((spawn) => spawn.properties.enemyType),
      ["Scorpion", "Scorpion", "Scorpion", "Scarab", "Scarab", "Jackal"],
    );
    assert.ok(map.enemySpawns.every((spawn) => spawn.properties.objectiveEnemy));
    assert.equal(map.enemySpawns[3].scarabField, undefined);
    assert.deepEqual(
      { x: map.taskTrigger.x, y: map.taskTrigger.y, width: map.taskTrigger.width, height: map.taskTrigger.height },
      { x: 20, y: 40, width: 180, height: 300 },
    );
    assert.equal(map.collisionRects.some((shape) => shape.id === 8), false);
    assert.equal(map.collisionRects.some((shape) => shape.id === 9), false);

    const enemies = createMatahaEncounters(map.enemySpawns, new Set(), {
      worldBounds: { left: 0, right: 1000, top: 0, bottom: 1000 },
      collisionRects: map.collisionRects,
    });
    assert.deepEqual(
      enemies.map((enemy) => enemy.maxHealth),
      [2, 2, 2, 3, 3, 5],
    );
  } finally {
    globalThis.fetch = previousFetch;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("Mataha secret task progress counts each required enemy type and caps at target", () => {
  const progress = createMatahaSecretTaskProgress();
  assert.equal(isMatahaSecretTaskComplete(progress), false);
  for (let index = 0; index < 5; index += 1) {
    recordMatahaSecretTaskDefeat(progress, "Scorpion");
  }
  recordMatahaSecretTaskDefeat(progress, "Scarab");
  recordMatahaSecretTaskDefeat(progress, "Scarab");
  recordMatahaSecretTaskDefeat(progress, "Jackal");
  assert.deepEqual(progress, { scorpion: 3, scarab: 2, jackal: 1 });
  assert.equal(isMatahaSecretTaskComplete(progress), true);
  assert.equal(recordMatahaSecretTaskDefeat(progress, "Jackal"), false);
  assert.equal(recordMatahaSecretTaskDefeat(progress, "Guardian"), false);
});

test("breakable walls take one health per attack and mark the last hit for destruction", () => {
  const player = {
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    facing: 1,
    characterId: "character-one",
    animation: "attack",
    animationTime: 0.1,
    attackTime: 0.2,
    attackId: 1,
  };
  const attack = getPlayerSwordCollisionShape(player);
  const breakable = {
    ...attack,
    breakable: true,
    health: 3,
    lastHitAttackId: -1,
    animationStartedAt: null,
    animationFrameCount: 0,
  };
  const layers = [{ tileObjects: [breakable] }];
  const hits = [];
  const onHit = (position, tile) => hits.push({ position, health: tile.health });

  assert.equal(resolveMatahaBreakableAttacks(player, layers, 100, onHit), 1);
  assert.deepEqual([breakable.health, breakable.animationFrameCount], [2, 6]);
  assert.equal(resolveMatahaBreakableAttacks(player, layers, 110, onHit), 0);

  player.attackId = 2;
  assert.equal(resolveMatahaBreakableAttacks(player, layers, 200, onHit), 1);
  assert.deepEqual([breakable.health, breakable.animationFrameCount], [1, 6]);

  player.attackId = 3;
  assert.equal(resolveMatahaBreakableAttacks(player, layers, 300, onHit), 1);
  assert.deepEqual([breakable.health, breakable.animationFrameCount], [0, 36]);
  assert.deepEqual(
    hits.map(({ health }) => health),
    [2, 1, 0],
  );
});

test("scorpion pursues the player across the room after detection", () => {
  const [enemy] = createMatahaEncounters([createScorpionSpawn()]);
  const player = { x: 850, y: enemy.y, width: 40, height: 60 };
  const worldBounds = { left: 0, right: 2000 };
  updateMatahaEncounters([enemy], player, 0.1, [], worldBounds);
  assert.equal(enemy.state, "patrol");

  const patrolX = enemy.x;
  player.x = 500;
  updateMatahaEncounters([enemy], player, 0.1, [], worldBounds);
  assert.equal(enemy.state, "chase");
  assert.ok(enemy.x > patrolX);

  player.x = 1500;
  for (let frame = 0; frame < 30; frame += 1) {
    updateMatahaEncounters([enemy], player, 0.1, [], worldBounds);
  }
  assert.equal(enemy.state, "chase");
  assert.ok(enemy.x > enemy.patrolRight - enemy.width);
  assert.ok(enemy.x < worldBounds.right - enemy.width);
});

test("scorpion collision outline follows its silhouette and mirrors with facing", () => {
  const [enemy] = createMatahaEncounters([createScorpionSpawn()]);
  const rightFacingShape = getScorpionCollisionShape(enemy);

  assert.equal(rightFacingShape.points.length, 13);
  assert.equal(rightFacingShape.points[0].x, enemy.x + enemy.width * 0.02);
  assert.equal(rightFacingShape.points[0].y, enemy.y + enemy.height * 0.7);

  enemy.direction = -1;
  const leftFacingShape = getScorpionCollisionShape(enemy);
  assert.equal(leftFacingShape.points[0].x, enemy.x + enemy.width * 0.98);
  assert.equal(leftFacingShape.points[0].y, rightFacingShape.points[0].y);
});

test("ground enemies land on the floor while Scarabs remain airborne", () => {
  const floor = { x: 0, y: 400, width: 2400, height: 100, type: "Ground" };
  const worldBounds = { left: 0, right: 2400, top: 0, bottom: 600 };
  const enemies = createMatahaEncounters(
    ["Scorpion", "Jackal", "Scarab", "Guardian"].map(
      (enemyType, index) => ({
        ...createScorpionSpawn(),
        id: index + 1,
        x: 100 + index * 400,
        y: 100,
        width: 100,
        height: 64,
        properties: { enemyType, health: 2, damage: 1 },
      }),
    ),
    new Set(),
    { worldBounds, collisionRects: [floor] },
  );

  for (const enemy of enemies.filter(({ enemyType }) =>
    ["Scorpion", "Jackal", "Scarab"].includes(enemyType),
  )) {
    assert.equal(enemy.spawning, true);
  }

  updateMatahaEncounters(
    enemies,
    { x: 3000, y: 0, width: 60, height: 100 },
    0.5,
    [floor],
    worldBounds,
  );

  for (const enemy of enemies.filter(({ enemyType }) =>
    ["Scorpion", "Jackal", "Scarab"].includes(enemyType),
  )) {
    assert.equal(enemy.spawning, false);
  }

  for (const enemy of enemies) {
    if (enemy.enemyType === "Scarab") {
      assert.equal(enemy.grounded, false);
      assert.equal(enemy.fallVelocityY, 0);
      continue;
    }

    const footY = enemy.y + enemy.height * (enemy.groundContactRatio ?? 1);
    assert.equal(enemy.grounded, true, enemy.enemyType);
    assert.ok(Math.abs(footY - floor.y) < 1e-6, enemy.enemyType);
    assert.equal(enemy.fallVelocityY, 0, enemy.enemyType);
    if (enemy.enemyType === "Scorpion") {
      assert.equal(enemy.width, 180);
    } else if (enemy.enemyType === "Jackal") {
      assert.equal(enemy.width, 550);
    } else if (enemy.enemyType === "Scarab") {
      assert.equal(enemy.width, 250);
    }
  }
});

test("Scarabs spawn in clear air and wander until they detect the player", () => {
  const floor = { x: 0, y: 700, width: 1200, height: 100, type: "Ground" };
  const wall = { x: 550, y: 0, width: 50, height: 700, type: "Wall" };
  const worldBounds = { left: 0, right: 1200, top: 0, bottom: 800 };
  const collisionRects = [floor, wall];
  const [scarab] = createMatahaEncounters(
    [createAncientSpawn("Scarab")],
    new Set(),
    { worldBounds, collisionRects },
  );
  const initialPosition = { x: scarab.x, y: scarab.y };
  const distantPlayer = { x: 2000, y: 1000, width: 60, height: 100 };

  assert.equal(scarab.state, "wander");
  assert.equal(scarab.grounded, false);
  assert.ok(scarab.x >= worldBounds.left);
  assert.ok(scarab.x + scarab.width <= worldBounds.right);
  assert.ok(scarab.y >= worldBounds.top);
  assert.ok(scarab.y + scarab.height < floor.y);

  for (let frame = 0; frame < 30; frame += 1) {
    updateMatahaEncounters(
      [scarab],
      distantPlayer,
      0.1,
      collisionRects,
      worldBounds,
    );
    assert.ok(
      scarab.x + scarab.width <= wall.x ||
        scarab.x >= wall.x + wall.width ||
        scarab.y + scarab.height <= wall.y ||
        scarab.y >= wall.y + wall.height,
    );
  }
  assert.equal(scarab.state, "wander");
  assert.notDeepEqual({ x: scarab.x, y: scarab.y }, initialPosition);

  const nearbyPlayer = {
    x: scarab.x + scarab.width / 2 - 30,
    y: scarab.y + scarab.height / 2 - 50,
    width: 60,
    height: 100,
  };
  updateMatahaEncounters([scarab], nearbyPlayer, 0.016, collisionRects, worldBounds);
  assert.ok(["chase", "attack"].includes(scarab.state));
});

test("scorpion resumes pursuit after completing an attack on a retreating player", () => {
  const [enemy] = createMatahaEncounters([createScorpionSpawn()]);
  const player = {
    x: 180,
    y: enemy.y,
    width: 60,
    height: 60,
    damageTime: 0,
    hits: 0,
    takeDamage(damage) {
      this.hits += damage;
      return damage;
    },
  };

  updateMatahaEncounters([enemy], player, 0.01);
  assert.equal(enemy.state, "attack");
  updateMatahaEncounters([enemy], player, 0.3);
  assert.equal(enemy.attackHitPending, false);
  updateMatahaEncounters([enemy], player, 0.02);
  assert.equal(applyEncounterContactDamage(player, [enemy], 1000), 1);
  assert.equal(player.hits, 1);

  updateMatahaEncounters([enemy], player, 0.18);
  updateMatahaEncounters([enemy], player, 0.34);
  updateMatahaEncounters([enemy], player, 0.02);
  assert.equal(enemy.state, "attack");
  updateMatahaEncounters([enemy], player, 0.32);
  assert.equal(applyEncounterContactDamage(player, [enemy], 2000), 1);
  assert.equal(player.hits, 2);

  player.x = 1500;
  updateMatahaEncounters([enemy], player, 0.02);
  assert.equal(enemy.state, "attack");
  assert.equal(enemy.attackHitPending, false);

  updateMatahaEncounters([enemy], player, 0.5);
  assert.equal(enemy.state, "chase");

  player.x = 80;
  updateMatahaEncounters([enemy], player, 0.1);
  assert.equal(enemy.direction, -1);
  assert.equal(enemy.state, "chase");
  updateMatahaEncounters([enemy], player, 0.3);
  assert.equal(enemy.state, "attack");
  updateMatahaEncounters([enemy], player, 0.32);
  assert.equal(applyEncounterContactDamage(player, [enemy], 3000), 1);
  assert.equal(player.hits, 3);

  enemy.dying = true;
  enemy.attackHitPending = true;
  assert.equal(applyEncounterContactDamage(player, [enemy], 5000), 0);
});

test("Jackal and Scarab use the ancient enemy encounter states", () => {
  const flightContext = {
    worldBounds: { left: 0, right: 3000, top: 0, bottom: 1000 },
    collisionRects: [],
  };
  for (const enemyType of ["Jackal", "Scarab"]) {
    const [enemy] = createMatahaEncounters(
      [createAncientSpawn(enemyType)],
      new Set(),
      flightContext,
    );
    const player = {
      x: enemy.x + enemy.width / 2 - 30,
      y: enemy.y + enemy.height / 2 - 30,
      width: 60,
      height: 60,
      damageTime: 0,
      invulnerabilityTime: 0,
      hits: 0,
      takeDamage(damage) {
        this.hits += damage;
        return damage;
      },
    };

    updateMatahaEncounters(
      [enemy],
      player,
      0.01,
      flightContext.collisionRects,
      flightContext.worldBounds,
    );
    assert.equal(enemy.enemyType, enemyType);
    assert.equal(enemy.state, "attack");
    updateMatahaEncounters(
      [enemy],
      player,
      0.32,
      flightContext.collisionRects,
      flightContext.worldBounds,
    );
    assert.equal(applyEncounterContactDamage(player, [enemy], 1000), 1);
    assert.equal(player.hits, 1);
  }
});

test("Jackals and Scarabs pursue the player beyond their patrol lanes", () => {
  const worldBounds = { left: 0, right: 3000, top: 0, bottom: 1000 };
  for (const enemyType of ["Jackal", "Scarab"]) {
    const [enemy] = createMatahaEncounters(
      [createAncientSpawn(enemyType)],
      new Set(),
      { worldBounds, collisionRects: [] },
    );
    if (enemyType === "Scarab") {
      enemy.x = 100;
      enemy.y = 100;
    }
    const player = {
      x: enemyType === "Jackal"
        ? 780
        : enemy.x + enemy.width / 2 + 270 - 30,
      y: enemyType === "Jackal"
        ? enemy.y
        : enemy.y + enemy.height / 2 - 30,
      width: 60,
      height: 60,
    };

    updateMatahaEncounters([enemy], player, 0.1, [], worldBounds);
    assert.equal(enemy.state, "chase", enemyType);

    player.x = 1500;
    for (let frame = 0; frame < 30; frame += 1) {
      updateMatahaEncounters([enemy], player, 0.1, [], worldBounds);
    }

    assert.equal(enemy.state, "chase", enemyType);
    assert.ok(enemy.x > enemy.patrolRight - enemy.width, enemyType);
    assert.ok(enemy.x < worldBounds.right - enemy.width, enemyType);
  }
});

test("player attacks reduce enemy health and remove defeated enemies", () => {
  const player = {
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    facing: 1,
    characterId: "character-one",
    animation: "attack",
    animationTime: 0.1,
    attackTime: 0.2,
    attackId: 1,
  };
  const collisionShape = getPlayerSwordCollisionShape(player);
  assert.ok(collisionShape);

  const [enemy] = createMatahaEncounters([{
    id: 1,
    name: "Guardian",
    type: "EnemySpawn",
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    properties: { enemyType: "Guardian", health: 2, damage: 1 },
  }]);
  enemy.state = "recover";

  const hitPositions = [];
  let defeats = 0;
  assert.equal(
    resolveMatahaAttacks(
      player,
      [enemy],
      () => {
        defeats += 1;
      },
      (position) => {
        hitPositions.push(position);
      },
    ),
    1,
  );
  assert.deepEqual(hitPositions, [getCollisionShapeCenter(enemy)]);
  assert.equal(enemy.health, 1);
  assert.equal(
    resolveMatahaAttacks(player, [enemy], undefined, (position) => {
      hitPositions.push(position);
    }),
    0,
  );
  assert.equal(hitPositions.length, 1);

  player.attackId = 2;
  assert.equal(resolveMatahaAttacks(player, [enemy], () => {
    defeats += 1;
  }), 1);
  assert.equal(enemy.health, 0);
  assert.equal(enemy.dying, true);
  assert.equal(defeats, 1);

  updateMatahaEncounters([enemy], player, 1);
  assert.equal(enemy.active, false);
});

test("co-op attacks with matching attack IDs both register and enemies target the nearer player", () => {
  const players = [1, 2].map((playerId) => ({
    playerId,
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    facing: 1,
    characterId: "character-one",
    animation: "attack",
    animationTime: 0.1,
    attackTime: 0.2,
    attackId: 1,
  }));
  const [enemy] = createMatahaEncounters([{
    id: 2,
    name: "Guardian",
    type: "EnemySpawn",
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    properties: { enemyType: "Guardian", health: 3, damage: 1 },
  }]);
  enemy.state = "recover";

  assert.equal(resolveMatahaAttacks(players, [enemy]), 2);
  assert.equal(enemy.health, 1);
  assert.equal(resolveMatahaAttacks(players, [enemy]), 0);

  const [targetingEnemy] = createMatahaEncounters([{
    id: 3,
    name: "Guardian",
    type: "EnemySpawn",
    x: 400,
    y: 100,
    width: 60,
    height: 100,
    properties: { enemyType: "Guardian", health: 3, damage: 1 },
  }]);
  targetingEnemy.stateTime = 0.89;
  updateMatahaEncounters(
    [targetingEnemy],
    [
      { x: 100, y: 100, width: 60, height: 100 },
      { x: 900, y: 100, width: 60, height: 100 },
    ],
    0.02,
  );
  assert.equal(targetingEnemy.direction, -1);
  assert.equal(targetingEnemy.state, "charge");

  const contactPlayers = [1, 2].map((playerId) => ({
    playerId,
    health: 5,
    damageTime: 0,
    invulnerabilityTime: 0,
    overlaps: () => playerId === 2,
    takeDamage(damage) {
      return damage;
    },
  }));
  const contactHits = applyEncounterContactDamage(
    contactPlayers,
    [{
      active: true,
      dying: false,
      enemyType: "Guardian",
      state: "charge",
      nextDamageTime: 0,
      damage: 1,
      x: 100,
      width: 60,
    }],
    1000,
  );
  assert.deepEqual(contactHits.map(({ player }) => player.playerId), [2]);
});

test("a surviving enemy is nudged away from the player after a hit", () => {
  const player = {
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    facing: 1,
    characterId: "character-one",
    animation: "attack",
    animationTime: 0.1,
    attackTime: 0.2,
    attackId: 1,
  };
  const [enemy] = createMatahaEncounters([{
    id: 2,
    name: "Guardian",
    type: "EnemySpawn",
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    properties: { enemyType: "Guardian", health: 2, damage: 1 },
  }]);
  enemy.state = "recover";

  assert.equal(resolveMatahaAttacks(player, [enemy]), 1);
  updateMatahaEncounters([enemy], player, 0.1);

  assert.equal(enemy.x, 118);
  assert.equal(enemy.health, 1);
});

test("vertical attack input selects the matching attack animation", () => {
  const niroDownAttack = PLAYER_ANIMATIONS["character-one"].downAttack;
  assert.equal(niroDownAttack.columns, 4);
  assert.equal(niroDownAttack.rows, 2);
  assert.equal(niroDownAttack.frames.length, 8);
  const niroUpAttack = PLAYER_ANIMATIONS["character-one"].upAttack;
  assert.equal(niroUpAttack.assetUrl, "/assets/sprites/niro-upattack-4x2.png");
  assert.equal(niroUpAttack.columns, 4);
  assert.equal(niroUpAttack.rows, 2);
  assert.equal(niroUpAttack.frames.length, 8);
  assert.equal(niroUpAttack.fps, (8 * 40) / 24);
  assert.equal(PLAYER_ANIMATIONS["character-one"].idle.fps, 8);
  assert.equal(PLAYER_ANIMATIONS["character-one"].walk.fps, 12);

  const previousWindow = globalThis.window;
  globalThis.window = { addEventListener() {} };
  const press = (key) => ({
    key,
    repeat: false,
    target: { closest: () => false },
    preventDefault() {},
  });

  try {
    const player = new Player(100, 100, 60, 100);
    player.onKeyDown(press("x"));
    player.onKeyDown(press("s"));
    player.updateStep(1 / 120, [], 1920, [], {
      left: 0,
      right: 1920,
      bottom: 2000,
    });

    assert.equal(player.animation, "downAttack");
    assert.equal(player.attackTime, 0.6);

    const upAttackPlayer = new Player(100, 100, 60, 100);
    upAttackPlayer.onKeyDown(press("x"));
    upAttackPlayer.onKeyDown(press("arrowup"));
    upAttackPlayer.updateStep(1 / 120, [], 1920, [], {
      left: 0,
      right: 1920,
      bottom: 2000,
    });
    assert.equal(upAttackPlayer.animation, "upAttack");
    assert.equal(upAttackPlayer.attackTime, 0.6);

    const normalPlayer = new Player(100, 100, 60, 100);
    normalPlayer.onKeyDown(press("x"));
    normalPlayer.updateStep(1 / 120, [], 1920, [], {
      left: 0,
      right: 1920,
      bottom: 2000,
    });
    assert.equal(normalPlayer.animation, "attack");
    assert.equal(normalPlayer.attackTime, 0.32);

    const secondCharacterPlayer = new Player(100, 100, 60, 100);
    secondCharacterPlayer.characterId = "character-two";
    secondCharacterPlayer.onKeyDown(press("x"));
    secondCharacterPlayer.onKeyDown(press("s"));
    secondCharacterPlayer.updateStep(1 / 120, [], 1920, [], {
      left: 0,
      right: 1920,
      bottom: 2000,
    });
    assert.equal(secondCharacterPlayer.attackTime, 0.5);

    const secondCharacterUpAttack = new Player(100, 100, 60, 100);
    secondCharacterUpAttack.characterId = "character-two";
    secondCharacterUpAttack.onKeyDown(press("x"));
    secondCharacterUpAttack.onKeyDown(press("arrowup"));
    secondCharacterUpAttack.updateStep(1 / 120, [], 1920, [], {
      left: 0,
      right: 1920,
      bottom: 2000,
    });
    assert.equal(secondCharacterUpAttack.animation, "upAttack");
    assert.equal(secondCharacterUpAttack.attackTime, 0.32);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("Niro idle animation crops the measured 4x2 sheet", () => {
  const idle = PLAYER_ANIMATIONS["character-one"].idle;
  assert.equal(idle.assetUrl, "/assets/sprites/niro-idle-4x2.png");
  assert.equal(idle.imageWidth, 2720);
  assert.equal(idle.imageHeight, 1530);
  assert.equal(idle.columns, 4);
  assert.equal(idle.rows, 2);
  assert.equal(idle.frameWidth, 680);
  assert.equal(idle.frameHeight, 765);
  assert.equal(idle.frames.length, 8);
  assert.ok(idle.frames[7][0] + idle.frameWidth <= idle.imageWidth);
  assert.ok(idle.frames[7][1] + idle.frameHeight <= idle.imageHeight);
});

test("all wired Niro sheets match their measured 4x2 PNG grids", () => {
  const checkedAssets = new Set();
  for (const [name, animation] of Object.entries(PLAYER_ANIMATIONS["character-one"])) {
    if (name === "climb" || checkedAssets.has(animation.assetUrl)) continue;
    checkedAssets.add(animation.assetUrl);

    assert.equal(animation.columns, 4, name);
    assert.equal(animation.rows, 2, name);
    assert.equal(animation.frames.length, 8, name);

    const path = resolve("public", animation.assetUrl.slice(1));
    const file = openSync(path, "r");
    const header = Buffer.alloc(24);
    try {
      assert.equal(readSync(file, header, 0, header.length, 0), header.length, name);
    } finally {
      closeSync(file);
    }

    assert.deepEqual(
      [animation.imageWidth, animation.imageHeight],
      [header.readUInt32BE(16), header.readUInt32BE(20)],
      name,
    );
    assert.equal(animation.frameWidth * animation.columns, animation.imageWidth, name);
    assert.equal(animation.frameHeight * animation.rows, animation.imageHeight, name);
    for (const [x, y, width, height] of animation.frames) {
      assert.ok(x >= 0 && y >= 0, name);
      assert.ok(x + width <= animation.imageWidth, name);
      assert.ok(y + height <= animation.imageHeight, name);
    }
  }
});

test("forward slash hitbox follows the active frames of the 8-frame sheet", () => {
  const player = {
    x: 100,
    y: 50,
    width: 60,
    height: 100,
    facing: 1,
    characterId: "character-one",
    animation: "attack",
    animationTime: 0.08,
    attackTime: 0.32,
  };

  assert.ok(getPlayerSwordCollisionShape(player));
  assert.equal(
    getPlayerSwordCollisionShape({ ...player, animationTime: 0.04 }),
    null,
  );
  assert.equal(
    getPlayerSwordCollisionShape({ ...player, animationTime: 0.2 }),
    null,
  );
});

test("downattack hitbox uses the forward rectangle dimensions beneath the player", () => {
  const player = {
    x: 100,
    y: 50,
    width: 60,
    height: 100,
    facing: -1,
    characterId: "character-one",
    animation: "downAttack",
    animationTime: 0.1,
    attackTime: 0.2,
  };

  const shape = getPlayerSwordCollisionShape(player);
  const animation = PLAYER_ANIMATIONS["character-one"].downAttack;
  const frameIndex = Math.floor(player.animationTime * animation.fps);
  const scale = (player.height * 1.1) / animation.frames[frameIndex][3];
  const expectedWidth = 300 * scale;
  assert.ok(
    Math.abs(shape.x - (player.x + player.width / 2 - expectedWidth / 2)) <
      1e-8,
  );
  assert.equal(shape.y, 150);
  assert.ok(Math.abs(shape.width - expectedWidth) < 1e-8);
  assert.equal(shape.height, 30);
  assert.equal(
    getPlayerSwordCollisionShape({ ...player, animationTime: 0 }),
    null,
  );
});

test("upattack hitbox sits above the player regardless of facing direction", () => {
  const player = {
    x: 100,
    y: 50,
    width: 60,
    height: 100,
    facing: -1,
    characterId: "character-one",
    animation: "upAttack",
    animationTime: 0.2,
    attackTime: 0.2,
  };

  const shape = getPlayerSwordCollisionShape(player);
  const animation = PLAYER_ANIMATIONS["character-one"].upAttack;
  const frameIndex = Math.floor(player.animationTime * animation.fps);
  const frameHeight = animation.frames[frameIndex][3];
  const scale = (player.height * 1.1) / frameHeight;
  const expectedHeight = 300 * scale;
  const centerX = player.x + player.width / 2;
  assert.equal(shape.x, centerX - 30);
  assert.ok(Math.abs(shape.y - (player.y - expectedHeight)) < 1e-8);
  assert.equal(shape.width, 60);
  assert.ok(Math.abs(shape.height - expectedHeight) < 1e-8);
  assert.equal(
    getPlayerSwordCollisionShape({ ...player, facing: 1 }).x,
    shape.x,
  );
  assert.equal(
    getPlayerSwordCollisionShape({ ...player, animationTime: 0.05 }),
    null,
  );
});

test("a confirmed down-attack hit bounces the player upward once per attack", () => {
  const previousWindow = globalThis.window;
  globalThis.window = { addEventListener() {} };

  try {
    const player = new Player(100, 50, 60, 100);
    player.animation = "downAttack";
    player.attackTime = 0.6;
    player.attackId = 3;
    player.animationTime = 0.1;
    player.grounded = true;
    const enemy = {
      active: true,
      enemyType: "Scorpion",
      health: 2,
      lastHitAttackId: -1,
      x: 100,
      y: 150,
      width: 30,
      height: 30,
    };

    assert.equal(resolveMatahaAttacks(player, [enemy]), 1);
    assert.ok(player.velocityY < 0);
    assert.equal(player.grounded, false);

    player.velocityY = 100;
    assert.equal(resolveMatahaAttacks(player, [enemy]), 0);
    assert.equal(player.velocityY, 100);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("Tiled maps reject removed Mummy enemy spawns", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    properties: {},
    layers: [
      {
        type: "objectgroup",
        name: "PlayerSpawn",
        properties: { room: 1 },
        objects: [
          { id: 1, name: "PlayerSpawn", type: "PlayerSpawn", x: 10, y: 20 },
        ],
      },
      {
        type: "objectgroup",
        name: "EnemySpawns",
        objects: [
          {
            id: 2,
            name: "Mummy",
            type: "EnemySpawn",
            x: 100,
            y: 100,
            width: 50,
            height: 80,
            properties: { enemyType: "Mummy" },
          },
        ],
      },
    ],
  };
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  globalThis.window = { location: { href: "http://localhost/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => JSON.stringify(mapData),
  });

  try {
    await assert.rejects(
      new TiledMapLoader().load("/room-1.json"),
      /unsupported enemyType "Mummy"/,
    );
  } finally {
    globalThis.fetch = previousFetch;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("Tiled moving platforms link collision shapes and validate movement", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    properties: { worldId: "world-01-mataha" },
    layers: [
      {
        type: "objectgroup",
        name: "PlayerSpawn",
        properties: { room: 1 },
        objects: [
          { id: 1, name: "PlayerSpawn", type: "PlayerSpawn", x: 10, y: 20 },
        ],
      },
      {
        type: "tilelayer",
        name: "Front",
        width: 1,
        height: 1,
        data: [0],
      },
      {
        type: "tilelayer",
        name: "Ground",
        width: 1,
        height: 1,
        data: [0],
      },
      {
        type: "objectgroup",
        name: "Collision",
        objects: [
          { id: 10, name: "ground", type: "ground", x: 0, y: 200, width: 500, height: 40 },
        ],
      },
    ],
  };
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  globalThis.window = { location: { href: "http://localhost/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => JSON.stringify(mapData),
  });

  try {
    const tiledMap = await new TiledMapLoader().load("/room-1.json");

    assert.deepEqual(tiledMap.collisionRects.map(({ id }) => id), [10]);
    assert.equal(tiledMap.movingObjects.length, 0);
    assert.equal(
      tiledMap.layers.find((layer) => layer.name === "Front").playerForeground,
      true,
    );
    assert.equal(
      tiledMap.layers.find((layer) => layer.name === "Ground").playerForeground,
      false,
    );
    const movingPlatform = {
      id: 6,
      name: "moving-platform",
      x: 0,
      y: 100,
      width: 32,
      height: 16,
      properties: {
        moving: 1,
        first_x: 0,
        first_y: 100,
        last_x: 100,
        last_y: 100,
        collision: 10,
        speed: 75,
        move_in_touch: 1,
      },
    };
    mapData.layers.push({
      type: "objectgroup",
      name: "platforms",
      objects: [movingPlatform],
    });
    const movingMap = await new TiledMapLoader().load("/room-1.json");
    const [platform] = createDynamicPlatforms(movingMap);
    assert.equal(platform.speed, 75);
    assert.equal(platform.moveInTouch, true);
    assert.equal(platform.triggered, false);

    movingPlatform.properties.speed = 0;
    await assert.rejects(
      new TiledMapLoader().load("/room-1.json"),
      /needs a positive finite speed property/,
    );
    movingPlatform.properties.speed = 75;
    movingPlatform.properties.move_in_touch = 2;
    await assert.rejects(
      new TiledMapLoader().load("/room-1.json"),
      /needs move_in_touch set to integer 1 or 0/,
    );
  } finally {
    globalThis.fetch = previousFetch;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("move-in-touch platforms wait for landing while automatic platforms keep moving", () => {
  const collisionRects = [
    { id: 10, x: 0, y: 100, width: 50, height: 10 },
    { id: 11, x: 0, y: 200, width: 50, height: 10 },
  ];
  const movingObjects = [
    {
      id: 1,
      x: 0,
      y: 100,
      width: 50,
      height: 10,
      properties: {
        collision: 10,
        first_x: 0,
        first_y: 100,
        last_x: 100,
        last_y: 100,
        move_in_touch: 1,
        speed: 100,
      },
    },
    {
      id: 2,
      x: 0,
      y: 200,
      width: 50,
      height: 10,
      properties: {
        collision: 11,
        first_x: 0,
        first_y: 200,
        last_x: 100,
        last_y: 200,
        move_in_touch: 0,
        speed: 100,
      },
    },
  ];
  const [onTouch, automatic] = createDynamicPlatforms({
    layers: [],
    collisionRects,
    movingObjects,
    movingPlatforms: [],
    temporaryPlatforms: [],
  });
  const player = Object.assign(Object.create(Player.prototype), {
    x: 1000,
    y: 0,
    width: 100,
    height: 200,
    grounded: false,
  });

  updateDynamicPlatforms([onTouch, automatic], collisionRects, player, 1000);
  assert.equal(onTouch.positionX, 0);
  assert.equal(automatic.positionX, 100);

  player.x = 10;
  player.y = -80;
  assert.equal(player.touches(collisionRects[0]), true);
  updateDynamicPlatforms([onTouch, automatic], collisionRects, player, 1000);
  assert.equal(onTouch.triggered, true);
  assert.equal(onTouch.positionX, 0);

  player.y = -100;
  player.grounded = true;
  assert.equal(player.touches(collisionRects[0]), false);
  updateDynamicPlatforms([onTouch, automatic], collisionRects, player, 1000);
  assert.equal(onTouch.triggered, true);
  assert.equal(onTouch.positionX, 100);
  assert.equal(player.x, 110);
});

test("moving platforms carry both local players that are standing on them", () => {
  const platform = {
    kind: "moving",
    x: 0,
    y: 100,
    width: 120,
    height: 10,
    startX: 0,
    startY: 100,
    active: true,
    targetX: 100,
    targetY: 100,
    speed: 50,
  };
  const players = [10, 50].map((x) =>
    ({
      x,
      y: 0,
      width: 40,
      height: 100,
      grounded: true,
      overlapsFeet: () => true,
    }),
  );

  updateDynamicPlatforms([platform], [], players, 1000);

  assert.deepEqual(players.map((player) => player.x), [60, 100]);
  assert.equal(platform.x, 50);
});

test("moving platforms do not carry airborne players aligned with artwork bounds", () => {
  const collisionShape = { id: 10, x: 0, y: 100, width: 50, height: 10 };
  const artwork = {
    objectId: 1,
    x: 0,
    y: 0,
    width: 50,
    height: 100,
    objectOrigin: { x: 0, y: 100 },
  };
  const [platform] = createDynamicPlatforms({
    layers: [{ tileObjects: [artwork] }],
    collisionRects: [collisionShape],
    movingObjects: [
      {
        id: 1,
        x: 0,
        y: 100,
        width: 50,
        height: 100,
        properties: {
          collision: 10,
          first_x: 0,
          first_y: 100,
          last_x: 0,
          last_y: 0,
          move_in_touch: 1,
          speed: 100,
        },
      },
    ],
    movingPlatforms: [],
    temporaryPlatforms: [],
  });
  const player = Object.assign(Object.create(Player.prototype), {
    x: 10,
    y: -200,
    width: 100,
    height: 200,
    grounded: false,
  });
  platform.triggered = true;

  updateDynamicPlatforms([platform], [collisionShape], player, 1000);

  assert.equal(platform.positionY, 100);
  assert.equal(collisionShape.y, 100);
  assert.equal(player.y, -200);
});

test("player touch detection includes side contact at exact collision edges", () => {
  const player = Object.assign(Object.create(Player.prototype), {
    x: -15,
    y: 105,
    width: 20,
    height: 20,
  });
  const platform = { x: 0, y: 100, width: 50, height: 10 };

  assert.equal(player.overlaps(platform), false);
  assert.equal(player.touches(platform), true);
});

test("player stays on a moving polygon platform after floating-point carry", () => {
  const previousWindow = globalThis.window;
  globalThis.window = {
    addEventListener() {},
    removeEventListener() {},
  };
  try {
    const collisionShape = {
      id: 10,
      type: "Platform",
      x: 0,
      y: 98,
      width: 100,
      height: 4,
      points: [
        { x: 100, y: 98 },
        { x: 0, y: 98 },
        { x: 0, y: 102 },
        { x: 100, y: 102 },
      ],
    };
    const [platform] = createDynamicPlatforms({
      layers: [],
      collisionRects: [collisionShape],
      movingObjects: [
        {
          id: 1,
          x: 0,
          y: 100,
          width: 100,
          height: 4,
          properties: {
            collision: 10,
            first_x: 0,
            first_y: 100,
            last_x: 100,
            last_y: 0,
            move_in_touch: 1,
            speed: 200,
          },
        },
      ],
      movingPlatforms: [],
      temporaryPlatforms: [],
    });
    const player = new Player(0, -102 + 1e-13, 100, 200);
    player.characterId = "character-one";
    player.grounded = true;

    updateDynamicPlatforms([platform], [collisionShape], player, 16);
    player.update(0.016, [collisionShape], 1000, [], null);

    assert.equal(player.grounded, true);
    assert.equal(player.velocityY, 0);
    assert.ok(Math.abs(player.y + player.height - collisionShape.y) < 1e-6);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
