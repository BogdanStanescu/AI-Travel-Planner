import { useState } from "react";
import GooglePlacesAutocomplete from "react-google-places-autocomplete";
import { Input } from "../components/ui/input";
import { budgetOptions, travelOptions } from "@/constants/options";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { generateTravelPlan } from "@/service/AIModal";
import { Loader2Icon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { doc, setDoc } from "@firebase/firestore";
import { db } from "@/service/firebaseConfig";
import { v4 as uuidv4 } from "uuid";
import { useNavigate } from "react-router-dom";

type GooglePlaceOption = {
  label: string;
  value: {
    place_id: string;
    description: string;
    structured_formatting?: {
      main_text: string;
      secondary_text: string;
    };
    types?: string[];
    terms?: Array<{
      offset: number;
      value: string;
    }>;
  };
};

export type Data = {
  location: string;
  days: number;
  budget: string;
  travel: string;
  place: GooglePlaceOption | null;
};

export const CreateTrip = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<Data>({
    location: "",
    days: 0,
    budget: "",
    travel: "",
    place: null,
  });
  const [showDialog, setShowDialog] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      getUserProfile(tokenResponse);
    },
    onError: (error) => {
      console.error("Google Auth Error", error);
      toast.error("Error signing in with Google");
    },
  });

  const handleInputChange = (name: string, value: string) => {
    setData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const isUserLoggedIn = () => {
    const user = localStorage.getItem("user");

    if (!user) {
      setShowDialog(true);
      return false;
    }
    return true;
  };

  const isDataValid = () => {
    if (Object.values(data).some((value) => !value)) {
      toast.error("Please fill in the details");
      return false;
    }
    return true;
  };

  const saveTripToFirebase = async (tripData: Data) => {
    const documentId = uuidv4();
    const storedUser = localStorage.getItem("user");
    const user = JSON.parse(storedUser || "{}");

    await setDoc(doc(db, "AITrips", documentId), {
      userSelection: data,
      tripData,
      userEmail: user?.email,
      id: documentId,
    });

    navigate(`/view-trip/${documentId}`);
  };

  const onGenerateTrip = async () => {
    if (!isUserLoggedIn() || !isDataValid()) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await generateTravelPlan(data);
      console.info("response", response);
      await saveTripToFirebase(response);
      toast.success("Trip generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Error generating trip");
    } finally {
      setIsLoading(false);
    }
  };

  const getUserProfile = async (token?: { access_token: string }) => {
    try {
      if (!token) {
        console.error("No token provided");
        return;
      }

      const response = await axios.get(
        `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${token.access_token}`,
        {
          headers: {
            Authorization: `Bearer ${token.access_token}`,
            Accept: "application/json",
          },
        }
      );

      localStorage.setItem("user", JSON.stringify(response.data));
      toast.success("Signed in with Google");
      setShowDialog(false);

      await onGenerateTrip();
    } catch (error) {
      console.error("Error getting user profile", error);
      toast.error("Error getting user profile");
    }
  };

  const isButtonDisabled = Object.values(data).some((value) => !value);
  const shouldShowTooltip = isButtonDisabled || isLoading;

  return (
    <div className="my-10 sm:px-10 md:px-32 lg:px-56 xl:px-10 px-5">
      <h2 className="font-bold text-3xl">Tell us your travel preferences 🚂</h2>
      <p className="mt-3 text-gray-500 text-xl">
        Just provide some basic information, and our trip planner will generate
        a customized itinerary based on your preferences.
      </p>

      <div className="mt-10 flex flex-col gap-10">
        <div>
          <h2 className="text-xl my-3 font-medium">
            What is your destination of choice?
          </h2>

          <GooglePlacesAutocomplete
            apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY}
            selectProps={{
              value: data.place,
              onChange: (place: GooglePlaceOption | null) => {
                setData({ ...data, place });
                handleInputChange("location", place?.label || "");
              },
            }}
          />
        </div>

        <div className="flex gap-10">
          <div className="w-full">
            <h2 className="text-xl my-3 font-medium">
              How many days are you planning your trip for?
            </h2>

            <Input
              placeholder="Enter number of days"
              type="number"
              min={1}
              onChange={(event) =>
                handleInputChange("days", event.target.value)
              }
            />
          </div>
        </div>

        <div>
          <h2 className="text-xl my-3 font-medium">
            What is your budget for this trip?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
            {budgetOptions.map((option) => (
              <div
                key={option.id}
                className={`group relative cursor-pointer border-2 rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
                  data.budget === option.title
                    ? "border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-200"
                    : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                }`}
                onClick={() => handleInputChange("budget", option.title)}
              >
                {data.budget === option.title && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}

                <div className="text-center mb-4">
                  <div className="text-5xl mb-2 group-hover:scale-110 transition-transform duration-200">
                    {option.icon}
                  </div>
                  <div className="w-full h-1 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="font-bold text-lg text-gray-800 group-hover:text-blue-600 transition-colors">
                    {option.title}
                  </h3>

                  <p className="text-sm text-gray-600 leading-relaxed">
                    {option.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl my-3 font-medium">
            Who do you plan on traveling with on your next adventure?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            {travelOptions.map((option) => (
              <div
                key={option.id}
                className={`group relative cursor-pointer border-2 rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
                  data.travel === option.people
                    ? "border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-200"
                    : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                }`}
                onClick={() => handleInputChange("travel", option.people)}
              >
                {data.travel === option.people && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}

                <div className="text-center mb-4">
                  <div className="text-5xl mb-2 group-hover:scale-110 transition-transform duration-200">
                    {option.icon}
                  </div>
                  <div className="w-full h-1 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="font-bold text-lg text-gray-800 group-hover:text-blue-600 transition-colors">
                    {option.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {option.description}
                  </p>

                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-xs font-medium text-gray-700 mt-3">
                    <span className="mr-1">👥</span>
                    {option.people}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onGenerateTrip}
                disabled={isButtonDisabled || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2Icon className="animate-spin" />
                    <p>Planning your trip...</p>
                  </>
                ) : (
                  <p>Generate Trip</p>
                )}
              </Button>
            </TooltipTrigger>

            {shouldShowTooltip && (
              <TooltipContent>
                <p>All fields must be filled before generating trip</p>
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={() => setShowDialog(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogDescription>
              <img src="/logo.svg" alt="login" />
              <div className="flex flex-col gap-1.5 mt-7">
                <h2 className="font-bold text-lg">Sign In With Google</h2>
                <p>Sign in to the App with Google authentication securely</p>
              </div>

              <Button
                variant="outline"
                className="w-full flex gap-4 items-center mt-5"
                onClick={() => login()}
              >
                <FcGoogle className="h-7 w-7" />
                Sign In With Google
              </Button>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};
