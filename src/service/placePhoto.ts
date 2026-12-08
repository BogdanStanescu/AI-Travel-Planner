import { sortBy, values } from "lodash-es";

// Wikipedia's API: free, keyless and served with CORS headers (origin=*).
const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php";
const MAXIMUM_DISTANCE_IN_KILOMETERS = 2;
const EARTH_RADIUS_IN_KILOMETERS = 6371;

export type GeoCoordinates = {
  latitude: number;
  longitude: number;
};

type WikipediaPage = {
  index: number;
  title: string;
  thumbnail?: { source: string };
  coordinates?: { lat: number; lon: number }[];
};

type WikipediaResponse = {
  query?: { pages: Record<string, WikipediaPage> };
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const distanceInKilometers = (
  from: GeoCoordinates,
  to: GeoCoordinates,
) => {
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 2 * EARTH_RADIUS_IN_KILOMETERS * Math.asin(Math.sqrt(haversine));
};

const isCloseTo = (page: WikipediaPage, near: GeoCoordinates) => {
  const [coordinates] = page.coordinates ?? [];

  return (
    !!coordinates &&
    distanceInKilometers(near, {
      latitude: coordinates.lat,
      longitude: coordinates.lon,
    }) <= MAXIMUM_DISTANCE_IN_KILOMETERS
  );
};

// Returns the lead image of the best matching Wikipedia article. With coordinates,
// only an article located near them counts, so a small hotel never borrows the
// photo of a namesake on another continent.
export const getPlacePhoto = async (
  placeName: string,
  near?: GeoCoordinates,
) => {
  const parameters = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: placeName,
    gsrlimit: "3",
    prop: "pageimages|coordinates",
    piprop: "thumbnail",
    pithumbsize: "1000",
  });
  const response = await fetch(`${WIKIPEDIA_API_URL}?${parameters}`);

  if (!response.ok) {
    return null;
  }

  const data: WikipediaResponse = await response.json();
  const pages = sortBy(values(data.query?.pages), "index");
  const match = pages.find(
    (page) => !!page.thumbnail && (!near || isCloseTo(page, near)),
  );

  return match?.thumbnail?.source ?? null;
};
