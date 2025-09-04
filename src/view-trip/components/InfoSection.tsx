import { usePhotoURL } from "@/hooks/usePhotoURL";
import type { Trip } from "..";
import { Button } from "@/components/ui/button";
import { IoIosSend } from "react-icons/io";

export const InfoSection = ({ trip }: { trip?: Trip }) => {
  const { photoURL } = usePhotoURL({
    placeName: trip?.userSelection.place.label,
  });

  return (
    <div>
      <img
        src={photoURL || "/placeholder.jpg"}
        alt="Info Section"
        className="h-[400px] w-full object-cover rounded-xl"
        style={{ objectPosition: "50% 30%" }}
      />

      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2 my-5">
          <h2 className="font-bold text-2xl">
            {trip?.userSelection.place.label}
          </h2>

          <div className="flex gap-5">
            <h2 className="bg-gray-200 rounded-full text-gray-500 text-xs md:text-md px-3 py-1">
              📅 {trip?.userSelection.days} Days
            </h2>

            <h2 className="bg-gray-200 rounded-full text-gray-500 text-xs md:text-md px-3 py-1">
              💸 {trip?.userSelection.budget} Budget
            </h2>

            <h2 className="bg-gray-200 rounded-full text-gray-500 text-xs md:text-md px-3 py-1">
              👥 No. of Travelers: {trip?.userSelection.travel}
            </h2>
          </div>
        </div>

        <Button className="flex items-center gap-2">
          <IoIosSend />
          <span>Send Trip Plan</span>
        </Button>
      </div>
    </div>
  );
};
