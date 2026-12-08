import type { Trip } from "..";
import { PlaceCardItem } from "./PlaceCardItem";

export const PlacesToVisit = ({ trip }: { trip?: Trip }) => (
  <section className="mt-10">
    <h2 className="font-bold text-xl">Places to Visit</h2>

    {trip?.tripData.itinerary.map((itineraryDay) => (
      <div key={itineraryDay.day} className="mt-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white"
          >
            {itineraryDay.day}
          </span>
          <h3 className="text-lg font-semibold">
            Day {itineraryDay.day}
            {itineraryDay.dayTitle && (
              <span className="font-normal text-gray-500">
                {` · ${itineraryDay.dayTitle}`}
              </span>
            )}
          </h3>
        </div>

        <ol className="ml-[17px] mt-3 space-y-4 border-l-2 border-dashed border-gray-200 pl-6">
          {itineraryDay.places.map((place) => (
            <li key={place.placeName} className="relative">
              <span
                aria-hidden
                className="absolute -left-[31px] top-7 h-3 w-3 rounded-full bg-orange-500 ring-4 ring-orange-100"
              />
              <PlaceCardItem
                place={place}
                destination={trip.userSelection.location}
              />
            </li>
          ))}
        </ol>
      </div>
    ))}
  </section>
);
