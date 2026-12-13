import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";

const GID_MASK = 0x1fffffff;
const FLIP_HORIZONTAL = 0x80000000;
const FLIP_VERTICAL = 0x40000000;
const FLIP_DIAGONAL = 0x20000000;
const ELLIPSE_SEGMENTS = 32;
const POLYLINE_COLLISION_WIDTH = 4;
const HEX_COLOR_PATTERN = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const MOVING_COORDINATE_PROPERTIES = [
  "first_x",
  "last_x",
  "first_y",
  "last_y",
];

function numberAttribute(element, name, fallback = 0) {
  const value = element.getAttribute(name);
  return value === null ? fallback : Number(value);
}

function includeBounds(bounds, x, y, width, height) {
  bounds.left = Math.min(bounds.left, x);
  bounds.top = Math.min(bounds.top, y);
  bounds.right = Math.max(bounds.right, x + width);
  bounds.bottom = Math.max(bounds.bottom, y + height);
}

function normalizeProperties(properties) {
  if (!properties) return {};
  if (!Array.isArray(properties)) return properties;
  return Object.fromEntries(properties.map(({ name, value }) => [name, value]));
}

function normalizeName(value = "") {
  return String(value).replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function isDoorObject(object) {
  return normalizeName(object.type) === "door" || normalizeName(object.name) === "door";
}

function validateDoorColor(door) {
  const { color } = door.properties;
  if (color !== undefined && (typeof color !== "string" || !HEX_COLOR_PATTERN.test(color))) {
    throw new Error(
      `Tiled door "${door.name || door.id}" has an invalid color property. Use a hex color such as #d8c6ce.`,
    );
  }
}

function isClimbableObject(object) {
  return ["ladder", "climbable", "seloum", "escalator"].includes(
    normalizeName(object.type),
  );
}

function getObjectPolygon(object) {
  if (Array.isArray(object.polygon)) {
    if (object.polygon.length < 3) {
      throw new Error(`Tiled polygon "${object.name || object.id}" needs at least three points.`);
    }
    return object.polygon.map((point) => ({
      x: object.x + point.x,
      y: object.y + point.y,
    }));
  }

  if (object.ellipse && object.width > 0 && object.height > 0) {
    return Array.from({ length: ELLIPSE_SEGMENTS }, (_, index) => {
      const angle = (index / ELLIPSE_SEGMENTS) * Math.PI * 2;
      return {
        x: object.x + object.width / 2 + Math.cos(angle) * object.width / 2,
        y: object.y + object.height / 2 + Math.sin(angle) * object.height / 2,
      };
    });
  }

  return null;
}

function getObjectPolyline(object) {
  if (!Array.isArray(object.polyline)) return null;
  if (object.polyline.length < 2) {
    throw new Error(`Tiled polyline "${object.name || object.id}" needs at least two points.`);
  }
  return object.polyline.map((point) => ({
    x: object.x + point.x,
    y: object.y + point.y,
  }));
}

function getPolylineCollisionPolygons(points) {
  const polygons = [];
  const halfWidth = POLYLINE_COLLISION_WIDTH / 2;
  for (let index = 0; index + 1 < points.length; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    if (length === 0) continue;

    const normalX = (start.y - end.y) / length * halfWidth;
    const normalY = (end.x - start.x) / length * halfWidth;
    polygons.push([
      { x: start.x + normalX, y: start.y + normalY },
      { x: end.x + normalX, y: end.y + normalY },
      { x: end.x - normalX, y: end.y - normalY },
      { x: start.x - normalX, y: start.y - normalY },
    ]);
  }
  return polygons;
}

function getPointBounds(points) {
  const left = Math.min(...points.map(({ x }) => x));
  const top = Math.min(...points.map(({ y }) => y));
  const right = Math.max(...points.map(({ x }) => x));
  const bottom = Math.max(...points.map(({ y }) => y));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

function getObjectCollisionShapes(object) {
  const polygon = getObjectPolygon(object);
  const polyline = getObjectPolyline(object);
  const collisionPolygons = polygon
    ? [polygon]
    : polyline
      ? getPolylineCollisionPolygons(polyline)
      : null;
  if (collisionPolygons) {
    if (!collisionPolygons.length) {
      throw new Error(
        `Tiled collision shape "${object.name || object.id}" has no usable geometry.`,
      );
    }
    return collisionPolygons.map((points) => ({
      ...object,
      ...getPointBounds(points),
      points,
      properties: normalizeProperties(object.properties),
    }));
  }
  if (object.width > 0 && object.height > 0) {
    return [{
      ...object,
      x: object.x,
      y: object.y,
      width: object.width,
      height: object.height,
      properties: normalizeProperties(object.properties),
    }];
  }
  return [];
}

function isThornbloomStalkerObject(object) {
  return (
    normalizeName(object.type) === "thornbloomstalker" ||
    normalizeName(object.name) === "thornbloomstalker"
  );
}

function isRosethornMatriarchObject(object) {
  return (
    normalizeName(object.type) === "rosethornmatriarch" ||
    normalizeName(object.name) === "rosethornmatriarch"
  );
}

function isThornbloomStalkerFieldObject(object) {
  return (
    normalizeName(object.type) === "thornbloomstalkerfield" ||
    normalizeName(object.name) === "thornbloomstalkerfield" ||
    normalizeName(object.type) === "rosethornmatriarchfield" ||
    normalizeName(object.name) === "rosethornmatriarchfield"
  );
}

function isThornbloomStalkerAttackFieldObject(object) {
  return ["attackfield", "thornbloomstalkerattackfield", "rosethornmatriarchattackfield"].includes(
    normalizeName(object.type),
  ) || ["attackfield", "thornbloomstalkerattackfield", "rosethornmatriarchattackfield"].includes(
    normalizeName(object.name),
  );
}

function isCollisionObject(object) {
  return (
    ((object.width > 0 && object.height > 0) ||
      (object.ellipse && object.width > 0 && object.height > 0) ||
      (Array.isArray(object.polygon) && object.polygon.length >= 3) ||
      (Array.isArray(object.polyline) && object.polyline.length >= 2)) &&
    !["enemy", "scorpspawn"].includes(normalizeName(object.type)) &&
    !isThornbloomStalkerObject(object) &&
    !isRosethornMatriarchObject(object) &&
    !isThornbloomStalkerFieldObject(object) &&
    !isThornbloomStalkerAttackFieldObject(object) &&
    !isClimbableObject(object)
  );
}

function isCollisionLayer(layer) {
  return (
    layer.type === "objectgroup" &&
    ["collision", "platforms"].includes(normalizeName(layer.name))
  );
}

function isLayerCollisionObject(layer, object) {
  return (
    isCollisionObject(object) &&
    (normalizeName(layer.name) !== "platforms" || !object.gid)
  );
}

function validateMovingObject(object) {
  if (
    isThornbloomStalkerObject(object) ||
    isRosethornMatriarchObject(object)
  ) return;
  if (!Object.prototype.hasOwnProperty.call(object.properties, "moving")) return;
  if (
    !Number.isInteger(object.properties.moving) ||
    ![0, 1].includes(object.properties.moving)
  ) {
    throw new Error(
      `Tiled moving object "${object.name || object.id}" needs moving set to integer 1 or 0.`,
    );
  }
  if (
    Object.prototype.hasOwnProperty.call(object.properties, "move_in_touch") &&
    (!Number.isInteger(object.properties.move_in_touch) ||
      ![0, 1].includes(object.properties.move_in_touch))
  ) {
    throw new Error(
      `Tiled moving object "${object.name || object.id}" needs move_in_touch set to integer 1 or 0.`,
    );
  }
  if (object.properties.moving !== 1) return;
  const hasIntegerCoordinates = MOVING_COORDINATE_PROPERTIES.every((name) =>
    Number.isInteger(object.properties[name]),
  );
  if (!hasIntegerCoordinates) {
    throw new Error(
      `Tiled moving object "${object.name || object.id}" needs integer first_x, last_x, first_y, and last_y properties.`,
    );
  }
  if (!Number.isInteger(object.properties.collision) || object.properties.collision <= 0) {
    throw new Error(
      `Tiled moving object "${object.name || object.id}" needs an integer collision property with its collision object ID.`,
    );
  }
  if (
    Object.prototype.hasOwnProperty.call(object.properties, "speed") &&
    (!Number.isFinite(object.properties.speed) || object.properties.speed <= 0)
  ) {
    throw new Error(
      `Tiled moving object "${object.name || object.id}" needs a positive finite speed property.`,
    );
  }
}

function getLayerObjects(layers, layerName, predicate = () => true) {
  return layers
    .filter(
      (layer) =>
        layer.type === "objectgroup" &&
        normalizeName(layer.name) === normalizeName(layerName),
    )
    .flatMap((layer) => layer.objects || [])
    .filter((object) => object.visible !== false && predicate(object))
    .map((object) => ({
      ...object,
      properties: normalizeProperties(object.properties),
    }));
}

function requireRectangle(object, description) {
  if (
    !Number.isFinite(object.x) ||
    !Number.isFinite(object.y) ||
    !Number.isFinite(object.width) ||
    object.width <= 0 ||
    !Number.isFinite(object.height) ||
    object.height <= 0
  ) {
    throw new Error(`${description} "${object.name || object.id}" needs a positive rectangle.`);
  }
}

function readWorldBounds(layers, mapProperties) {
  const [object] = getLayerObjects(
    layers,
    "WorldBounds",
    (candidate) => candidate.name === "world_bounds" || candidate.type === "WorldBounds",
  );
  const bounds = object
    ? { x: object.x, y: object.y, width: object.width, height: object.height }
    : mapProperties.worldBounds;
  if (!bounds) return null;
  if (
    !Number.isFinite(bounds.x) ||
    !Number.isFinite(bounds.y) ||
    !Number.isFinite(bounds.width) ||
    bounds.width <= 0 ||
    !Number.isFinite(bounds.height) ||
    bounds.height <= 0
  ) {
    throw new Error('Tiled WorldBounds needs finite x/y and positive width/height.');
  }
  return bounds;
}

function findTileset(gid, tilesets) {
  for (let index = tilesets.length - 1; index >= 0; index -= 1) {
    const tileset = tilesets[index];
    if (gid >= tileset.firstgid) {
      const tileId = gid - tileset.firstgid;
      if (tileId >= tileset.tilecount) break;
      return { tileset, tileId };
    }
  }
  throw new Error(`Map references tile GID ${gid}, but no tileset contains it.`);
}

function resolveTile(rawGid, tilesets, x, y, width, height, rotation = 0) {
  const unsignedGid = rawGid >>> 0;
  const gid = unsignedGid & GID_MASK;
  if (!gid) return null;

  const { tileset, tileId } = findTileset(gid, tilesets);
  return {
    gid,
    tileId,
    tileset,
    x,
    y,
    width: width || tileset.tilewidth,
    height: height || tileset.tileheight,
    rotation,
    flipHorizontal: (unsignedGid & FLIP_HORIZONTAL) !== 0,
    flipVertical: (unsignedGid & FLIP_VERTICAL) !== 0,
    flipDiagonal: (unsignedGid & FLIP_DIAGONAL) !== 0,
  };
}

function getTileObjectPosition(anchorX, anchorY, width, height, tileset) {
  const alignment = normalizeName(tileset.objectAlignment);
  if (!alignment || alignment === "unspecified") {
    return {
      x: anchorX + tileset.tileoffsetX,
      y: anchorY - height + tileset.tileoffsetY,
    };
  }

  const validAlignments = [
    "topleft",
    "top",
    "topright",
    "left",
    "center",
    "right",
    "bottomleft",
    "bottom",
    "bottomright",
  ];
  if (!validAlignments.includes(alignment)) {
    throw new Error(`Unsupported Tiled tile object alignment: ${tileset.objectAlignment}`);
  }

  const anchorOffsetX = alignment.includes("left")
    ? 0
    : alignment.includes("right")
      ? width
      : width / 2;
  const anchorOffsetY = alignment.startsWith("top")
    ? 0
    : alignment.startsWith("bottom")
      ? height
      : height / 2;
  return {
    x: anchorX - anchorOffsetX + tileset.tileoffsetX,
    y: anchorY - anchorOffsetY + tileset.tileoffsetY,
  };
}

function getTileLayerTiles(layer, map, tilesets) {
  const chunks = layer.chunks && layer.chunks.length
    ? layer.chunks
    : [{
        x: layer.startx ?? 0,
        y: layer.starty ?? 0,
        width: layer.width || 0,
        height: layer.height || 0,
        data: layer.data || [],
      }];
  const tiles = [];

  for (const chunk of chunks) {
    if (!chunk.width) continue;
    for (let index = 0; index < chunk.data.length; index += 1) {
      const rawGid = chunk.data[index];
      if (!rawGid) continue;

      const column = index % chunk.width;
      const row = Math.floor(index / chunk.width);
      const gridX = (layer.x || 0) + chunk.x + column;
      const gridY = (layer.y || 0) + chunk.y + row;
      const { tileset } = findTileset((rawGid >>> 0) & GID_MASK, tilesets);
      const tile = resolveTile(
        rawGid,
        tilesets,
        gridX * map.tilewidth + (layer.offsetx || 0),
        gridY * map.tileheight +
          (layer.offsety || 0) +
          map.tileheight -
          tileset.tileheight,
      );
      tile.x += tile.tileset.tileoffsetX;
      tile.y += tile.tileset.tileoffsetY;
      tiles.push(tile);
    }
  }

  return tiles;
}

async function fetchText(url, description, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Could not load ${description} (${response.status}): ${url}`);
  }
  return response.text();
}

async function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load map image: ${url}`));
    image.src = url;
  });
}

