import { Link } from "react-router-dom";
import type { Trip } from "..";

export const Hotels = ({ trip }: { trip?: Trip }) => {
  return (
    <div>
      <h2 className="font-bold text-xl my-5">Hotels</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
        {trip?.tripData.hotels.map((hotel, index) => (
          <Link
            to={`https://www.google.com/maps/search/?api=1&query=${hotel.hotelName},${hotel.hotelAddress}`}
            target="_blank"
          >
            <div
              key={index}
              className="hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <img
                src="/placeholder.jpg"
                alt={hotel.hotelName}
                className="rounded-xl"
              />
              <div className="flex flex-col gap-2 my-2">
                <h2 className="font-medium">{hotel.hotelName}</h2>
                <h2 className="text-xs text-gray-500">
                  📍 {hotel.hotelAddress}
                </h2>
                <h2 className="text-sm text-gray-500">💶 {hotel.price}</h2>
                <h2 className="text-sm text-gray-500">⭐{hotel.rating}</h2>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
