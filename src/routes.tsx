import { createBrowserRouter } from "react-router-dom";
import { CreateTrip } from "./create-trip";
import { ViewTrip } from "./view-trip";
import { Layout } from "./components/Layout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <CreateTrip />,
      },
      {
        path: "create-trip",
        element: <CreateTrip />,
      },
      {
        path: "view-trip/:id",
        element: <ViewTrip />,
      },
    ],
  },
]);
