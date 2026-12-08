import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mapEmbedURL } from "@/lib/mapEmbedURL";
import { PlaceImage } from "@/view-trip/components/PlaceImage";

const hotel = { latitude: 38.7146, longitude: -9.1415 };

describe("PlaceImage", () => {
  it("shows the photo once one is found", () => {
    render(
      <PlaceImage
        photoURL="https://upload.wikimedia.test/hotel.jpg"
        coordinates={hotel}
        alt="Hotel Avenida Palace"
        className="h-[180px]"
      />
    );

    expect(screen.getByAltText("Hotel Avenida Palace")).toHaveAttribute(
      "src",
      "https://upload.wikimedia.test/hotel.jpg"
    );
  });

  it("shows the placeholder while the lookup runs", () => {
    render(
      <PlaceImage
        photoURL={undefined}
        coordinates={hotel}
        alt="Hotel Avenida Palace"
        className="h-[180px]"
      />
    );

    expect(screen.getByAltText("Hotel Avenida Palace")).toHaveAttribute(
      "src",
      "/placeholder.jpg"
    );
  });

  it("shows a map pinned on the coordinates when no photo was found", () => {
    render(
      <PlaceImage
        photoURL={null}
        coordinates={hotel}
        alt="Hotel Avenida Palace"
        className="h-[180px]"
      />
    );

    expect(screen.getByTitle("Map of Hotel Avenida Palace")).toHaveAttribute(
      "src",
      mapEmbedURL(hotel)
    );
  });

  it("falls back to the placeholder when there is no photo and no coordinates", () => {
    render(<PlaceImage photoURL={null} alt="Somewhere" className="h-[180px]" />);

    expect(screen.getByAltText("Somewhere")).toHaveAttribute(
      "src",
      "/placeholder.jpg"
    );
  });
});

describe("mapEmbedURL", () => {
  it("frames about 400 metres around the pin on the OpenStreetMap embed", () => {
    const url = new URL(mapEmbedURL(hotel));

    expect(url.origin + url.pathname).toBe(
      "https://www.openstreetmap.org/export/embed.html"
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      bbox: "-9.1455,38.7106,-9.1375,38.7186",
      layer: "mapnik",
      marker: "38.7146,-9.1415",
    });
  });
});
