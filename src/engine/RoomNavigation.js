function positiveInteger(value, description) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${description} must be a positive integer.`);
  }
  return parsed;
}

export function getLegacyDoor(door) {
  const properties = door?.properties;
  if (
    !properties?.targetScene &&
    (properties?.interactionKey ||
      properties?.lockedByTargetId ||
      properties?.collisionId ||
      properties?.message)
  ) {
    return door;
  }
  return null;
}

export function getRoomDoorDestination(currentScene, properties, scenes) {
  const rawRoomId = properties.distination_room ?? properties.destination_room;
  if (rawRoomId === undefined || rawRoomId === null || rawRoomId === "") return null;

  const roomId = positiveInteger(rawRoomId, "Tiled door distination_room");
  if (!scenes[currentScene]?.rooms?.[roomId]) return null;

  const playerSpawnId =
    properties.dps === undefined || properties.dps === null || properties.dps === ""
      ? undefined
      : positiveInteger(properties.dps, "Tiled door dps");

  return {
    sceneName: currentScene,
    roomId,
    playerSpawnId,
    requirePlayerSpawn: true,
  };
}

export function resolveSceneMap(scene, destination = {}) {
  if (scene.rooms) {
    const roomId = positiveInteger(destination.roomId ?? scene.initialRoom, "Tiled room");
    const mapUrl = scene.rooms[roomId];
    if (!mapUrl) throw new Error(`Unknown room ${roomId} for scene ${scene.label}.`);
    return { mapUrl, roomId };
  }

  if (!scene.mapUrl) throw new Error(`Scene ${scene.label} does not have a map.`);
  return { mapUrl: scene.mapUrl, roomId: null };
}

