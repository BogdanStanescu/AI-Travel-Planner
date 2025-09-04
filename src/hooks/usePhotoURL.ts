import { getPlaceDetails, PHOTO_REF_URL } from "@/service/GlobalAPI";
import { useEffect, useState } from "react";

export const usePhotoURL = ({ placeName }: { placeName?: string }) => {
  const [photoURL, setPhotoURL] = useState<string | null>(null);

  useEffect(() => {
    const getPlacePhoto = async () => {
      if (!placeName) {
        return;
      }

      const data = {
        textQuery: placeName,
        languageCode: "en",
      };

      const response = await getPlaceDetails(data);

      const photoURL = PHOTO_REF_URL.replace(
        "{NAME}",
        response.places[0].photos[3].name
      );

      setPhotoURL(photoURL);
    };

    getPlacePhoto();
  }, [placeName]);

  return { photoURL };
};
