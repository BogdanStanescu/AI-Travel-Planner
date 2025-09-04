import { Button } from "@/components/ui/button";
import type { Place } from "..";
import { FaMapLocationDot } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { usePhotoURL } from "@/hooks/usePhotoURL";

export const PlaceCardItem = ({ place }: { place: Place }) => {
  const { photoURL } = usePhotoURL({ placeName: place.placeName });

  return (
    <div className="flex border rounded-xl gap-5 mt-2 p-3">
      <img
        src={photoURL || "/placeholder.jpg"}
        alt={place.placeName}
        className="w-[130px] h-[130px] rounded-xl"
      />
      <div>
        <h2 className="font-bold text-lg">{place.placeName}</h2>
        <p className="text-sm text-gray-500">{place.placeDetails}</p>
        <p className="mt-2">🚗 {place.travelTime}</p>
        <Link
          to={`https://www.google.com/maps/search/?api=1&query=${place.placeName},${place.placeDetails}`}
          target="_blank"
        >
          <Button size="sm" className="cursor-pointer mt-2">
            <FaMapLocationDot />
            Navigate
          </Button>
        </Link>
      </div>
    </div>
  );
};
