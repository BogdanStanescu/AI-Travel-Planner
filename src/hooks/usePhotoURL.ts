import { getPlacePhoto, type GeoCoordinates } from "@/service/placePhoto";
import { useEffect, useState } from "react";

export const usePhotoURL = ({
  placeName,
  coordinates,
}: {
  placeName?: string;
  coordinates?: GeoCoordinates;
}) => {
  // undefined while the lookup runs, null once it found nothing.
  const [photoURL, setPhotoURL] = useState<string | null>();
  const latitude = coordinates?.latitude;
  const longitude = coordinates?.longitude;

  useEffect(() => {
    if (!placeName) {
      return;
    }

    let isCurrent = true;
    setPhotoURL(undefined);
    const near =
      latitude === undefined || longitude === undefined
        ? undefined
        : { latitude, longitude };

    getPlacePhoto(placeName, near)
      .then((url) => {
        if (isCurrent) {
          setPhotoURL(url);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setPhotoURL(null);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [placeName, latitude, longitude]);

  return { photoURL };
};
