import type { Trip } from "..";
import { PlaceCardItem } from "./PlaceCardItem";

export const PlacesToVisit = ({ trip }: { trip?: Trip }) => {
  return (
    <div>
      <h2 className="font-bold text-xl mt-5">Places to Visit</h2>

      <div>
        {trip?.tripData.itinerary.map((itinerary, itineraryIndex) => (
          <div key={itineraryIndex} className="mt-5">
            <h2 className="font-medium text-lg">Day {itinerary.day}</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {itinerary.places.map((place, placeIndex) => (
                <div key={placeIndex}>
                  <h2 className="font-medium text-sm">
                    <span className="text-orange-600">Best time to visit:</span>{" "}
                    {place.bestTimeToVisit}
                  </h2>
                  <PlaceCardItem place={place} />
                </div>
              ))}
            </div>
          </div>
          // </div>
        ))}
      </div>
    </div>
  );
};
