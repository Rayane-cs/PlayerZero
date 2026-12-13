import assert from "node:assert/strict";
import test from "node:test";
import {
  applyEncounterContactDamage,
  createMatahaEncounters,
  resolveMatahaAttacks,
  updateMatahaEncounters,
} from "../src/engine/MatahaEncounters.js";
import {
  getCollisionShapeCenter,
  getPlayerSwordCollisionShape,
} from "../src/engine/CombatHitboxes.js";
import { PLAYER_ANIMATIONS } from "../src/player-animations.js";
import { TiledMapLoader } from "../src/engine/TiledMapLoader.js";
import {
  createRosethornMatriarch,
  updateRosethornMatriarch,
} from "../src/engine/enemies/rosethorn-matriarch.js";
import {
  createDynamicPlatforms,
  updateDynamicPlatforms,
} from "../src/engine/MatahaSystems.js";
import { Player } from "../src/Player.js";

function createSpawn(overrides = {}) {
  return {
    id: 1,
    name: "ThornbloomStalker",
    type: "ThornbloomStalker",
    x: 100,
    y: 100,
    width: 80,
    height: 60,
    properties: {
      enemyType: "ThornbloomStalker",
      health: 2,
      damage: 1,
      moving: 1,
      a: 100,
      b: 200,
      fieldID: 3,
      attackFieldID: 4,
    },
    collisionShapes: [{ id: 1, x: 100, y: 100, width: 80, height: 60 }],
    fieldShapes: [{ id: 3, x: 80, y: 80, width: 240, height: 100 }],
    attackFieldShapes: [{ id: 4, x: 120, y: 80, width: 120, height: 100 }],
    ...overrides,
  };
}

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

test("scorpion chases inside its view range and gives up beyond its leash", () => {
  const [enemy] = createMatahaEncounters([createScorpionSpawn()]);
  const player = { x: 850, y: enemy.y, width: 40, height: 60 };
  updateMatahaEncounters([enemy], player, 0.1);
  assert.equal(enemy.state, "patrol");

  const patrolX = enemy.x;
  player.x = 500;
  updateMatahaEncounters([enemy], player, 0.1);
  assert.equal(enemy.state, "chase");
  assert.ok(enemy.x > patrolX);

  player.x = 1500;
  const chaseX = enemy.x;
  updateMatahaEncounters([enemy], player, 0.1);
  assert.equal(enemy.state, "patrol");
  assert.equal(enemy.x, chaseX);
});

test("scorpion repeats its lunge attack until the player leaves its leash", () => {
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
  assert.equal(enemy.state, "patrol");
  assert.equal(enemy.attackHitPending, false);

  player.x = 80;
  updateMatahaEncounters([enemy], player, 0.1);
  assert.equal(enemy.direction, -1);
  assert.equal(enemy.state, "attack");
  updateMatahaEncounters([enemy], player, 0.32);
  assert.equal(applyEncounterContactDamage(player, [enemy], 3000), 1);
  assert.equal(player.hits, 3);

  enemy.dying = true;
  enemy.attackHitPending = true;
  assert.equal(applyEncounterContactDamage(player, [enemy], 5000), 0);
});

test("patrol movement carries linked collision and field shapes", () => {
  const [enemy] = createMatahaEncounters([createSpawn()]);
  const player = { x: 800, y: 100, width: 40, height: 60 };

  updateMatahaEncounters([enemy], player, 0.5);

  assert.equal(enemy.state, "patrol");
  assert.equal(enemy.x, 136);
  assert.equal(enemy.collisionShapes[0].x, 136);
  assert.equal(enemy.fieldShapes[0].x, 116);
  assert.equal(enemy.attackFieldShapes[0].x, 156);
});

test("field detection starts an attack that damages the player once", () => {
  const [enemy] = createMatahaEncounters([
    createSpawn({
      properties: { ...createSpawn().properties, moving: 0 },
    }),
  ]);
  const player = {
    x: 135,
    y: 100,
    width: 40,
    height: 60,
    damageTime: 0,
    takeDamage(damage) {
      this.damageTime = 0.5;
      this.health = (this.health || 7) - damage;
      return damage;
    },
  };

  updateMatahaEncounters([enemy], player, 0.01);
  assert.equal(enemy.state, "attack");
  updateMatahaEncounters([enemy], player, 0.6);
  assert.equal(enemy.attackHitPending, true);

  assert.equal(applyEncounterContactDamage(player, [enemy], 1000), 1);
  assert.equal(player.health, 6);
  assert.equal(enemy.attackHitPending, false);
  assert.equal(applyEncounterContactDamage(player, [enemy], 1100), 0);
  assert.equal(player.health, 6);
});

