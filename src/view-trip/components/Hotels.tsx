import type { Trip } from "..";
import { HotelCardItem } from "./HotelCardItem";

export const Hotels = ({ trip }: { trip?: Trip }) => {
  return (
    <div>
      <h2 className="font-bold text-xl my-5">Hotels</h2>

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        {trip?.tripData.hotels.map((hotel, index) => (
          <HotelCardItem key={index} hotel={hotel} />
        ))}
      </div>
    </div>
  );
};
