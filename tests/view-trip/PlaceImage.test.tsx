import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mapTilesAround, tilePosition } from "@/lib/mapTiles";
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
      />,
    );

    expect(screen.getByAltText("Hotel Avenida Palace")).toHaveAttribute(
      "src",
      "https://upload.wikimedia.test/hotel.jpg",
    );
  });

  it("shows the placeholder while the lookup runs", () => {
    render(
      <PlaceImage
        photoURL={undefined}
        coordinates={hotel}
        alt="Hotel Avenida Palace"
        className="h-[180px]"
      />,
    );

    expect(screen.getByAltText("Hotel Avenida Palace")).toHaveAttribute(
      "src",
      "/placeholder.jpg",
    );
  });

  it("shows the OpenStreetMap tiles around the coordinates when no photo was found", () => {
    const { container } = render(
      <PlaceImage
        photoURL={null}
        coordinates={hotel}
        alt="Hotel Avenida Palace"
        className="h-[180px]"
      />,
    );

    expect(
      screen.getByRole("img", { name: "Map of Hotel Avenida Palace" }),
    ).toBeInTheDocument();
    expect(
      [...container.querySelectorAll("img")].map((image) =>
        image.getAttribute("src"),
      ),
    ).toEqual(mapTilesAround(hotel).map(({ url }) => url));
    expect(screen.getByText("© OpenStreetMap")).toBeInTheDocument();
  });

  it("falls back to the placeholder when there is no photo and no coordinates", () => {
    render(
      <PlaceImage photoURL={null} alt="Somewhere" className="h-[180px]" />,
    );

    expect(screen.getByAltText("Somewhere")).toHaveAttribute(
      "src",
      "/placeholder.jpg",
    );
  });
});

describe("tilePosition", () => {
  it("puts Avenida Palace in zoom 16 tile 31103, 25113", () => {
    const { x, y } = tilePosition(hotel);

    expect(Math.floor(x)).toBe(31103);
    expect(Math.floor(y)).toBe(25113);
  });
});

describe("mapTilesAround", () => {
  it("returns the 3 by 3 tiles around the point, offset so the point is at 0, 0", () => {
    const tiles = mapTilesAround(hotel);
    const { x, y } = tilePosition(hotel);
    const centre = tiles[4];

    expect(tiles).toHaveLength(9);
    expect(centre.url).toBe(
      `https://tile.openstreetmap.org/16/${Math.floor(x)}/${Math.floor(y)}.png`,
    );
    expect(centre.left).toBeLessThanOrEqual(0);
    expect(centre.left).toBeGreaterThan(-256);
    expect(tiles[0].left).toBe(centre.left - 256);
    expect(tiles[0].top).toBe(centre.top - 256);
    expect(tiles[8].left).toBe(centre.left + 256);
    expect(tiles[8].top).toBe(centre.top + 256);
  });
});
