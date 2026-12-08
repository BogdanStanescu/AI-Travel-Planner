import { round } from "lodash-es";
import type { GeoCoordinates } from "@/service/placePhoto";

// Roughly 400 metres either side of the pin at Lisbon's latitude.
const MAP_SPAN_IN_DEGREES = 0.004;

export const mapEmbedURL = ({ latitude, longitude }: GeoCoordinates) => {
  const parameters = new URLSearchParams({
    bbox: [
      longitude - MAP_SPAN_IN_DEGREES,
      latitude - MAP_SPAN_IN_DEGREES,
      longitude + MAP_SPAN_IN_DEGREES,
      latitude + MAP_SPAN_IN_DEGREES,
    ]
      .map((degrees) => round(degrees, 5))
      .join(","),
    layer: "mapnik",
    marker: `${latitude},${longitude}`,
  });

  return `https://www.openstreetmap.org/export/embed.html?${parameters}`;
};
