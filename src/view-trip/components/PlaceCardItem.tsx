import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Place } from "..";
import {
  FaCarSide,
  FaClock,
  FaMapLocationDot,
  FaStar,
  FaTicket,
} from "react-icons/fa6";
import { Link } from "react-router-dom";
import { usePhotoURL } from "@/hooks/usePhotoURL";
import { cn } from "@/lib/utils";
import { googleMapsSearchURL } from "@/lib/googleMaps";
import { toParagraphs } from "@/lib/toParagraphs";
import { PlaceImage } from "./PlaceImage";

const Detail = ({
  icon,
  className,
  children,
}: {
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700",
      className,
    )}
  >
    {icon}
    {children}
  </span>
);

export const PlaceCardItem = ({
  place,
  destination,
}: {
  place: Place;
  destination?: string;
}) => {
  const { photoURL } = usePhotoURL({
    placeName: place.placeName,
    coordinates: place.geoCoordinates,
  });

  return (
    <div className="flex flex-col gap-4 rounded-xl border p-3 transition-shadow hover:shadow-md sm:flex-row sm:gap-5">
      <PlaceImage
        photoURL={photoURL}
        coordinates={place.geoCoordinates}
        alt={place.placeName}
        className="h-[160px] w-full shrink-0 rounded-xl sm:h-[130px] sm:w-[130px]"
      />
      <div className="flex min-w-0 flex-col">
        <h2 className="font-bold text-lg">{place.placeName}</h2>
        <div className="mt-1 space-y-2 text-sm leading-relaxed text-gray-600">
          {toParagraphs(place.placeDetails).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {place.bestTimeToVisit && (
            <Detail icon={<FaClock />} className="bg-orange-50 text-orange-700">
              Best time: {place.bestTimeToVisit}
            </Detail>
          )}
          {place.travelTime && (
            <Detail icon={<FaCarSide />}>{place.travelTime}</Detail>
          )}
          {place.ticketPricing && (
            <Detail icon={<FaTicket />}>{place.ticketPricing}</Detail>
          )}
          {!!place.rating && (
            <Detail icon={<FaStar className="text-amber-500" />}>
              {place.rating}
            </Detail>
          )}
        </div>

        <Link
          to={googleMapsSearchURL(
            [place.placeName, destination].filter(Boolean).join(", "),
          )}
          target="_blank"
          className="mt-3 w-fit"
        >
          <Button size="sm" className="cursor-pointer">
            <FaMapLocationDot />
            Navigate
          </Button>
        </Link>
      </div>
    </div>
  );
};