async function loadTileset(reference, mapUrl) {
  if (!reference.source) {
    if (!reference.image) {
      throw new Error(
        `Embedded Tiled tileset "${reference.name || "unnamed"}" is missing its image.`,
      );
    }

    return {
      firstgid: reference.firstgid,
      name: reference.name || "tileset",
      tilewidth: reference.tilewidth,
      tileheight: reference.tileheight,
      tilecount: reference.tilecount || 1,
      columns: reference.columns || 1,
      spacing: reference.spacing || 0,
      margin: reference.margin || 0,
      tileoffsetX: reference.tileoffset?.x || 0,
      tileoffsetY: reference.tileoffset?.y || 0,
      objectAlignment: reference.objectalignment || "unspecified",
      imageUrl: new URL(reference.image, mapUrl).href,
    };
  }

  const url = new URL(reference.source, mapUrl);
  const xml = await fetchText(url, "Tiled tileset");
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.getElementsByTagName("parsererror").length) {
    throw new Error(`Invalid TSX XML: ${url}`);
  }

  const root = document.querySelector("tileset");
  const image = root && root.querySelector("image");
  if (!root || !image || !image.getAttribute("source")) {
    throw new Error(`Tileset is missing its image element: ${url}`);
  }

  const tileoffset = root.querySelector("tileoffset");
  return {
    firstgid: reference.firstgid,
    name: root.getAttribute("name") || "tileset",
    tilewidth: numberAttribute(root, "tilewidth"),
    tileheight: numberAttribute(root, "tileheight"),
    tilecount: numberAttribute(root, "tilecount", 1),
    columns: numberAttribute(root, "columns", 1),
    spacing: numberAttribute(root, "spacing"),
    margin: numberAttribute(root, "margin"),
    tileoffsetX: tileoffset ? numberAttribute(tileoffset, "x") : 0,
    tileoffsetY: tileoffset ? numberAttribute(tileoffset, "y") : 0,
    objectAlignment: root.getAttribute("objectalignment") || "unspecified",
    imageUrl: new URL(image.getAttribute("source"), url).href,
  };
}

