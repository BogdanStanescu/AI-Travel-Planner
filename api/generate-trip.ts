import { GoogleGenAI, Type } from "@google/genai";
import { isInteger, isString, toNumber } from "lodash-es";

// Runs on Vercel as a serverless function, so the Gemini key stays on the server
// and never reaches the browser bundle.

export type TripRequest = {
  location: string;
  days: number;
  budget: string;
  travel: string;
};

// Keep in sync with maximumTripDays in src/constants/options.ts.
export const MAXIMUM_DAYS = 10;
export const HOTEL_COUNT = 4;
const MAXIMUM_LOCATION_LENGTH = 120;
const MAXIMUM_OPTION_LENGTH = 40;

// Parsed from JSON, so any field may be missing or have the wrong type.
type TripRequestBody = {
  [Field in keyof TripRequest]?: string | number | null;
};

const isShortText = (
  value: string | number | null | undefined,
  maximumLength: number,
): value is string =>
  isString(value) && !!value.trim() && value.length <= maximumLength;

export const parseTripRequest = (body: TripRequestBody) => {
  const days = toNumber(body.days);

  if (
    !isShortText(body.location, MAXIMUM_LOCATION_LENGTH) ||
    !isShortText(body.budget, MAXIMUM_OPTION_LENGTH) ||
    !isShortText(body.travel, MAXIMUM_OPTION_LENGTH) ||
    !isInteger(days) ||
    days < 1 ||
    days > MAXIMUM_DAYS
  ) {
    return null;
  }

  return {
    location: body.location,
    days,
    budget: body.budget,
    travel: body.travel,
  };
};

export async function generateTravelPlan(
  { location, days, travel, budget }: TripRequest,
  apiKey: string,
) {
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Generate Travel Plan for Location: ${location}, for ${days} Days for ${travel} with a ${budget} budget, give me a list of ${HOTEL_COUNT} hotel options with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for ${days} days with each day plan with best time to visit in JSON format. Write each Place Details as two or three short paragraphs separated by a blank line: what the place is, what to see or do there, and a practical tip for visiting.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: prompt,
    config: {
      temperature: 1,
      topP: 0.95,
      topK: 64,
      maxOutputTokens: 16384,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hotels: {
            type: Type.ARRAY,
            minItems: `${HOTEL_COUNT}`,
            maxItems: `${HOTEL_COUNT}`,
            items: {
              type: Type.OBJECT,
              properties: {
                hotelName: { type: Type.STRING },
                hotelAddress: { type: Type.STRING },
                price: { type: Type.STRING },
                hotelImageUrl: { type: Type.STRING },
                geoCoordinates: {
                  type: Type.OBJECT,
                  properties: {
                    latitude: { type: Type.NUMBER },
                    longitude: { type: Type.NUMBER },
                  },
                },
                rating: { type: Type.NUMBER },
                description: { type: Type.STRING },
              },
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
              type: Type.OBJECT,
              properties: {
                day: { type: Type.NUMBER },
                dayTitle: { type: Type.STRING },
                places: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      placeName: { type: Type.STRING },
                      placeDetails: {
                        type: Type.STRING,
                        description:
                          "Two or three short paragraphs separated by a blank line",
                      },
                      placeImageUrl: { type: Type.STRING },
                      geoCoordinates: {
                        type: Type.OBJECT,
                        properties: {
                          latitude: { type: Type.NUMBER },
                          longitude: { type: Type.NUMBER },
                        },
                      },
                      ticketPricing: { type: Type.STRING },
                      rating: { type: Type.NUMBER },
                      travelTime: { type: Type.STRING },
                      bestTimeToVisit: { type: Type.STRING },
                    },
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
              propertyOrdering: ["day", "dayTitle", "places"],
            },
          },
        },
        propertyOrdering: ["hotels", "itinerary"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

const readTripRequest = async (request: Request) => {
  try {
    const body: TripRequestBody | null = JSON.parse(await request.text());

    return parseTripRequest(body ?? {});
  } catch {
    return null;
  }
};

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "The trip planner is not configured" },
      { status: 500 },
    );
  }

  const tripRequest = await readTripRequest(request);

  if (!tripRequest) {
    return Response.json(
      {
        error: `Send a destination, between 1 and ${MAXIMUM_DAYS} days, a budget and who is travelling`,
      },
      { status: 400 },
    );
  }

  try {
    return Response.json(await generateTravelPlan(tripRequest, apiKey));
  } catch (error) {
    console.error("Error generating travel plan:", error);

    return Response.json(
      { error: "The trip could not be generated, try again in a minute" },
      { status: 502 },
    );
  }
}
