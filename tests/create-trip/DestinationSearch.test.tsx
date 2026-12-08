import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DestinationSearch } from "@/create-trip/DestinationSearch";

const searchDestinations = vi.hoisted(() => vi.fn());

vi.mock("@/service/destinations", () => ({ searchDestinations }));

describe("DestinationSearch", () => {
  beforeEach(() => {
    searchDestinations.mockReset();
    searchDestinations.mockResolvedValue([
      { label: "Lisbon, Portugal", value: "2267057" },
      { label: "Lisburn, United Kingdom", value: "2643736" },
    ]);
  });

  it("searches once the typing pauses and hands back the chosen place", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<DestinationSearch value={null} onChange={onChange} />);

    await user.type(screen.getByLabelText("Destination"), "Lisb");
    await user.click(await screen.findByText("Lisbon, Portugal"));

    expect(searchDestinations).toHaveBeenCalledExactlyOnceWith("Lisb");
    expect(onChange).toHaveBeenCalledWith(
      { label: "Lisbon, Portugal", value: "2267057" },
      expect.anything(),
    );
  });

  it("shows a message when the search finds nothing", async () => {
    searchDestinations.mockResolvedValue([]);
    const user = userEvent.setup();

    render(<DestinationSearch value={null} onChange={vi.fn()} />);

    await user.type(screen.getByLabelText("Destination"), "Zzzz");

    await waitFor(() =>
      expect(screen.getByText("No places found")).toBeInTheDocument(),
    );
  });
});
