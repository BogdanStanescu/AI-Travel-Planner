import axios from "axios";

const BASE_URL = "https://places.googleapis.com/v1/places:searchText";

const config = {
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": import.meta.env.VITE_GOOGLE_PLACE_API_KEY,
    "X-Goog-FieldMask": "places.photos,places.displayName,places.id",
  },
};

export const PHOTO_REF_URL = `https://places.googleapis.com/v1/{NAME}/media?maxHeightPx=1000&maxWidthPx=1000&key=${
  import.meta.env.VITE_GOOGLE_PLACE_API_KEY
}`;

interface SearchTextRequest {
  textQuery: string;
  languageCode?: string;
}

interface PlacePhoto {
  name: string;
  widthPx: number;
  heightPx: number;
  authorAttributions: Array<{
    displayName: string;
    uri: string;
    photoUri: string;
  }>;
}

interface Place {
  id: string;
  displayName: {
    text: string;
    languageCode: string;
  };
  photos: PlacePhoto[];
}

interface PlacesSearchResponse {
  places: Place[];
}

export const getPlaceDetails = async (
  data: SearchTextRequest
): Promise<PlacesSearchResponse> => {
  const response = await axios.post<PlacesSearchResponse>(
    BASE_URL,
    data,
    config
  );

  return response.data;
};
