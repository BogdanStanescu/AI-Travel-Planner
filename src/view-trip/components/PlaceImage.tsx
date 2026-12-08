import type { GeoCoordinates } from "@/service/placePhoto";
import { cn } from "@/lib/utils";
import { mapEmbedURL } from "@/lib/mapEmbedURL";

// A photo when one was found, otherwise a map pinned on the place, so a small
// hotel with no photo of its own still gets a picture that is true to it.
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
      <iframe
        title={`Map of ${alt}`}
        src={mapEmbedURL(coordinates)}
        loading="lazy"
        className={cn("pointer-events-none border-0", className)}
      />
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
