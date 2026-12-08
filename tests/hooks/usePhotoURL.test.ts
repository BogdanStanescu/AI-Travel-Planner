import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { usePhotoURL } from "@/hooks/usePhotoURL";

const getPlacePhoto = vi.hoisted(() => vi.fn());

vi.mock("@/service/placePhoto", () => ({ getPlacePhoto }));

const castle = { latitude: 38.7139, longitude: -9.1335 };

describe("usePhotoURL", () => {
  beforeEach(() => {
    getPlacePhoto.mockReset();
    getPlacePhoto.mockImplementation(
      async (placeName: string) => `https://images.test/${placeName}.jpg`,
    );
  });

  it("returns no URL and skips the lookup when there is no place name", () => {
    const { result } = renderHook(() => usePhotoURL({}));

    expect(result.current.photoURL).toBeUndefined();
    expect(getPlacePhoto).not.toHaveBeenCalled();
  });

  it("looks the photo up by name alone for the destination", async () => {
    const { result } = renderHook(() =>
      usePhotoURL({ placeName: "Lisbon, Portugal" }),
    );

    await waitFor(() =>
      expect(result.current.photoURL).toBe(
        "https://images.test/Lisbon, Portugal.jpg",
      ),
    );
    expect(getPlacePhoto).toHaveBeenCalledExactlyOnceWith(
      "Lisbon, Portugal",
      undefined,
    );
  });

  it("passes the coordinates so only a nearby article's photo is used", async () => {
    renderHook(() =>
      usePhotoURL({ placeName: "Castelo de Sao Jorge", coordinates: castle }),
    );

    await waitFor(() =>
      expect(getPlacePhoto).toHaveBeenCalledExactlyOnceWith(
        "Castelo de Sao Jorge",
        castle,
      ),
    );
  });

  it("is undefined while the lookup runs", () => {
    getPlacePhoto.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => usePhotoURL({ placeName: "Lisbon" }));

    expect(result.current.photoURL).toBeUndefined();
  });

  it("is null when the lookup finds nothing or fails", async () => {
    getPlacePhoto.mockResolvedValueOnce(null);
    const { result } = renderHook(() => usePhotoURL({ placeName: "Nowhere" }));

    await waitFor(() => expect(result.current.photoURL).toBeNull());

    getPlacePhoto.mockRejectedValueOnce(new Error("offline"));
    const { result: failed } = renderHook(() =>
      usePhotoURL({ placeName: "Offline" }),
    );

    await waitFor(() => expect(failed.current.photoURL).toBeNull());
  });

  it("looks the photo up again when the place name changes", async () => {
    const { result, rerender } = renderHook(
      ({ placeName }) => usePhotoURL({ placeName }),
      { initialProps: { placeName: "Lisbon" } },
    );

    await waitFor(() =>
      expect(result.current.photoURL).toBe("https://images.test/Lisbon.jpg"),
    );

    rerender({ placeName: "Porto" });

    await waitFor(() =>
      expect(result.current.photoURL).toBe("https://images.test/Porto.jpg"),
    );
    expect(getPlacePhoto).toHaveBeenCalledTimes(2);
  });
});
