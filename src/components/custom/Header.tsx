import { Button } from "../ui/button";

export const Header = () => {
  return (
    <div className="flex justify-between items-center shadow-sm px-5 py-3">
      <img src="/logo.svg" alt="AI Travel Planner Logo" />

      <div>
        <Button>Sign in</Button>
      </div>
    </div>
  );
};
