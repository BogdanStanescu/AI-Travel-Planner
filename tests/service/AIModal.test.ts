import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Data } from "@/create-trip";
import { generateTravelPlan } from "@/service/AIModal";

const fetchMock = vi.fn<typeof fetch>();

const selection: Data = {
  location: "Lisbon, Portugal",
  days: 3,
  budget: "Moderate",
  travel: "2 People",
  place: { label: "Lisbon, Portugal", value: "2267057" },
};

const plan = {
  hotels: [{ hotelName: "Hotel Avenida" }],
  itinerary: [{ day: 1, dayTitle: "Old town", places: [] }],
};

describe("generateTravelPlan", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json(plan));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts only the destination, days, budget and travellers to the serverless function", async () => {
    await generateTravelPlan(selection);

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/generate-trip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "Lisbon, Portugal",
        days: 3,
        budget: "Moderate",
        travel: "2 People",
      }),
    });
  });

  it("returns the plan from the response", async () => {
    await expect(generateTravelPlan(selection)).resolves.toEqual(plan);
  });

  it("throws with the status when the function fails", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: "rate limited" }, { status: 502 }),
    );

    await expect(generateTravelPlan(selection)).rejects.toThrow(
      "Trip generation failed with status 502",
    );
  });
});
