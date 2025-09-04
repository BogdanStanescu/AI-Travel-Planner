import { createBrowserRouter } from "react-router-dom";
import { App } from "./App";
import { CreateTrip } from "./create-trip";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/create-trip",
    element: <CreateTrip />,
    
  },
]);
