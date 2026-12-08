import { render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { budgetOptions, travelOptions } from "@/constants/options";
import { CreateTrip, type Data } from "@/create-trip";

type DestinationSearchProps = {
  onChange: (place: Data["place"]) => void;
};

type Database = { name: string };
type DocumentReference = { path: string };

const { database, doc, generateTravelPlan, lisbon, setDoc, toast } = vi.hoisted(
  () => ({
    database: { name: "test-database" },
    doc: vi.fn(
      (
        _database: Database,
        collection: string,
        documentId: string,
      ): DocumentReference => ({ path: `${collection}/${documentId}` }),
    ),
    generateTravelPlan: vi.fn(),
    lisbon: { label: "Lisbon, Portugal", value: "2267057" },
    setDoc:
      vi.fn<
        (reference: DocumentReference, trip: { id: string }) => Promise<void>
      >(),
    toast: { success: vi.fn(), error: vi.fn() },
  }),
);

vi.mock("@/create-trip/DestinationSearch", () => ({
  DestinationSearch: ({ onChange }: DestinationSearchProps) => (
    <button type="button" onClick={() => onChange(lisbon)}>
      Choose Lisbon
    </button>
  ),
}));
vi.mock("@/service/AIModal", () => ({ generateTravelPlan }));
vi.mock("@/service/firebaseConfig", () => ({ db: database }));
vi.mock("@firebase/firestore", () => ({ doc, setDoc }));
vi.mock("sonner", () => ({ toast }));

const plan = {
  hotels: [{ hotelName: "Hotel Avenida" }],
  itinerary: [{ day: 1, dayTitle: "Old town", places: [] }],
};

const selection = {
  location: "Lisbon, Portugal",
  days: "3",
  budget: "Moderate",
  travel: "2 People",
  place: lisbon,
};

const renderCreateTrip = () => {
  const router = createMemoryRouter(
    [
      { path: "/create-trip", element: <CreateTrip /> },
      { path: "/view-trip/:id", element: <p>Trip page</p> },
    ],
    { initialEntries: ["/create-trip"] },
  );

  render(<RouterProvider router={router} />);

  return { router, user: userEvent.setup() };
};

const generateButton = () =>
  screen.getByRole("button", { name: "Generate Trip" });

const fillInTheForm = async (user: UserEvent) => {
  await user.click(screen.getByRole("button", { name: "Choose Lisbon" }));
  await user.type(screen.getByPlaceholderText("Enter number of days"), "3");
  await user.click(screen.getByRole("heading", { name: "Moderate" }));
  await user.click(screen.getByRole("heading", { name: "Couple" }));
};

describe("CreateTrip", () => {
  beforeEach(() => {
    generateTravelPlan.mockReset();
    generateTravelPlan.mockResolvedValue(plan);
    setDoc.mockReset();
    toast.error.mockReset();
    toast.success.mockReset();
  });

  it("limits the day count to 10", async () => {
    const { user } = renderCreateTrip();

    expect(screen.getByPlaceholderText("Enter number of days")).toHaveAttribute(
      "max",
      "10",
    );

    await user.click(screen.getByRole("button", { name: "Choose Lisbon" }));
    await user.type(screen.getByPlaceholderText("Enter number of days"), "11");
    await user.click(screen.getByRole("heading", { name: "Moderate" }));
    await user.click(screen.getByRole("heading", { name: "Couple" }));
    await user.click(generateButton());

    expect(toast.error).toHaveBeenCalledExactlyOnceWith(
      "Trips can be up to 10 days long",
    );
    expect(generateTravelPlan).not.toHaveBeenCalled();
  });

  it("renders every budget option from the constants", () => {
    renderCreateTrip();

    budgetOptions.forEach((option) => {
      expect(
        screen.getByRole("heading", { name: option.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(option.description)).toBeInTheDocument();
    });
  });

  it("renders every traveller option from the constants with its group size", () => {
    renderCreateTrip();

    travelOptions.forEach((option) => {
      expect(
        screen.getByRole("heading", { name: option.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(option.description)).toBeInTheDocument();
      expect(screen.getByText(option.people)).toBeInTheDocument();
    });
  });

  it("keeps Generate Trip disabled until all four answers are given", async () => {
    const { user } = renderCreateTrip();

    expect(generateButton()).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Choose Lisbon" }));
    expect(generateButton()).toBeDisabled();

    await user.type(screen.getByPlaceholderText("Enter number of days"), "3");
    expect(generateButton()).toBeDisabled();

    await user.click(screen.getByRole("heading", { name: "Moderate" }));
    expect(generateButton()).toBeDisabled();

    await user.click(screen.getByRole("heading", { name: "Couple" }));
    expect(generateButton()).toBeEnabled();
    expect(generateTravelPlan).not.toHaveBeenCalled();
  });

  it("sends the selection to Gemini, with the budget title and the traveller group size", async () => {
    const { user } = renderCreateTrip();

    await fillInTheForm(user);
    await user.click(generateButton());

    expect(generateTravelPlan).toHaveBeenCalledExactlyOnceWith(selection);
  });

  it("shows a disabled loading button while the plan is being generated", async () => {
    generateTravelPlan.mockReturnValue(new Promise(() => {}));
    const { user } = renderCreateTrip();

    await fillInTheForm(user);
    await user.click(generateButton());

    expect(
      screen.getByRole("button", { name: "Planning your trip..." }),
    ).toBeDisabled();
    expect(setDoc).not.toHaveBeenCalled();
  });

  it("stores the trip in the AITrips collection and opens it under the same id", async () => {
    const { router, user } = renderCreateTrip();

    await fillInTheForm(user);
    await user.click(generateButton());

    await waitFor(() => expect(setDoc).toHaveBeenCalledTimes(1));

    const [documentReference, storedTrip] = setDoc.mock.calls[0];

    expect(doc).toHaveBeenCalledExactlyOnceWith(
      database,
      "AITrips",
      storedTrip.id,
    );
    expect(documentReference).toEqual({ path: `AITrips/${storedTrip.id}` });
    expect(storedTrip).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      userSelection: selection,
      tripData: plan,
      userEmail: "",
    });

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/view-trip/${storedTrip.id}`,
      ),
    );
    expect(toast.success).toHaveBeenCalledExactlyOnceWith(
      "Trip generated successfully!",
    );
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("reports the error and stays on the form when Gemini fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    generateTravelPlan.mockRejectedValue(new Error("quota exceeded"));
    const { router, user } = renderCreateTrip();

    await fillInTheForm(user);
    await user.click(generateButton());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledExactlyOnceWith(
        "Error generating trip",
      ),
    );
    expect(setDoc).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe("/create-trip");
    expect(generateButton()).toBeEnabled();
  });

  it("reports the error and stays on the form when the Firestore write fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    setDoc.mockRejectedValue(new Error("permission denied"));
    const { router, user } = renderCreateTrip();

    await fillInTheForm(user);
    await user.click(generateButton());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledExactlyOnceWith(
        "Error generating trip",
      ),
    );
    expect(toast.success).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe("/create-trip");
  });
});
