import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { distanceInKilometers, getPlacePhoto } from "@/service/placePhoto";

const fetchMock = vi.fn<typeof fetch>();

const belemTower = { latitude: 38.6916, longitude: -9.216 };

const page = (
  index: number,
  title: string,
  options: { image?: string; latitude?: number; longitude?: number } = {},
) => ({
  index,
  title,
  ...(options.image && { thumbnail: { source: options.image } }),
  ...(options.latitude !== undefined && {
    coordinates: [{ lat: options.latitude, lon: options.longitude }],
  }),
});

const respondWith = (...pages: ReturnType<typeof page>[]) =>
  fetchMock.mockResolvedValue(
    Response.json({
      query: {
        pages: Object.fromEntries(pages.map((item) => [item.title, item])),
      },
    }),
  );

describe("distanceInKilometers", () => {
  it("measures the distance between Lisbon and Porto", () => {
    expect(
      distanceInKilometers(
        { latitude: 38.7223, longitude: -9.1393 },
        { latitude: 41.1579, longitude: -8.6291 },
      ),
    ).toBeCloseTo(274, 0);
  });
});

describe("getPlacePhoto", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("searches English Wikipedia for the top three articles with images and coordinates", async () => {
    respondWith();

    await getPlacePhoto("Torre de Belem");

    const [url] = fetchMock.mock.calls[0];
    const parameters = new URL(`${url}`).searchParams;

    expect(`${url}`).toMatch(/^https:\/\/en\.wikipedia\.org\/w\/api\.php\?/);
    expect(Object.fromEntries(parameters)).toEqual({
      action: "query",
      format: "json",
      origin: "*",
      generator: "search",
      gsrsearch: "Torre de Belem",
      gsrlimit: "3",
      prop: "pageimages|coordinates",
      piprop: "thumbnail",
      pithumbsize: "1000",
    });
  });

  it("returns the image of the best ranked article that has one", async () => {
    respondWith(
      page(2, "Belem District", { image: "https://images.test/district.jpg" }),
      page(1, "Belem Tower Museum"),
      page(3, "Belem Tower", { image: "https://images.test/tower.jpg" }),
    );

    await expect(getPlacePhoto("Torre de Belem")).resolves.toBe(
      "https://images.test/district.jpg",
    );
  });

  it("only accepts an article within 2 km of the coordinates", async () => {
    respondWith(
      page(1, "Alvear Palace Hotel", {
        image: "https://images.test/buenos-aires.jpg",
        latitude: -34.5875,
        longitude: -58.3889,
      }),
      page(2, "Belem Tower", {
        image: "https://images.test/tower.jpg",
        latitude: 38.6916,
        longitude: -9.2159,
      }),
    );

    await expect(getPlacePhoto("Torre de Belem", belemTower)).resolves.toBe(
      "https://images.test/tower.jpg",
    );
  });

  it("returns null when no article near the coordinates has an image", async () => {
    respondWith(
      page(1, "Palace of Queluz", {
        image: "https://images.test/queluz.jpg",
        latitude: 38.7505,
        longitude: -9.2583,
      }),
      page(2, "Alfama", { image: "https://images.test/alfama.jpg" }),
    );

    await expect(
      getPlacePhoto("Alfama Guesthouse", belemTower),
    ).resolves.toBeNull();
  });

  it("returns null when the search finds nothing or fails", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ batchcomplete: "" }));
    await expect(getPlacePhoto("Nowhere")).resolves.toBeNull();

    fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
    await expect(getPlacePhoto("Lisbon")).resolves.toBeNull();
  });
});
