import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPlaceDetails, PHOTO_REF_URL } from "@/service/GlobalAPI";

const post = vi.hoisted(() => vi.fn());

vi.mock("axios", () => ({ default: { post } }));

const searchResponse = {
  places: [
    {
      id: "lisbon-place-id",
      displayName: { text: "Lisbon", languageCode: "en" },
      photos: [],
    },
  ],
};

describe("getPlaceDetails", () => {
  beforeEach(() => {
    post.mockReset();
    post.mockResolvedValue({ data: searchResponse });
  });

  it("posts the text query to Places Text Search with the key and a photo field mask", async () => {
    await getPlaceDetails({
      textQuery: "Lisbon, Portugal",
      languageCode: "en",
    });

    expect(post).toHaveBeenCalledExactlyOnceWith(
      "https://places.googleapis.com/v1/places:searchText",
      { textQuery: "Lisbon, Portugal", languageCode: "en" },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": "test-places-key",
          "X-Goog-FieldMask": "places.photos,places.displayName,places.id",
        },
      }
    );
  });

  it("returns the response body", async () => {
    await expect(
      getPlaceDetails({ textQuery: "Lisbon, Portugal" })
    ).resolves.toEqual(searchResponse);
  });
});

describe("PHOTO_REF_URL", () => {
  it("is a Place Photos media URL with a {NAME} slot and the key", () => {
    expect(PHOTO_REF_URL).toBe(
      "https://places.googleapis.com/v1/{NAME}/media?maxHeightPx=1000&maxWidthPx=1000&key=test-places-key"
    );
  });
});
