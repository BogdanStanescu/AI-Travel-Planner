import { Link } from "react-router-dom";
import { Button } from "../ui/button";

export const Header = () => {
  return (
    <div className="flex justify-between items-center shadow-sm px-5 py-3">
      <Link to="/">
        <img src="/logo.svg" alt="AI Travel Planner Logo" className="cursor-pointer" />
      </Link>

      <div>
        <Button>Sign in</Button>
      </div>
    </div>
  );
};
