import { flatMap, range } from "lodash-es";
import type { GeoCoordinates } from "@/service/placePhoto";

export const TILE_SIZE = 256;
const ZOOM = 16;

// Web Mercator position of the coordinates, measured in tiles.
export const tilePosition = (
  { latitude, longitude }: GeoCoordinates,
  zoom = ZOOM,
) => {
  const tileCount = 2 ** zoom;
  const latitudeInRadians = (latitude * Math.PI) / 180;

  return {
    x: ((longitude + 180) / 360) * tileCount,
    y:
      ((1 -
        Math.log(
          Math.tan(latitudeInRadians) + 1 / Math.cos(latitudeInRadians),
        ) /
          Math.PI) /
        2) *
      tileCount,
  };
};

// The 3 by 3 OpenStreetMap tiles around the coordinates, each offset in pixels
// from the coordinates, so the caller can centre the point in its frame.
export const mapTilesAround = (coordinates: GeoCoordinates, zoom = ZOOM) => {
  const { x, y } = tilePosition(coordinates, zoom);
  const column = Math.floor(x);
  const row = Math.floor(y);

  return flatMap(range(-1, 2), (rowOffset) =>
    range(-1, 2).map((columnOffset) => ({
      url: `https://tile.openstreetmap.org/${zoom}/${column + columnOffset}/${row + rowOffset}.png`,
      left: Math.round((column + columnOffset - x) * TILE_SIZE),
      top: Math.round((row + rowOffset - y) * TILE_SIZE),
    })),
  );
};
