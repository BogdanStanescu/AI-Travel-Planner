import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { usePhotoURL } from "@/hooks/usePhotoURL";

const getPlaceDetails = vi.hoisted(() => vi.fn());

vi.mock("@/service/GlobalAPI", () => ({
  PHOTO_REF_URL: "https://photos.test/{NAME}/media",
  getPlaceDetails,
}));

const placeWithPhotos = (placeId: string) => ({
  places: [
    {
      photos: [1, 2, 3, 4, 5].map((position) => ({
        name: `places/${placeId}/photos/${position}`,
      })),
    },
  ],
});

describe("usePhotoURL", () => {
  beforeEach(() => {
    getPlaceDetails.mockReset();
  });

  it("returns no URL and skips the lookup when there is no place name", () => {
    const { result } = renderHook(() => usePhotoURL({}));

    expect(result.current.photoURL).toBeNull();
    expect(getPlaceDetails).not.toHaveBeenCalled();
  });

  it("searches Places for the place name in English", async () => {
    getPlaceDetails.mockResolvedValue(placeWithPhotos("lisbon"));

    renderHook(() => usePhotoURL({ placeName: "Lisbon, Portugal" }));

    await waitFor(() =>
      expect(getPlaceDetails).toHaveBeenCalledExactlyOnceWith({
        textQuery: "Lisbon, Portugal",
        languageCode: "en",
      })
    );
  });

  it("builds the URL from the fourth photo of the first result", async () => {
    getPlaceDetails.mockResolvedValue(placeWithPhotos("lisbon"));

    const { result } = renderHook(() =>
      usePhotoURL({ placeName: "Lisbon, Portugal" })
    );

    await waitFor(() =>
      expect(result.current.photoURL).toBe(
        "https://photos.test/places/lisbon/photos/4/media"
      )
    );
  });

  it("looks the photo up again when the place name changes", async () => {
    getPlaceDetails.mockImplementation(
      async ({ textQuery }: { textQuery: string }) =>
        placeWithPhotos(textQuery.toLowerCase())
    );

    const { result, rerender } = renderHook(
      ({ placeName }) => usePhotoURL({ placeName }),
      { initialProps: { placeName: "Lisbon" } }
    );

    await waitFor(() =>
      expect(result.current.photoURL).toBe(
        "https://photos.test/places/lisbon/photos/4/media"
      )
    );

    rerender({ placeName: "Porto" });

    await waitFor(() =>
      expect(result.current.photoURL).toBe(
        "https://photos.test/places/porto/photos/4/media"
      )
    );
    expect(getPlaceDetails).toHaveBeenCalledTimes(2);
  });
});