export class TiledMapLoader {
  async load(
    mapPath,
    {
      playerSpawnId,
      requirePlayerSpawn = false,
      expectedRoomId,
      worldId: sceneWorldId,
    } = {},
  ) {
    const mapUrl = new URL(mapPath, window.location.href);
    const source = await fetchText(mapUrl, "Tiled map", { cache: "no-store" });
    let data;
    try {
      data = JSON.parse(source);
    } catch (error) {
      throw new Error(`Invalid Tiled map JSON at ${mapUrl}: ${error.message}`);
    }

    if (data.type !== "map" || data.orientation !== "orthogonal") {
      throw new Error("Only orthogonal Tiled maps are supported.");
    }

    const tilesets = await Promise.all(
      data.tilesets.map((reference) => loadTileset(reference, mapUrl)),
    );
    tilesets.sort((left, right) => left.firstgid - right.firstgid);

    const layers = data.layers.map((layer) => {
      if (layer.type === "tilelayer") {
        return { ...layer, tiles: getTileLayerTiles(layer, data, tilesets) };
      }

      if (layer.type === "objectgroup") {
        const tileObjects = [];
        const objects = [];
        for (const object of layer.objects || []) {
          const x = object.x + (layer.x || 0) * data.tilewidth + (layer.offsetx || 0);
          const y = object.y + (layer.y || 0) * data.tileheight + (layer.offsety || 0);
          const normalizedObject = {
            ...object,
            x,
            y,
            properties: normalizeProperties(object.properties),
          };

          if (!object.gid) {
            objects.push(normalizedObject);
            continue;
          }

          const gid = (object.gid >>> 0) & GID_MASK;
          const { tileset } = findTileset(gid, tilesets);
          const width = object.width || tileset.tilewidth;
          const height = object.height || tileset.tileheight;
          const position = getTileObjectPosition(x, y, width, height, tileset);
          normalizedObject.x = position.x;
          normalizedObject.y = position.y;
          normalizedObject.width = width;
          normalizedObject.height = height;
          const tile = resolveTile(
            object.gid,
            tilesets,
            position.x,
            position.y,
            width,
            height,
            object.rotation || 0,
          );
          tile.objectOrigin = { x, y };
          tile.objectId = object.id;
          tile.properties = normalizedObject.properties;
          tileObjects.push(tile);
          objects.push(normalizedObject);
        }
        return { ...layer, objects, tileObjects };
      }

      return { ...layer };
    });

    for (const layer of layers) {
      for (const object of layer.objects || []) {
        validateMovingObject(object);
      }
    }
    const movingObjects = layers
      .flatMap((layer) => layer.objects || [])
      .filter(
        (object) =>
          object.properties.moving === 1 &&
          !isThornbloomStalkerObject(object) &&
          !isRosethornMatriarchObject(object),
      );

    const imageUrls = new Set(tilesets.map((tileset) => tileset.imageUrl));
    for (const layer of layers) {
      if (layer.type === "imagelayer" && layer.image) {
        layer.imageUrl = new URL(layer.image, mapUrl).href;
        imageUrls.add(layer.imageUrl);
      }
    }

    const images = new Map();
    await Promise.all(
      [...imageUrls].map(async (url) => {
        images.set(url, await loadImage(url));
      }),
    );

    const collisionRects = [];
    const collisionShapesById = new Map();
    const fieldShapeIds = new Set();
    const attackFieldShapeIds = new Set();
    const linkedStalkerAreaIds = new Set();
    const hasCollisionObjects = layers.some(
      (layer) =>
        isCollisionLayer(layer) &&
        (layer.objects || []).some((object) => isLayerCollisionObject(layer, object)),
    );
    const bounds = {
      left: Infinity,
      top: Infinity,
      right: -Infinity,
      bottom: -Infinity,
    };

    for (const layer of layers) {
      if (layer.visible === false) continue;

      if (layer.type === "imagelayer" && layer.imageUrl) {
        const image = images.get(layer.imageUrl);
        const x = (layer.x || 0) * data.tilewidth + (layer.offsetx || 0);
        const y = (layer.y || 0) * data.tileheight + (layer.offsety || 0);
        includeBounds(bounds, x, y, image.width, image.height);
      }

      const layerTiles = layer.type === "tilelayer" ? layer.tiles : layer.tileObjects || [];
      for (const tile of layerTiles) {
        includeBounds(bounds, tile.x, tile.y, tile.width, tile.height);
        if (
          !hasCollisionObjects &&
          layer.type === "tilelayer" &&
          ["Ground", "Platforms"].includes(layer.name)
        ) {
          collisionRects.push({
            x: tile.x,
            y: tile.y,
            width: tile.width,
            height: tile.height,
          });
        }
      }

      if (isCollisionLayer(layer)) {
        for (const object of layer.objects || []) {
          if (
            isThornbloomStalkerObject(object) ||
            isRosethornMatriarchObject(object) ||
            isThornbloomStalkerFieldObject(object) ||
            isThornbloomStalkerAttackFieldObject(object)
          ) {
            const shapes = getObjectCollisionShapes(object);
            if (!shapes.length) {
              throw new Error(
                `Tiled Thornbloom Stalker shape "${object.name || object.id}" needs a collision shape.`,
              );
            }
            collisionShapesById.set(object.id, shapes);
            if (isThornbloomStalkerFieldObject(object)) {
              fieldShapeIds.add(object.id);
            }
            if (isThornbloomStalkerAttackFieldObject(object)) {
              attackFieldShapeIds.add(object.id);
            }
            for (const shape of shapes) {
              includeBounds(bounds, shape.x, shape.y, shape.width, shape.height);
            }
            continue;
          }
          if (!isLayerCollisionObject(layer, object)) continue;
          const shapes = getObjectCollisionShapes(object);
          collisionShapesById.set(object.id, shapes);
          collisionRects.push(...shapes);
          for (const shape of shapes) {
            includeBounds(bounds, shape.x, shape.y, shape.width, shape.height);
          }
        }
      }
    }

    for (const layer of layers) {
      if (layer.type !== "objectgroup") continue;
      for (const object of layer.objects || []) {
        if (
          (isThornbloomStalkerFieldObject(object) ||
            isThornbloomStalkerAttackFieldObject(object)) &&
          !collisionShapesById.has(object.id)
        ) {
          const shapes = getObjectCollisionShapes(object);
          if (!shapes.length) {
            throw new Error(
              `Tiled Thornbloom Stalker field "${object.name || object.id}" needs collision geometry.`,
            );
          }
          collisionShapesById.set(object.id, shapes);
          if (isThornbloomStalkerFieldObject(object)) {
            fieldShapeIds.add(object.id);
          }
          if (isThornbloomStalkerAttackFieldObject(object)) {
            attackFieldShapeIds.add(object.id);
          }
          for (const shape of shapes) {
            includeBounds(bounds, shape.x, shape.y, shape.width, shape.height);
          }
          continue;
        }
        if (
          (isThornbloomStalkerObject(object) ||
            isRosethornMatriarchObject(object)) &&
          !collisionShapesById.has(object.id)
        ) {
          const shapes = getObjectCollisionShapes(object);
          if (shapes.length) {
            collisionShapesById.set(object.id, shapes);
          }
        }
      }
    }

    const linkedCollisionIds = new Set();
    for (const object of movingObjects) {
      const collisionId = object.properties.collision;
      if (!collisionRects.some((shape) => shape.id === collisionId)) {
        throw new Error(
          `Tiled moving object "${object.name || object.id}" references missing collision object ${collisionId}.`,
        );
      }
      if (linkedCollisionIds.has(collisionId)) {
        throw new Error(
          `Tiled collision object ${collisionId} is linked to more than one moving object.`,
        );
      }
      linkedCollisionIds.add(collisionId);
    }

    const spawnLayer = layers.find(
      (layer) =>
        layer.type === "objectgroup" &&
        normalizeName(layer.name) === "playerspawn",
    );
    const playerSpawns = (spawnLayer?.objects || [])
      .filter(
        (object) =>
          normalizeName(object.name) === "playerspawn" ||
          normalizeName(object.type) === "playerspawn",
      )
      .map((object) => {
        const properties = normalizeProperties(object.properties);
        const spawnId =
          properties.ps === undefined || properties.ps === null || properties.ps === ""
            ? undefined
            : Number(properties.ps);
        if (spawnId !== undefined && (!Number.isInteger(spawnId) || spawnId < 1)) {
          throw new Error(
            `Tiled PlayerSpawn "${object.name || object.id}" needs a positive integer ps property.`,
          );
        }
        return { ...object, properties, spawnId };
      });
    if (!playerSpawns.length) {
      throw new Error('Tiled map is missing the "player_spawn" point in PlayerSpawn.');
    }
    const spawnIds = playerSpawns
      .map(({ spawnId }) => spawnId)
      .filter((spawnId) => spawnId !== undefined);
    if (new Set(spawnIds).size !== spawnIds.length) {
      throw new Error("Tiled PlayerSpawn ps properties must be unique within a room.");
    }

    const rawRoomId = normalizeProperties(spawnLayer.properties).room;
    const roomId =
      rawRoomId === undefined
        ? expectedRoomId ?? null
        : Number(rawRoomId);
    if (roomId !== null && (!Number.isInteger(roomId) || roomId < 1)) {
      throw new Error('Tiled PlayerSpawn room property must be a positive integer.');
    }

    let spawnObject;
    if (playerSpawnId !== undefined && playerSpawnId !== null) {
      const requestedSpawnId = Number(playerSpawnId);
      if (!Number.isInteger(requestedSpawnId) || requestedSpawnId < 1) {
        throw new Error("Requested player spawn ID must be a positive integer.");
      }
      spawnObject = playerSpawns.find(({ spawnId }) => spawnId === requestedSpawnId);
      if (!spawnObject) {
        throw new Error(`Tiled map has no PlayerSpawn with ps=${requestedSpawnId}.`);
      }
    } else {
      if (requirePlayerSpawn && playerSpawns.length > 1) {
        throw new Error("Tiled door needs a dps property when the destination room has multiple spawns.");
      }
      spawnObject = playerSpawns[0];
    }

    const playerSpawn = { x: spawnObject.x, y: spawnObject.y };
    for (const spawn of playerSpawns) includeBounds(bounds, spawn.x, spawn.y, 1, 1);
    const mapProperties = normalizeProperties(data.properties);
    const worldBounds = readWorldBounds(layers, mapProperties);
    if (worldBounds) {
      bounds.left = worldBounds.x;
      bounds.top = worldBounds.y;
      bounds.right = worldBounds.x + worldBounds.width;
      bounds.bottom = worldBounds.y + worldBounds.height;
    }
    const collisionDoors = [
      ...getLayerObjects(
        layers,
        "Collision",
        (object) => isDoorObject(object) && object.width > 0 && object.height > 0,
      ),
      ...getLayerObjects(
        layers,
        "DoorsCollision",
        (object) => isDoorObject(object) && object.width > 0 && object.height > 0,
      ),
    ];
    const interactableDoors = getLayerObjects(
      layers,
      "Interactables",
      (object) => isDoorObject(object) && object.width > 0 && object.height > 0,
    );
    for (const door of interactableDoors) {
      if (
        collisionRects.some(
          (rect) =>
            isDoorObject(rect) &&
            rect.x === door.x &&
            rect.y === door.y &&
            rect.width === door.width &&
            rect.height === door.height,
        )
      ) {
        continue;
      }
      const collisionDoor = { ...door, type: "Door" };
      collisionRects.push(collisionDoor);
      includeBounds(
        bounds,
        collisionDoor.x,
        collisionDoor.y,
        collisionDoor.width,
        collisionDoor.height,
      );
    }
    for (const door of collisionDoors) {
      includeBounds(bounds, door.x, door.y, door.width, door.height);
    }
    const interactables = [
      ...getLayerObjects(
        layers,
        "Interactables",
        (object) => object.width > 0 && object.height > 0,
      ).map((object) =>
        isDoorObject(object) ? { ...object, type: "Door" } : object,
      ),
      ...collisionDoors.map((object) => ({ ...object, type: "Door" })),
    ];
    for (const door of interactables) {
      if (door.type === "Door") validateDoorColor(door);
    }
    const climbables = [
      ...getLayerObjects(
        layers,
        "Climbables",
        isClimbableObject,
      ),
      ...getLayerObjects(
        layers,
        "Collision",
        isClimbableObject,
      ),
    ];
    const checkpoints = getLayerObjects(
      layers,
      "Checkpoints",
      (object) => object.type === "Checkpoint",
    );
    const movingPlatforms = getLayerObjects(
      layers,
      "MovingPlatforms",
      (object) =>
        object.type === "MovingPlatform" && object.properties.moving !== 0,
    );
    const temporaryPlatforms = getLayerObjects(
      layers,
      "TemporaryPlatforms",
      (object) => object.type === "TemporaryPlatform",
    );
    const stalkerSpawnObjects = [
      ...getLayerObjects(
        layers,
        "EnemySpawns",
        (object) =>
          isThornbloomStalkerObject(object) ||
          isRosethornMatriarchObject(object),
      ),
      ...getLayerObjects(
        layers,
        "Enemy",
        (object) =>
          isThornbloomStalkerObject(object) ||
          isRosethornMatriarchObject(object),
      ),
    ];
    const referencedStalkerShapeIds = new Set(
      stalkerSpawnObjects.flatMap((spawn) =>
        [spawn.id, spawn.properties.fieldID, spawn.properties.attackFieldID]
          .map(Number)
          .filter(Number.isInteger),
      ),
    );
    const enemySpawns = [
      ...getLayerObjects(
        layers,
        "EnemySpawns",
        (object) =>
          ["enemyspawn", "bossspawn", "scorpspawn"].includes(
            normalizeName(object.type),
          ),
      ),
      ...getLayerObjects(
        layers,
        "Collision",
        (object) => {
          const type = normalizeName(object.type);
          return (
            type === "scorpspawn" ||
            (type === "enemy" && !Array.isArray(object.polyline))
          );
        },
      ).map((object) => {
        const hasRectangle = object.width > 0 && object.height > 0;
        const isScorpion = normalizeName(object.type) === "scorpspawn";
        const width = hasRectangle ? object.width : isScorpion ? 88 : 80;
        const height = hasRectangle ? object.height : isScorpion ? 56 : 120;
        const properties = normalizeProperties(object.properties);
        return {
          ...object,
          x: hasRectangle ? object.x : object.x - width / 2,
          y: hasRectangle ? object.y : object.y - height,
          width,
          height,
          properties: {
            ...properties,
            enemyType: properties.enemyType || (isScorpion ? "Scorpion" : "Mummy"),
          },
        };
      }),
      ...stalkerSpawnObjects,
      ...getLayerObjects(
        layers,
        "Collision",
        (object) =>
          (isThornbloomStalkerObject(object) ||
            isRosethornMatriarchObject(object)) &&
          Object.keys(normalizeProperties(object.properties)).length > 0 &&
          !referencedStalkerShapeIds.has(object.id),
      ),
    ];
    const regions = getLayerObjects(
      layers,
      "RegionBackdrops",
      (object) => object.type === "Region",
    );
    const decorations = getLayerObjects(
      layers,
      "Decorations",
      (object) => object.type === "Decoration",
    );

    for (const [description, objects] of [
      ["Climbable", climbables],
      ["Checkpoint", checkpoints],
      ["MovingPlatform", movingPlatforms],
      ["TemporaryPlatform", temporaryPlatforms],
      ["Enemy spawn", enemySpawns],
      ["Region", regions],
      ["Decoration", decorations],
    ]) {
      for (const object of objects) requireRectangle(object, description);
    }

    for (const platform of movingPlatforms) {
      if (platform.properties.moving === 1) continue;
      const { endX, endY, speed } = platform.properties;
      if (
        !Number.isFinite(Number(endX)) ||
        !Number.isFinite(Number(endY)) ||
        !Number.isFinite(Number(speed)) ||
        Number(speed) <= 0
      ) {
        throw new Error(
          `Tiled MovingPlatform "${platform.name || platform.id}" needs finite endX/endY and positive speed properties.`,
        );
      }
      platform.properties.endX = Number(endX);
      platform.properties.endY = Number(endY);
      platform.properties.speed = Number(speed);
    }

    for (const platform of temporaryPlatforms) {
      const { collapseDelay, resetDelay } = platform.properties;
      if (
        !Number.isFinite(Number(collapseDelay)) ||
        Number(collapseDelay) < 0 ||
        !Number.isFinite(Number(resetDelay)) ||
        Number(resetDelay) < 0
      ) {
        throw new Error(
          `Tiled TemporaryPlatform "${platform.name || platform.id}" needs non-negative collapseDelay and resetDelay properties.`,
        );
      }
      platform.properties.collapseDelay = Number(collapseDelay);
      platform.properties.resetDelay = Number(resetDelay);
    }

    for (const checkpoint of checkpoints) {
      const { spawnX, spawnY } = checkpoint.properties;
      if (!Number.isFinite(Number(spawnX)) || !Number.isFinite(Number(spawnY))) {
        throw new Error(
          `Tiled Checkpoint "${checkpoint.name || checkpoint.id}" needs finite spawnX and spawnY properties.`,
        );
      }
      checkpoint.properties.spawnX = Number(spawnX);
      checkpoint.properties.spawnY = Number(spawnY);
    }

    for (const spawn of enemySpawns) {
      const enemyType =
        spawn.properties.enemyType ||
        (normalizeName(spawn.type) === "scorpspawn"
          ? "Scorpion"
          : normalizeName(spawn.type) === "enemyspawn"
            ? "Mummy"
            : isThornbloomStalkerObject(spawn)
              ? "ThornbloomStalker"
              : isRosethornMatriarchObject(spawn)
                ? "RosethornMatriarch"
              : null);
      if (typeof enemyType !== "string" || !enemyType) {
        throw new Error(`Tiled enemy spawn "${spawn.name || spawn.id}" needs an enemyType.`);
      }
      const damage = Number(spawn.properties.damage ?? 1);
      if (!Number.isInteger(damage) || damage <= 0) {
        throw new Error(
          `Tiled enemy spawn "${spawn.name || spawn.id}" needs a positive integer damage value.`,
        );
      }
      spawn.properties.enemyType = enemyType;
      spawn.properties.damage = damage;

      if (
        enemyType === "ThornbloomStalker" ||
        enemyType === "RosethornMatriarch"
      ) {
        const { moving, a, b, fieldID, attackFieldID, health } = spawn.properties;
        if (!Number.isInteger(moving) || ![0, 1].includes(moving)) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" needs moving set to integer 1 or 0.`,
          );
        }
        if (!Number.isInteger(a) || !Number.isInteger(b) || (moving === 1 && a === b)) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" needs integer a/b patrol points that differ when moving is 1.`,
          );
        }
        if (!Number.isInteger(health) || health <= 0) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" needs a positive integer health value.`,
          );
        }
        if (!Number.isInteger(fieldID) || fieldID <= 0) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" needs a positive integer fieldID.`,
          );
        }
        if (!Number.isInteger(attackFieldID) || attackFieldID <= 0) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" needs a positive integer attackFieldID.`,
          );
        }
        if (fieldID === attackFieldID) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" must use separate fieldID and attackFieldID shapes.`,
          );
        }
        const collisionShapes = collisionShapesById.get(spawn.id);
        if (!collisionShapes?.length) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" main object needs collision geometry.`,
          );
        }
        const fieldShapes = collisionShapesById.get(fieldID);
        if (!fieldShapeIds.has(fieldID) || !fieldShapes?.length) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" fieldID ${fieldID} must reference a ThornbloomStalkerField shape.`,
          );
        }
        const attackFieldShapes = collisionShapesById.get(attackFieldID);
        if (!attackFieldShapeIds.has(attackFieldID) || !attackFieldShapes?.length) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" attackFieldID ${attackFieldID} must reference an AttackField shape.`,
          );
        }
        if (
          [fieldID, attackFieldID].some(
            (id) =>
              linkedCollisionIds.has(id) || linkedStalkerAreaIds.has(id),
          )
        ) {
          throw new Error(
            `Tiled Thornbloom Stalker "${spawn.name || spawn.id}" has a field ID already linked to another object.`,
          );
        }
        spawn.properties.fieldID = fieldID;
        spawn.properties.attackFieldID = attackFieldID;
        spawn.collisionShapes = collisionShapes;
        spawn.fieldShapes = fieldShapes;
        spawn.attackFieldShapes = attackFieldShapes;
        linkedStalkerAreaIds.add(fieldID);
        linkedStalkerAreaIds.add(attackFieldID);
        includeBounds(bounds, spawn.x, spawn.y, spawn.width, spawn.height);
      }

      if (enemyType === "Mummy" || enemyType === "Scorpion") {
        const platform = collisionRects.find(
          (rect) =>
            normalizeName(rect.type) === "platform" &&
            Math.abs(spawn.y + spawn.height - rect.y) <= 4 &&
            spawn.x >= rect.x &&
            spawn.x + spawn.width <= rect.x + rect.width,
        );
        if (platform) {
          spawn.properties.patrolLeft ??= platform.x;
          spawn.properties.patrolRight ??= platform.x + platform.width;
        }
      }
    }
    const hazards = layers
      .filter(
        (layer) =>
          layer.type === "objectgroup" && layer.visible !== false,
      )
      .flatMap((layer) =>
        layer.objects
          .filter(
            (object) =>
              object.type === "DamageHazard" &&
              object.visible !== false &&
              ((object.width > 0 && object.height > 0) ||
                object.ellipse ||
                (Array.isArray(object.polygon) && object.polygon.length >= 3) ||
                (Array.isArray(object.polyline) && object.polyline.length >= 2)),
          )
          .map((object) => {
            const properties = normalizeProperties(object.properties);
            const {
              damage = 1,
              damageCooldown = 1000,
              animationKey = "spikes",
            } = properties;
            if (
              !Number.isFinite(Number(damage)) ||
              Number(damage) <= 0 ||
              !Number.isFinite(Number(damageCooldown)) ||
              Number(damageCooldown) < 0 ||
              typeof animationKey !== "string" ||
              !animationKey
            ) {
              throw new Error(
                `Tiled DamageHazard "${object.name || object.id}" needs a positive damage value, a non-negative damageCooldown, and an animationKey.`,
              );
            }
            const points = getObjectPolygon(object);
            const polyline = getObjectPolyline(object);
            const polygons = points
              ? null
              : polyline
                ? getPolylineCollisionPolygons(polyline)
                : null;
            if (polygons && !polygons.length) {
              throw new Error(
                `Tiled DamageHazard "${object.name || object.id}" has no usable geometry.`,
              );
            }
            const geometry = points || (polygons && polygons.flat());
            const hazardBounds = geometry
              ? getPointBounds(geometry)
              : {
                  x: object.x,
                  y: object.y,
                  width: object.width,
                  height: object.height,
                };
            const hazard = {
              ...object,
              ...hazardBounds,
              properties,
              damage: Number(damage),
              damageCooldown: Number(damageCooldown),
              animationKey,
            };
            if (points) hazard.points = points;
            if (polygons) hazard.polygons = polygons;
            includeBounds(bounds, hazard.x, hazard.y, hazard.width, hazard.height);
            return hazard;
          }),
      );
    const enemyShapeHazards = getLayerObjects(
      layers,
      "Collision",
      (object) =>
        normalizeName(object.type) === "enemy" &&
        Array.isArray(object.polyline) &&
        object.polyline.length >= 3,
    ).map((object) => {
      const points = object.polyline.map((point) => ({
        x: object.x + point.x,
        y: object.y + point.y,
      }));
      const left = Math.min(...points.map(({ x }) => x));
      const top = Math.min(...points.map(({ y }) => y));
      const right = Math.max(...points.map(({ x }) => x));
      const bottom = Math.max(...points.map(({ y }) => y));
      const damage = Number(object.properties.damage ?? 1);
      const damageCooldown = Number(object.properties.damageCooldown ?? 1000);
      if (
        right <= left ||
        bottom <= top ||
        !Number.isFinite(damage) ||
        damage <= 0 ||
        !Number.isFinite(damageCooldown) ||
        damageCooldown < 0
      ) {
        throw new Error(
          `Tiled enemy damage shape "${object.name || object.id}" needs a valid polygon, positive damage, and a non-negative damageCooldown.`,
        );
      }
      const hazard = {
        ...object,
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
        points,
        damage,
        damageCooldown,
      };
      includeBounds(bounds, hazard.x, hazard.y, hazard.width, hazard.height);
      return hazard;
    });
    hazards.push(...enemyShapeHazards);
    const questTargets = layers
      .filter(
        (layer) =>
          layer.type === "objectgroup" &&
          layer.name === "QuestTargets" &&
          layer.visible !== false,
      )
      .flatMap((layer) =>
        layer.objects
          .filter(
            (object) =>
              object.type === "QuestTarget" &&
              object.visible !== false &&
              object.width > 0 &&
              object.height > 0,
          )
          .map((object) => {
            const {
              targetId,
              spriteUrl,
              frameWidth,
              frameHeight,
              frameCount,
              frameRate,
              revealSpriteUrl,
              revealFrameWidth,
              revealFrameHeight,
              revealFrameCount,
              revealFrameColumns,
              revealFrameRate,
              collectSpriteUrl,
              collectFrameWidth,
              collectFrameHeight,
              collectFrameCount,
              collectFrameColumns,
              collectFrameRate,
            } = object.properties;
            if (
              typeof targetId !== "string" ||
              !targetId ||
              typeof spriteUrl !== "string" ||
              !spriteUrl ||
              !Number.isInteger(Number(frameWidth)) ||
              Number(frameWidth) <= 0 ||
              !Number.isInteger(Number(frameHeight)) ||
              Number(frameHeight) <= 0 ||
              !Number.isInteger(Number(frameCount)) ||
              Number(frameCount) <= 0 ||
              !Number.isFinite(Number(frameRate)) ||
              Number(frameRate) < 0
            ) {
              throw new Error(
                `Tiled QuestTarget "${object.name || object.id}" needs a targetId, spriteUrl, positive frame dimensions and count, and a non-negative frameRate.`,
              );
            }
            const target = {
              ...object,
              targetId,
              spriteUrl: new URL(spriteUrl, mapUrl).href,
              frameWidth: Number(frameWidth),
              frameHeight: Number(frameHeight),
              frameCount: Number(frameCount),
              frameRate: Number(frameRate) * ANIMATION_SPEED_MULTIPLIER,
            };
            if (revealSpriteUrl !== undefined) {
              const revealDimensions = [
                revealFrameWidth,
                revealFrameHeight,
                revealFrameCount,
                revealFrameColumns,
              ].map(Number);
              if (
                typeof revealSpriteUrl !== "string" ||
                !revealSpriteUrl ||
                revealDimensions.some((value) => !Number.isInteger(value) || value <= 0) ||
                !Number.isFinite(Number(revealFrameRate)) ||
                Number(revealFrameRate) <= 0
              ) {
                throw new Error(
                  `Tiled QuestTarget "${object.name || object.id}" has invalid reveal animation dimensions or frame rate.`,
                );
              }
              target.revealSpriteUrl = new URL(revealSpriteUrl, mapUrl).href;
              target.revealFrameWidth = revealDimensions[0];
              target.revealFrameHeight = revealDimensions[1];
              target.revealFrameCount = revealDimensions[2];
              target.revealFrameColumns = revealDimensions[3];
              target.revealFrameRate =
                Number(revealFrameRate) * ANIMATION_SPEED_MULTIPLIER;
            }
            if (collectSpriteUrl !== undefined) {
              const collectDimensions = [
                collectFrameWidth,
                collectFrameHeight,
                collectFrameCount,
                collectFrameColumns,
              ].map(Number);
              if (
                typeof collectSpriteUrl !== "string" ||
                !collectSpriteUrl ||
                collectDimensions.some((value) => !Number.isInteger(value) || value <= 0) ||
                !Number.isFinite(Number(collectFrameRate)) ||
                Number(collectFrameRate) <= 0
              ) {
                throw new Error(
                  `Tiled QuestTarget "${object.name || object.id}" has invalid collection animation dimensions or frame rate.`,
                );
              }
              target.collectSpriteUrl = new URL(collectSpriteUrl, mapUrl).href;
              target.collectFrameWidth = collectDimensions[0];
              target.collectFrameHeight = collectDimensions[1];
              target.collectFrameCount = collectDimensions[2];
              target.collectFrameColumns = collectDimensions[3];
              target.collectFrameRate =
                Number(collectFrameRate) * ANIMATION_SPEED_MULTIPLIER;
            }
            return target;
          }),
      );
    const questTargetIds = questTargets.map(({ targetId }) => targetId);
    if (new Set(questTargetIds).size !== questTargetIds.length) {
      throw new Error("Tiled QuestTargets must have unique targetId properties.");
    }

    return {
      data,
      worldId: sceneWorldId ?? mapProperties.worldId,
      layers,
      tilesets,
      images,
      collisionRects,
      movingObjects,
      playerSpawn,
      playerSpawns,
      playerSpawnId: spawnObject.spawnId,
      roomId,
      worldBounds,
      interactables,
      hazards,
      questTargets,
      climbables,
      checkpoints,
      movingPlatforms,
      temporaryPlatforms,
      enemySpawns,
      regions,
      decorations,
      bounds,
    };
  }
}
