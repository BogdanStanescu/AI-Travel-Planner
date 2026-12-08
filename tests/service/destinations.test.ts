import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { searchDestinations } from "@/service/destinations";

const fetchMock = vi.fn<typeof fetch>();

const lisbon = {
  id: 2267057,
  name: "Lisbon",
  latitude: 38.71667,
  longitude: -9.13333,
  admin1: "Lisbon District",
  country: "Portugal",
};

describe("searchDestinations", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("skips the request for fewer than two letters", async () => {
    await expect(searchDestinations(" L ")).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("asks Open-Meteo for five English results", async () => {
    fetchMock.mockResolvedValue(Response.json({ results: [lisbon] }));

    await searchDestinations(" Lisb ");

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      "https://geocoding-api.open-meteo.com/v1/search?name=Lisb&count=5&language=en&format=json",
    );
  });

  it("labels each place with its name and country", async () => {
    fetchMock.mockResolvedValue(Response.json({ results: [lisbon] }));

    await expect(searchDestinations("Lisb")).resolves.toEqual([
      { label: "Lisbon, Portugal", value: "2267057" },
    ]);
  });

  it("adds the region when two places share a name and country", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        results: [
          {
            ...lisbon,
            id: 1,
            name: "Paris",
            admin1: "Texas",
            country: "United States",
          },
          {
            ...lisbon,
            id: 2,
            name: "Paris",
            admin1: "Tennessee",
            country: "United States",
          },
          {
            ...lisbon,
            id: 3,
            name: "Paris",
            admin1: "Île-de-France",
            country: "France",
          },
        ],
      }),
    );

    await expect(searchDestinations("Paris")).resolves.toEqual([
      { label: "Paris, Texas, United States", value: "1" },
      { label: "Paris, Tennessee, United States", value: "2" },
      { label: "Paris, France", value: "3" },
    ]);
  });

  it("drops places that would show the same label twice", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        results: [
          { ...lisbon, id: 1, admin1: "Ohio", country: "United States" },
          { ...lisbon, id: 2, admin1: "Ohio", country: "United States" },
        ],
      }),
    );

    await expect(searchDestinations("Lisbon")).resolves.toEqual([
      { label: "Lisbon, Ohio, United States", value: "1" },
    ]);
  });

  it("returns no places when nothing matches or the request fails", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));
    await expect(searchDestinations("Zzzz")).resolves.toEqual([]);

    fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }));
    await expect(searchDestinations("Lisbon")).resolves.toEqual([]);
  });
});
