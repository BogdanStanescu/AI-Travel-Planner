// @vitest-environment node
import { Type } from "@google/genai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  generateTravelPlan,
  parseTripRequest,
  POST,
  type TripRequest,
} from "../../api/generate-trip";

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

const selection: TripRequest = {
  location: "Lisbon, Portugal",
  days: 3,
  budget: "Moderate",
  travel: "2 People",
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

  it("creates the Gemini client with the key it is given", async () => {
    await generateTravelPlan(selection, "test-gemini-key");

    expect(clientOptions.at(-1)).toEqual({ apiKey: "test-gemini-key" });
  });

  it("builds the prompt from the destination, days, travellers and budget", async () => {
    await generateTravelPlan(selection, "test-gemini-key");

    expect(generateContent).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        contents:
          "Generate Travel Plan for Location: Lisbon, Portugal, for 3 Days for 2 People with a Moderate budget, give me a list of 4 hotel options with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for 3 days with each day plan with best time to visit in JSON format. Write each Place Details as two or three short paragraphs separated by a blank line: what the place is, what to see or do there, and a practical tip for visiting.",
      }),
    );
  });

  it("asks for exactly 4 hotels and place details in paragraphs, with room for long trips", async () => {
    await generateTravelPlan(selection, "test-gemini-key");

    const [{ config }] = generateContent.mock.lastCall ?? [];
    const { hotels, itinerary } = config.responseSchema.properties;

    expect(hotels).toMatchObject({ minItems: "4", maxItems: "4" });
    expect(
      itinerary.items.properties.places.items.properties.placeDetails,
    ).toEqual({
      type: Type.STRING,
      description: "Two or three short paragraphs separated by a blank line",
    });
    expect(config.maxOutputTokens).toBe(16384);
  });

  it("asks gemini-3.1-flash-lite for JSON shaped as hotels plus a day-by-day itinerary", async () => {
    await generateTravelPlan(selection, "test-gemini-key");

    expect(generateContent.mock.lastCall).toMatchObject([
      {
        model: "gemini-3.1-flash-lite",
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
    await expect(
      generateTravelPlan(selection, "test-gemini-key"),
    ).resolves.toEqual(plan);
  });

  it("returns an empty object when the response has no text", async () => {
    generateContent.mockResolvedValue({ text: undefined });

    await expect(
      generateTravelPlan(selection, "test-gemini-key"),
    ).resolves.toEqual({});
  });

  it("rethrows when the request fails", async () => {
    const requestError = new Error("quota exceeded");
    generateContent.mockRejectedValue(requestError);

    await expect(generateTravelPlan(selection, "test-gemini-key")).rejects.toBe(
      requestError,
    );
  });

  it("rejects when the model returns text that is not JSON", async () => {
    generateContent.mockResolvedValue({ text: "not json" });

    await expect(
      generateTravelPlan(selection, "test-gemini-key"),
    ).rejects.toBeInstanceOf(SyntaxError);
  });
});

describe("parseTripRequest", () => {
  it("accepts the form selection and turns the day count into a number", () => {
    expect(parseTripRequest({ ...selection, days: "3" })).toEqual(selection);
  });

  it.each([
    ["no destination", { ...selection, location: "" }],
    ["a blank destination", { ...selection, location: "   " }],
    [
      "a destination longer than 120 characters",
      { ...selection, location: "a".repeat(121) },
    ],
    ["zero days", { ...selection, days: 0 }],
    ["more than 10 days", { ...selection, days: 11 }],
    ["a fractional day count", { ...selection, days: 2.5 }],
    ["a day count that is not a number", { ...selection, days: "three" }],
    ["no budget", { ...selection, budget: undefined }],
    [
      "a budget longer than 40 characters",
      { ...selection, budget: "b".repeat(41) },
    ],
    ["no travellers", { ...selection, travel: undefined }],
  ])("rejects %s", (_case, body) => {
    expect(parseTripRequest(body)).toBeNull();
  });
});

describe("POST /api/generate-trip", () => {
  const post = (body: string) =>
    POST(
      new Request("http://localhost/api/generate-trip", {
        method: "POST",
        body,
      }),
    );

  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "server-gemini-key");
    generateContent.mockReset();
    generateContent.mockResolvedValue({ text: JSON.stringify(plan) });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("generates the plan with the server-side key and returns it as JSON", async () => {
    const response = await post(JSON.stringify(selection));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(plan);
    expect(clientOptions.at(-1)).toEqual({ apiKey: "server-gemini-key" });
  });

  it("answers 400 without calling Gemini when the selection is invalid", async () => {
    const response = await post(JSON.stringify({ ...selection, days: 30 }));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error:
        "Send a destination, between 1 and 10 days, a budget and who is travelling",
    });
    expect(generateContent).not.toHaveBeenCalled();
  });

  it.each(["not json", "null"])(
    "answers 400 when the body is %s",
    async (body) => {
      const response = await post(body);

      expect(response.status).toBe(400);
      expect(generateContent).not.toHaveBeenCalled();
    },
  );

  it("answers 500 when the key is missing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");

    const response = await post(JSON.stringify(selection));

    expect(response.status).toBe(500);
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("logs the failure and answers 502 when Gemini fails", async () => {
    const requestError = new Error("quota exceeded");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    generateContent.mockRejectedValue(requestError);

    const response = await post(JSON.stringify(selection));

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: "The trip could not be generated, try again in a minute",
    });
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      "Error generating travel plan:",
      requestError,
    );
  });
});
