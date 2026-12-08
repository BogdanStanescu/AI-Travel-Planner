import { Link } from "react-router-dom";
import type { Hotel } from "..";
import { usePhotoURL } from "@/hooks/usePhotoURL";
import { PlaceImage } from "./PlaceImage";
import { googleMapsSearchURL } from "@/lib/googleMaps";

export const HotelCardItem = ({ hotel }: { hotel: Hotel }) => {
  const { photoURL } = usePhotoURL({
    placeName: hotel.hotelName,
    coordinates: hotel.geoCoordinates,
  });

  return (
    <Link
      to={googleMapsSearchURL(`${hotel.hotelName}, ${hotel.hotelAddress}`)}
      target="_blank"
    >
      <div className="hover:scale-105 transition-all duration-300 cursor-pointer">
        <PlaceImage
          photoURL={photoURL}
          coordinates={hotel.geoCoordinates}
          alt={hotel.hotelName}
          className="h-[180px] w-full rounded-xl"
        />
        <div className="flex flex-col gap-2 my-2">
          <h2 className="font-medium">{hotel.hotelName}</h2>
          <h2 className="text-xs text-gray-500">📍 {hotel.hotelAddress}</h2>
          <h2 className="text-sm text-gray-500">💶 {hotel.price}</h2>
          <h2 className="text-sm text-gray-500">⭐{hotel.rating}</h2>
        </div>
      </div>
    </Link>
  );
};
