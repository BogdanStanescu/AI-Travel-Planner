import type { Data } from "@/create-trip";

export async function generateTravelPlan({
  location,
  days,
  budget,
  travel,
}: Data) {
  const response = await fetch("/api/generate-trip", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location, days, budget, travel }),
  });

  if (!response.ok) {
    throw new Error(`Trip generation failed with status ${response.status}`);
  }

  return response.json();
}
