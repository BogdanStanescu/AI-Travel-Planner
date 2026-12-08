import { countBy, uniqBy } from "lodash-es";

// Open-Meteo's geocoding API: free, keyless and served with CORS headers.
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

type GeocodingResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
};

type GeocodingResponse = { results?: GeocodingResult[] };

export type Destination = {
  label: string;
  value: string;
};

const shortLabel = ({ name, country }: GeocodingResult) =>
  [name, country].filter(Boolean).join(", ");

const fullLabel = ({ name, admin1, country }: GeocodingResult) =>
  [name, admin1 === name ? undefined : admin1, country]
    .filter(Boolean)
    .join(", ");

export const searchDestinations = async (query: string) => {
  if (query.trim().length < 2) {
    return [];
  }

  const parameters = new URLSearchParams({
    name: query.trim(),
    count: "5",
    language: "en",
    format: "json",
  });
  const response = await fetch(`${GEOCODING_URL}?${parameters}`);

  if (!response.ok) {
    return [];
  }

  const { results = [] }: GeocodingResponse = await response.json();
  const shortLabelCounts = countBy(results, shortLabel);

  const destinations: Destination[] = results.map((result) => ({
    label:
      shortLabelCounts[shortLabel(result)] > 1
        ? fullLabel(result)
        : shortLabel(result),
    value: `${result.id}`,
  }));

  return uniqBy(destinations, "label");
};
