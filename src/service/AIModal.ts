import type { Data } from "@/create-trip";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

export async function generateTravelPlan(data: Data) {
  const { location, days, travel, budget } = data;

  const prompt = `Generate Travel Plan for Location: ${location}, for ${days} Days for ${travel} with a ${budget} budget, give me hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for ${days} days with each day plan with best time to visit in JSON format.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-lite",
      contents: prompt,
      config: {
        temperature: 1,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hotels: {
              type: Type.ARRAY,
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
                        placeDetails: { type: Type.STRING },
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
  } catch (error) {
    console.error("Error generating travel plan:", error);
    throw error;
  }
}
