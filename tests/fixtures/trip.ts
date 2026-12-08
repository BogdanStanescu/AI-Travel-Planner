import type { Trip } from "@/view-trip";

export const storedTrip: Trip = {
  id: "trip-123",
  userEmail: "",
  userSelection: {
    location: "Lisbon, Portugal",
    days: "2",
    budget: "Moderate",
    travel: "2 People",
    place: {
      label: "Lisbon, Portugal",
      value: {
        place_id: "lisbon-place-id",
        reference: "lisbon-place-id",
        description: "Lisbon, Portugal",
        types: ["locality", "political"],
        terms: [
          { value: "Lisbon", offset: 0 },
          { value: "Portugal", offset: 8 },
        ],
        matched_substrings: [{ offset: 0, length: 6 }],
        structured_formatting: {
          main_text: "Lisbon",
          secondary_text: "Portugal",
          main_text_matched_substrings: [{ offset: 0, length: 6 }],
        },
      },
    },
  },
  tripData: {
    hotels: [
      {
        hotelName: "Hotel Avenida",
        hotelAddress: "Avenida da Liberdade 10",
        description: "Central hotel close to the metro.",
        price: "120 EUR per night",
        rating: 4.4,
        geoCoordinates: { latitude: 38.7169, longitude: -9.1399 },
        hotelImageUrl: "https://example.com/hotel-avenida.jpg",
      },
      {
        hotelName: "Alfama Guesthouse",
        hotelAddress: "Rua de Sao Miguel 5",
        description: "Small guesthouse in the old town.",
        price: "80 EUR per night",
        rating: 4.1,
        geoCoordinates: { latitude: 38.7114, longitude: -9.1301 },
        hotelImageUrl: "https://example.com/alfama-guesthouse.jpg",
      },
    ],
    itinerary: [
      {
        day: 1,
        dayTitle: "Old town",
        places: [
          {
            placeName: "Castelo de Sao Jorge",
            placeDetails: "Hilltop castle with views over the city.",
            travelTime: "15 minutes from the hotel",
            rating: 4.5,
            ticketPricing: "15 EUR",
            bestTimeToVisit: "Morning",
            geoCoordinates: { latitude: 38.7139, longitude: -9.1335 },
            placeImageUrl: "https://example.com/castelo.jpg",
          },
          {
            placeName: "Miradouro de Santa Luzia",
            placeDetails: "Viewpoint over Alfama and the river.",
            travelTime: "5 minutes on foot",
            rating: 4.6,
            ticketPricing: "Free",
            bestTimeToVisit: "Sunset",
            geoCoordinates: { latitude: 38.7118, longitude: -9.1302 },
            placeImageUrl: "https://example.com/santa-luzia.jpg",
          },
        ],
      },
      {
        day: 2,
        dayTitle: "Belem",
        places: [
          {
            placeName: "Torre de Belem",
            placeDetails: "Sixteenth-century tower on the Tagus.",
            travelTime: "25 minutes by tram",
            rating: 4.5,
            ticketPricing: "8 EUR",
            bestTimeToVisit: "Late afternoon",
            geoCoordinates: { latitude: 38.6916, longitude: -9.216 },
            placeImageUrl: "https://example.com/torre-de-belem.jpg",
          },
        ],
      },
    ],
  },
};
