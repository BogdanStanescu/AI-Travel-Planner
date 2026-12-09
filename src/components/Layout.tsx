import { Outlet } from "react-router-dom";
import { Header } from "./custom/Header";

export const Layout = () => {
  return (
    <>
      <Header />
      <Outlet />
    </>
  );
};
