import { Outlet } from "react-router-dom";
import { Footer } from "./custom/Footer";
import { Header } from "./custom/Header";

export const Layout = () => {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
};
