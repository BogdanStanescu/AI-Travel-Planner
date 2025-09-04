import { Link } from "react-router-dom";

export const Header = () => {
  return (
    <div className="w-full shadow-md px-10 py-3">
      <Link to="/">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          📝 AI Travel Planner
        </h1>
      </Link>
    </div>
  );
};
