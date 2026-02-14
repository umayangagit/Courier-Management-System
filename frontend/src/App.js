import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import Addpickup from "./components/Addpickup";
import SignupStaff from "./components/SignupStaff";
import SignupRider from "./components/signupRider";
import PickupDetails from "./components/PickupDetails";
import Sidebar from "./components/Sidebar";
import SidebarAdmin from "./components/SidebarAdmin";
import SidebarRider from "./components/SidebarRider";
import SidebarStaff from "./components/SidebarStaff";
import Footer from "./components/Footer";
import CustomerOrderDetails from "./components/Customerorderdetails";
import Dashboards from "./components/Dashboards";
import StaffDetails from "./components/StaffDetails";
import RiderDetails from "./components/RiderDetails";
import CustomerDetails from "./components/UserDetails";
import PickupAssignManual from "./components/PickupAssignManual";
import Admin from "./components/SidebarAdmin";
import ProfileUser from "./components/ProfileUser";
import ProfileStaff from "./components/ProfileStaff";
import ProfileRider from "./components/ProfileRider";
import ProvidentialHubsDetails from "./components/ProvincialHubsDetails";
import AddProvincialHub from "./components/AddProvincialHub";
import DistrictHubsDetails from "./components/DistrictHubsDetails";
import AddDistrictHub from "./components/AddDistrictHub";
import VehicleDetails from "./components/VehicleDetails";
import AddVehicle from "./components/AddVehicle"; 
import RiderCompeleteOrders from "./components/RiderCompeleteOrders";
import RiderOrderHistory from "./components/RiderOrderHistory";
import RiderCancelOrders from "./components/RiderCancelOrders";
import UserOrders from "./components/UserOrders";
import UserCancelOrders from "./components/UserCancelOrders";
import UserCompleteOrders from "./components/UserCompleteOrders";
import AllOrders from "./components/AllOrders";
import AtWarehouseHubOrders from "./components/AtWarehouseHubOrders";
import InTransitOrders from "./components/InTransitOrders";
import AtFinalWarehouseOrders from "./components/AtFinalWarehouseOrders";
import TrackingPage from "./components/TrackingPage"; 
import DashboardAdmin from "./components/DashboardAdmin";
import DashboardUser from "./components/DashboardUser";
import OrdersPayments from "./components/OrdersPayments";
import RouteDetails from "./components/RouteDetails";
import Map from "./components/Map";

function App() {
  return (
    <Router>
      
      <Routes>
        {/* Default path: go to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/navbar" element={<Navbar />} />
        <Route path="/addpickup" element={<Addpickup />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/riderdetails" element={<RiderDetails />} />
        <Route path="/staffdetails" element={<StaffDetails />} />
        <Route path="/staffadd" element={<SignupStaff />} />
        <Route path="/rideradd" element={<SignupRider />} />
        <Route path="/pickupdetails" element={<PickupDetails />} />
        <Route path="/sidebar" element={<Sidebar />} />
        <Route path="/sidebarrider" element={<SidebarRider />} />
        <Route path="/sidebarstaff" element={<SidebarStaff />} />
        <Route path="/admin" element={<SidebarAdmin />} />
        <Route path="/customerorderdetails" element={<CustomerOrderDetails />} />
        <Route path="/dashboards" element={<Dashboards />} />
        <Route path="/footer" element={<Footer />} />
        <Route path="/staffdetails" element={<StaffDetails />} />
        <Route path="/riderdetails" element={<RiderDetails />} />
        <Route path="/pickupassignmanual" element={<PickupAssignManual />} />
        <Route path="/customerdetails" element={<CustomerDetails />} />
        <Route path="/profileuser" element={<ProfileUser />} />
        <Route path="/profilestaff" element={<ProfileStaff />} />
        <Route path="/profilerider" element={<ProfileRider />} />
        <Route path="/provincialhubsdetails" element={<ProvidentialHubsDetails />} />
        <Route path="/addprovincialhub" element={<AddProvincialHub />} />
        <Route path="/districthubsdetails" element={<DistrictHubsDetails />} />
        <Route path="/adddistricthub" element={<AddDistrictHub />} />
        <Route path="/vehicledetails" element={<VehicleDetails />} />
        <Route path="/addvehicle" element={<AddVehicle />} />
        <Route path="/ridercompleteorders" element={<RiderCompeleteOrders />} />
        <Route path="/riderorderhistory" element={<RiderOrderHistory />} />
        <Route path="/ridercancelorders" element={<RiderCancelOrders />} />
        <Route path="/userorders" element={<UserOrders />} />
        <Route path="/usercancelorders" element={<UserCancelOrders />} />
        <Route path="/usercompleteorders" element={<UserCompleteOrders />} />
        <Route path="/allorders" element={<AllOrders />} />
        <Route path="/atwarehousehuborders" element={<AtWarehouseHubOrders />} />
        <Route path="/intransitorders" element={<InTransitOrders />} />
        <Route path="/atfinalwarehouseorders" element={<AtFinalWarehouseOrders />} />
        <Route path="/trackingpage" element={<TrackingPage />} />
        <Route path="/dashboardadmin" element={<DashboardAdmin />} />
        <Route path="/dashboarduser" element={<DashboardUser />} />
        <Route path="/orderspayments" element={<OrdersPayments />} />
        <Route path="/routedetails" element={<RouteDetails />} />
        <Route path="/map" element={<Map />} />
         
      </Routes>
    </Router>
  );
}

export default App;
