import { db } from "@/service/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { InfoSection } from "./components/InfoSection";
import { Hotels } from "./components/Hotels";
import { PlacesToVisit } from "./components/PlacesToVisit";
import { Footer } from "./components/Footer";

type GeoCoordinates = {
  latitude: number;
  longitude: number;
};

export type Place = {
  placeName: string;
  travelTime: string;
  rating: number;
  ticketPricing: string;
  placeDetails: string;
  geoCoordinates: GeoCoordinates;
  bestTimeToVisit: string;
  placeImageUrl: string;
};

type ItineraryDay = {
  day: number;
  dayTitle: string;
  places: Place[];
};

type Hotel = {
  hotelName: string;
  hotelAddress: string;
  description: string;
  price: string;
  rating: number;
  geoCoordinates: GeoCoordinates;
  hotelImageUrl: string;
};

type TripData = {
  itinerary: ItineraryDay[];
  hotels: Hotel[];
};

type MatchedSubstring = {
  offset: number;
  length: number;
};

type StructuredFormatting = {
  main_text: string;
  secondary_text: string;
  main_text_matched_substrings: MatchedSubstring[];
};

type Term = {
  value: string;
  offset: number;
};

type PlaceValue = {
  place_id: string;
  reference: string;
  description: string;
  types: string[];
  terms: Term[];
  matched_substrings: MatchedSubstring[];
  structured_formatting: StructuredFormatting;
};

type PlaceSelection = {
  //used
  label: string;
  value: PlaceValue;
};

type UserSelection = {
  days: string;
  travel: string;
  //used
  place: PlaceSelection;
  budget: string;
  location: string;
};

export type Trip = {
  id: string;
  tripData: TripData;
  //used
  userSelection: UserSelection;
  userEmail: string;
};

export const ViewTrip = () => {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip>();

  useEffect(() => {
    const getTripData = async () => {
      if (!id) return;

      const docRef = doc(db, "AITrips", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setTrip(docSnap.data() as Trip);
        console.log(docSnap.data());
      } else {
        console.error("No such document!");
        toast.error("No trip found!");
      }
    };

    getTripData();
  }, [id]);

  return (
    <div className="p-10 md:px-20 lg:px-44 xl:px-56">
      {/* Information Section */}
      <InfoSection trip={trip} />

      {/* Recommended Hotels*/}
      <Hotels trip={trip} />

      {/* Daily Plan */}
      <PlacesToVisit trip={trip} />

      {/* Footer */}
      <Footer trip={trip} />
    </div>
  );
};
