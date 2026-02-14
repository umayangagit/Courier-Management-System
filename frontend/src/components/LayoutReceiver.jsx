import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./Layout.css";

export default function Layout({ children }) {

  return (
    <>
      <Navbar />
      <div className="layout-main">
        <div className="layout-content">
          {children}
        </div>
      </div>
      <Footer />
    </>
  );
}
