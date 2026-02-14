import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import SidebarRider from "./SidebarRider";
import Footer from "./Footer";
import "./Layout.css"; //

export default function Layout({ children }) {
  const location = useLocation();
  const noLayoutPages = ["/login", "/signup" ]; // pages without navbar/sidebar/footer

  const showLayout = !noLayoutPages.includes(location.pathname);

  return (
    <>
      {showLayout && <Navbar />}
      <div className="layout-main">
        {showLayout && <SidebarRider />}
        <div className="layout-content">{children}</div>
      </div>
      {showLayout && <Footer />}
    </>
  );
}