test("the attack field starts attacks and defines their damage area", () => {
  const [enemy] = createMatahaEncounters([
    createSpawn({
      properties: { ...createSpawn().properties, moving: 0 },
      fieldShapes: [{ id: 3, x: 80, y: 80, width: 400, height: 100 }],
      attackFieldShapes: [{ id: 4, x: 280, y: 80, width: 100, height: 100 }],
    }),
  ]);
  const player = {
    x: 300,
    y: 100,
    width: 40,
    height: 60,
    damageTime: 0,
    takeDamage(damage) {
      return damage;
    },
  };

  updateMatahaEncounters([enemy], player, 0.01);
  assert.equal(enemy.state, "attack");
  updateMatahaEncounters([enemy], player, 0.6);
  assert.equal(enemy.attackHitPending, true);
  assert.equal(applyEncounterContactDamage(player, [enemy], 1000), 1);
  assert.equal(enemy.attackHitPending, false);

  player.x = 100;
  enemy.attackHitPending = true;
  assert.equal(applyEncounterContactDamage(player, [enemy], 2000), 0);
});

test("aggro field alone makes the stalker chase without attacking", () => {
  const [enemy] = createMatahaEncounters([
    createSpawn({
      properties: { ...createSpawn().properties, moving: 0 },
      fieldShapes: [{ id: 3, x: 80, y: 80, width: 500, height: 100 }],
      attackFieldShapes: [{ id: 4, x: 400, y: 80, width: 100, height: 100 }],
    }),
  ]);
  const player = { x: 150, y: 100, width: 40, height: 60 };

  updateMatahaEncounters([enemy], player, 0.1);

  assert.equal(enemy.state, "chase");
  assert.equal(enemy.attackHitPending, false);
});

test("Rosethorn Matriarch alternates melee and throw attacks", () => {
  const enemy = createRosethornMatriarch({
    id: 148,
    enemyType: "RosethornMatriarch",
    active: true,
    x: 4970,
    y: 1399,
    width: 156,
    height: 230,
    properties: { moving: 1, a: 5768, b: 4970, health: 4 },
    collisionShapes: [{ id: 148, x: 4970, y: 1399, width: 156, height: 230 }],
    fieldShapes: [{ id: 149, x: 4194, y: 1040, width: 1752, height: 664 }],
    attackFieldShapes: [{ id: 150, x: 4880, y: 1370, width: 378, height: 255 }],
  });
  const player = { x: 4920, y: 1399, width: 40, height: 100 };

  updateRosethornMatriarch(enemy, player, 0.01);
  assert.equal(enemy.state, "vineSlash");

  enemy.attackCooldown = 0;
  enemy.state = "chase";
  enemy.stateTime = 0;
  player.x = 4500;
  updateRosethornMatriarch(enemy, player, 0.01);
  assert.equal(enemy.state, "throwAttack");
});

test("player attacks reduce configured hit health and play the death animation", () => {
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

  const [enemy] = createMatahaEncounters([
    createSpawn({
      properties: { ...createSpawn().properties, moving: 0, health: 2 },
      collisionShapes: [collisionShape],
      fieldShapes: [{ id: 3, x: 1000, y: 1000, width: 100, height: 100 }],
      attackFieldShapes: [{ id: 4, x: 1000, y: 1000, width: 100, height: 100 }],
    }),
  ]);

  const hitPositions = [];
  assert.equal(
    resolveMatahaAttacks(player, [enemy], undefined, (position) => {
      hitPositions.push(position);
    }),
    1,
  );
  assert.deepEqual(hitPositions, [
    getCollisionShapeCenter(enemy.collisionShapes[0]),
  ]);
  assert.equal(enemy.health, 1);
  assert.equal(enemy.state, "damage");
  assert.equal(
    resolveMatahaAttacks(player, [enemy], undefined, (position) => {
      hitPositions.push(position);
    }),
    0,
  );
  assert.equal(hitPositions.length, 1);

  player.attackId = 2;
  assert.equal(resolveMatahaAttacks(player, [enemy]), 1);
  assert.equal(enemy.health, 0);
  assert.equal(enemy.state, "death");
  assert.equal(enemy.dying, true);

  updateMatahaEncounters([enemy], player, 1);
  assert.equal(enemy.active, false);
});

