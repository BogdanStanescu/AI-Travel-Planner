import { render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ViewTrip } from "@/view-trip";
import { storedTrip } from "../fixtures/trip";

const { database, doc, getDoc, post, toast } = vi.hoisted(() => ({
  database: { name: "test-database" },
  doc: vi.fn(
    (_database: { name: string }, collection: string, documentId: string) => ({
      path: `${collection}/${documentId}`,
    })
  ),
  getDoc: vi.fn(),
  post: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/service/firebaseConfig", () => ({ db: database }));
vi.mock("firebase/firestore", () => ({ doc, getDoc }));
vi.mock("axios", () => ({ default: { post } }));
vi.mock("sonner", () => ({ toast }));

const photoURL = (placeName: string) =>
  `https://places.googleapis.com/v1/places/${placeName}/photos/4/media?maxHeightPx=1000&maxWidthPx=1000&key=test-places-key`;

const mapsURL = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${query}`;

const renderViewTrip = () => {
  const router = createMemoryRouter(
    [{ path: "/view-trip/:id", element: <ViewTrip /> }],
    { initialEntries: ["/view-trip/trip-123"] }
  );

  render(<RouterProvider router={router} />);
};

describe("ViewTrip", () => {
  beforeEach(() => {
    getDoc.mockReset();
    getDoc.mockResolvedValue({ exists: () => true, data: () => storedTrip });
    post.mockReset();
    post.mockImplementation(
      async (_url: string, { textQuery }: { textQuery: string }) => ({
        data: {
          places: [
            {
              photos: [1, 2, 3, 4, 5].map((position) => ({
                name: `places/${textQuery}/photos/${position}`,
              })),
            },
          ],
        },
      })
    );
  });

  it("reads the AITrips document whose id is in the URL", async () => {
    renderViewTrip();

    await screen.findByRole("heading", { name: "Lisbon, Portugal" });

    expect(doc).toHaveBeenCalledExactlyOnceWith(
      database,
      "AITrips",
      "trip-123"
    );
    expect(getDoc).toHaveBeenCalledExactlyOnceWith({
      path: "AITrips/trip-123",
    });
  });

  it("shows the destination with the days, budget and travellers that were chosen", async () => {
    renderViewTrip();

    expect(
      await screen.findByRole("heading", { name: "Lisbon, Portugal" })
    ).toBeInTheDocument();
    expect(screen.getByText(/2 Days/)).toBeInTheDocument();
    expect(screen.getByText(/Moderate Budget/)).toBeInTheDocument();
    expect(screen.getByText(/No\. of Travelers: 2 People/)).toBeInTheDocument();
  });

  it("renders each hotel as a link to a Google Maps search for its name and address", async () => {
    renderViewTrip();

    await screen.findByRole("heading", { name: "Lisbon, Portugal" });

    storedTrip.tripData.hotels.forEach((hotel) => {
      const card = screen.getByRole("link", {
        name: (accessibleName) => accessibleName.includes(hotel.hotelName),
      });

      expect(card).toHaveAttribute(
        "href",
        mapsURL(`${hotel.hotelName},${hotel.hotelAddress}`)
      );
      expect(card).toHaveAttribute("target", "_blank");
      expect(
        within(card).getByText(hotel.hotelAddress, { exact: false })
      ).toBeInTheDocument();
      expect(
        within(card).getByText(hotel.price, { exact: false })
      ).toBeInTheDocument();
      expect(
        within(card).getByText(`${hotel.rating}`, { exact: false })
      ).toBeInTheDocument();
    });
  });

  it("lists the itinerary day by day with each place and its best time to visit", async () => {
    renderViewTrip();

    await screen.findByRole("heading", { name: "Lisbon, Portugal" });

    storedTrip.tripData.itinerary.forEach((itineraryDay) => {
      expect(
        screen.getByRole("heading", { name: `Day ${itineraryDay.day}` })
      ).toBeInTheDocument();

      itineraryDay.places.forEach((place) => {
        expect(
          screen.getByRole("heading", { name: place.placeName })
        ).toBeInTheDocument();
        expect(screen.getByText(place.placeDetails)).toBeInTheDocument();
        expect(
          screen.getByText(place.travelTime, { exact: false })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("heading", {
            name: `Best time to visit: ${place.bestTimeToVisit}`,
          })
        ).toBeInTheDocument();
      });
    });
  });

  it("gives each place a Navigate link to a Google Maps search", async () => {
    renderViewTrip();

    await screen.findByRole("heading", { name: "Lisbon, Portugal" });

    const places = storedTrip.tripData.itinerary.flatMap(
      (itineraryDay) => itineraryDay.places
    );
    const navigateLinks = screen.getAllByRole("link", { name: "Navigate" });

    expect(navigateLinks).toHaveLength(places.length);

    places.forEach((place, index) => {
      expect(navigateLinks[index]).toHaveAttribute(
        "href",
        mapsURL(`${place.placeName},${place.placeDetails}`)
      );
    });
  });

  it("looks up one Places photo for the destination, each hotel and each place", async () => {
    renderViewTrip();

    const { hotels, itinerary } = storedTrip.tripData;
    const placeNames = [
      storedTrip.userSelection.place.label,
      ...hotels.map((hotel) => hotel.hotelName),
      ...itinerary.flatMap((itineraryDay) =>
        itineraryDay.places.map((place) => place.placeName)
      ),
    ];

    await waitFor(() => expect(post).toHaveBeenCalledTimes(placeNames.length));

    placeNames.forEach((placeName) => {
      expect(post).toHaveBeenCalledWith(
        "https://places.googleapis.com/v1/places:searchText",
        { textQuery: placeName, languageCode: "en" },
        expect.anything()
      );
    });
  });

  it("swaps the placeholder images for the Places photos once they are found", async () => {
    renderViewTrip();

    await waitFor(() =>
      expect(screen.getByAltText("Info Section")).toHaveAttribute(
        "src",
        photoURL("Lisbon, Portugal")
      )
    );
    await waitFor(() =>
      expect(screen.getByAltText("Hotel Avenida")).toHaveAttribute(
        "src",
        photoURL("Hotel Avenida")
      )
    );
    await waitFor(() =>
      expect(screen.getByAltText("Torre de Belem")).toHaveAttribute(
        "src",
        photoURL("Torre de Belem")
      )
    );
  });

  it("keeps the placeholder image while a photo lookup is pending", async () => {
    post.mockReturnValue(new Promise(() => {}));
    renderViewTrip();

    await screen.findByRole("heading", { name: "Lisbon, Portugal" });

    screen.getAllByRole("img").forEach((image) => {
      expect(image).toHaveAttribute("src", "/placeholder.jpg");
    });
  });

  it("shows an error toast and no cards when the trip does not exist", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getDoc.mockResolvedValue({ exists: () => false });
    renderViewTrip();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledExactlyOnceWith("No trip found!")
    );
    expect(screen.getByRole("heading", { name: "Hotels" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Places to Visit" })
    ).toBeInTheDocument();
    const mapLinks = screen
      .queryAllByRole("link")
      .filter((link) => link.getAttribute("href")?.includes("google.com/maps"));
    expect(mapLinks).toHaveLength(0);
    expect(post).not.toHaveBeenCalled();
  });
});
