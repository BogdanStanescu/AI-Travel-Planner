import { FaLocationDot } from "react-icons/fa6";
import type { GeoCoordinates } from "@/service/placePhoto";
import { cn } from "@/lib/utils";
import { mapTilesAround, TILE_SIZE } from "@/lib/mapTiles";

const PinnedMap = ({
  coordinates,
  alt,
  className,
}: {
  coordinates: GeoCoordinates;
  alt: string;
  className: string;
}) => (
  <div
    role="img"
    aria-label={`Map of ${alt}`}
    className={cn("relative shrink-0 overflow-hidden bg-gray-100", className)}
  >
    {mapTilesAround(coordinates).map(({ url, left, top }) => (
      <img
        key={url}
        src={url}
        alt=""
        loading="lazy"
        className="absolute max-w-none"
        style={{
          width: TILE_SIZE,
          height: TILE_SIZE,
          left: `calc(50% + ${left}px)`,
          top: `calc(50% + ${top}px)`,
        }}
      />
    ))}
    <FaLocationDot
      aria-hidden
      className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-full text-red-600 drop-shadow-md"
    />
    <span className="absolute bottom-0 right-0 rounded-tl bg-white/75 px-1 text-[9px] leading-tight text-gray-600">
      © OpenStreetMap
    </span>
  </div>
);

// A photo when one was found, otherwise a map with a red pin on the place, so a
// small hotel with no photo of its own still gets a picture that is true to it.
export const PlaceImage = ({
  photoURL,
  coordinates,
  alt,
  className,
}: {
  photoURL?: string | null;
  coordinates?: GeoCoordinates;
  alt: string;
  className: string;
}) => {
  if (photoURL === null && coordinates) {
    return (
      <PinnedMap coordinates={coordinates} alt={alt} className={className} />
    );
  }

  return (
    <img
      src={photoURL || "/placeholder.jpg"}
      alt={alt}
      className={cn("object-cover", className)}
    />
  );
};