test("vertical attack input selects the matching attack animation", () => {
  const niroDownAttack = PLAYER_ANIMATIONS["character-one"].downAttack;
  assert.equal(niroDownAttack.columns, 6);
  assert.equal(niroDownAttack.rows, 4);
  assert.equal(niroDownAttack.frames.length, 24);
  const niroUpAttack = PLAYER_ANIMATIONS["character-one"].upAttack;
  assert.equal(niroUpAttack.assetUrl, "/assets/sprites/niro-upattack-6x4.png");
  assert.equal(niroUpAttack.columns, 6);
  assert.equal(niroUpAttack.rows, 4);
  assert.equal(niroUpAttack.frames.length, 24);
  assert.equal(niroUpAttack.fps, 40);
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

test("upattack hitbox sits beside the player and follows facing direction", () => {
  const player = {
    x: 100,
    y: 50,
    width: 60,
    height: 100,
    facing: -1,
    characterId: "character-one",
    animation: "upAttack",
    animationTime: 0.125,
    attackTime: 0.2,
  };

  const shape = getPlayerSwordCollisionShape(player);
  const animation = PLAYER_ANIMATIONS["character-one"].upAttack;
  const frameIndex = Math.floor(player.animationTime * animation.fps);
  const frameHeight = animation.frames[frameIndex][3];
  const scale = (player.height * 1.1) / frameHeight;
  const expectedHeight = 300 * scale;
  const centerX = player.x + player.width / 2;
  const expectedY = player.y + player.height / 2 - expectedHeight / 2;
  assert.equal(shape.x, centerX - 60);
  assert.ok(Math.abs(shape.y - expectedY) < 1e-8);
  assert.equal(shape.width, 60);
  assert.ok(Math.abs(shape.height - expectedHeight) < 1e-8);
  assert.equal(
    getPlayerSwordCollisionShape({ ...player, facing: 1 }).x,
    centerX,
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
      enemyType: "Mummy",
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

test("Tiled Matriarch fields need no custom properties", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    properties: { worldId: "world-02-rose-city" },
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
        name: "enemy",
        objects: [
          {
            id: 148,
            name: "RosethornMatriarch",
            type: "RosethornMatriarch",
            x: 4970,
            y: 1399,
            width: 156,
            height: 230,
            properties: {
              moving: 1,
              a: 5768,
              b: 4970,
              health: 4,
              fieldID: 149,
              attackFieldID: 150,
            },
          },
          {
            id: 149,
            name: "RosethornMatriarchField",
            type: "RosethornMatriarchField",
            ellipse: true,
            x: 4194,
            y: 1040,
            width: 1752,
            height: 664,
          },
          {
            id: 150,
            name: "AttackField",
            type: "RosethornMatriarchAttackField",
            x: 4880,
            y: 1370,
            width: 378,
            height: 255,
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
    const tiledMap = await new TiledMapLoader().load("/room-1.json");
    assert.equal(tiledMap.enemySpawns.length, 1);
    assert.equal(tiledMap.enemySpawns[0].properties.enemyType, "RosethornMatriarch");
    assert.equal(tiledMap.enemySpawns[0].fieldShapes[0].id, 149);
    assert.equal(tiledMap.enemySpawns[0].attackFieldShapes[0].id, 150);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("Tiled links stalker shapes without making its moving flag a platform", async () => {
  const mapData = {
    type: "map",
    orientation: "orthogonal",
    width: 20,
    height: 20,
    tilewidth: 32,
    tileheight: 32,
    tilesets: [],
    properties: { worldId: "world-02-rose-city" },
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
        name: "enemy",
        objects: [
          {
            id: 4,
            name: "ThornbloomStalker",
            type: "ThornbloomStalker",
            x: 100,
            y: 100,
            width: 80,
            height: 60,
            properties: {
              moving: 1,
              a: 100,
              b: 200,
              fieldID: 3,
              attackFieldID: 5,
              health: 3,
            },
          },
          {
            id: 3,
            name: "ThornbloomStalkerField",
            type: "ThornbloomStalkerField",
            ellipse: true,
            x: 50,
            y: 50,
            width: 200,
            height: 100,
          },
          {
            id: 5,
            name: "AttackField",
            type: "ThornbloomStalkerAttackField",
            x: 100,
            y: 100,
            width: 100,
            height: 100,
          },
        ],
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

    assert.equal(tiledMap.enemySpawns.length, 1);
    assert.equal(tiledMap.enemySpawns[0].properties.enemyType, "ThornbloomStalker");
    assert.equal(tiledMap.enemySpawns[0].collisionShapes[0].id, 4);
    assert.equal(tiledMap.enemySpawns[0].fieldShapes[0].id, 3);
    assert.equal(tiledMap.enemySpawns[0].fieldShapes[0].points.length, 32);
    assert.equal(tiledMap.enemySpawns[0].attackFieldShapes[0].id, 5);
    assert.deepEqual(tiledMap.collisionRects.map(({ id }) => id), [10]);
    assert.equal(tiledMap.movingObjects.length, 0);

    mapData.layers[1].objects[0].properties.fieldID = 10;
    await assert.rejects(
      new TiledMapLoader().load("/room-1.json"),
      /fieldID 10 must reference a ThornbloomStalkerField shape/,
    );
    mapData.layers[1].objects[0].properties.fieldID = 3;
    mapData.layers[1].objects[0].properties.attackFieldID = 3;
    await assert.rejects(
      new TiledMapLoader().load("/room-1.json"),
      /separate fieldID and attackFieldID shapes/,
    );
    mapData.layers[1].objects[0].properties.attackFieldID = 10;
    await assert.rejects(
      new TiledMapLoader().load("/room-1.json"),
      /attackFieldID 10 must reference an AttackField shape/,
    );

    mapData.layers[1].objects[0].properties.attackFieldID = 5;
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
