import { Type } from "@google/genai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Data } from "@/create-trip";
import { generateTravelPlan } from "@/service/AIModal";

type ClientOptions = { apiKey?: string };

const { clientOptions, generateContent } = vi.hoisted(() => {
  const clientOptions: ClientOptions[] = [];

  return { clientOptions, generateContent: vi.fn() };
});

vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };

    constructor(options: ClientOptions) {
      clientOptions.push(options);
    }
  },
}));

const selection: Data = {
  location: "Lisbon, Portugal",
  days: 3,
  budget: "Moderate",
  travel: "2 People",
  place: {
    label: "Lisbon, Portugal",
    value: { place_id: "lisbon-place-id", description: "Lisbon, Portugal" },
  },
};

const plan = {
  hotels: [{ hotelName: "Hotel Avenida", price: "120 EUR per night" }],
  itinerary: [{ day: 1, dayTitle: "Old town", places: [] }],
};

describe("generateTravelPlan", () => {
  beforeEach(() => {
    generateContent.mockReset();
    generateContent.mockResolvedValue({ text: JSON.stringify(plan) });
  });

  it("creates the Gemini client with the key from the environment", () => {
    expect(clientOptions).toEqual([{ apiKey: "test-gemini-key" }]);
  });

  it("builds the prompt from the destination, days, travellers and budget", async () => {
    await generateTravelPlan(selection);

    expect(generateContent).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        contents:
          "Generate Travel Plan for Location: Lisbon, Portugal, for 3 Days for 2 People with a Moderate budget, give me hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for 3 days with each day plan with best time to visit in JSON format.",
      })
    );
  });

  it("asks gemini-2.0-flash-lite for JSON shaped as hotels plus a day-by-day itinerary", async () => {
    await generateTravelPlan(selection);

    expect(generateContent.mock.lastCall).toMatchObject([
      {
        model: "gemini-2.0-flash-lite",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            propertyOrdering: ["hotels", "itinerary"],
            properties: {
              hotels: {
                type: Type.ARRAY,
                items: {
                  propertyOrdering: [
                    "hotelName",
                    "hotelAddress",
                    "price",
                    "hotelImageUrl",
                    "geoCoordinates",
                    "rating",
                    "description",
                  ],
                },
              },
              itinerary: {
                type: Type.ARRAY,
                items: {
                  propertyOrdering: ["day", "dayTitle", "places"],
                  properties: {
                    places: {
                      type: Type.ARRAY,
                      items: {
                        propertyOrdering: [
                          "placeName",
                          "placeDetails",
                          "placeImageUrl",
                          "geoCoordinates",
                          "ticketPricing",
                          "rating",
                          "travelTime",
                          "bestTimeToVisit",
                        ],
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ]);
  });

  it("returns the parsed plan", async () => {
    await expect(generateTravelPlan(selection)).resolves.toEqual(plan);
  });

  it("returns an empty object when the response has no text", async () => {
    generateContent.mockResolvedValue({ text: undefined });

    await expect(generateTravelPlan(selection)).resolves.toEqual({});
  });

  it("logs and rethrows when the request fails", async () => {
    const requestError = new Error("quota exceeded");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    generateContent.mockRejectedValue(requestError);

    await expect(generateTravelPlan(selection)).rejects.toBe(requestError);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      "Error generating travel plan:",
      requestError
    );
  });

  it("rejects when the model returns text that is not JSON", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    generateContent.mockResolvedValue({ text: "not json" });

    await expect(generateTravelPlan(selection)).rejects.toBeInstanceOf(
      SyntaxError
    );
  });
});
