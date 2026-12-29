import { Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import AuctionDetail from "./pages/AuctionDetail";
import CreateAuction from "./pages/CreateAuction";
import MyAuctions from "./pages/MyAuctions";
import MyBids from "./pages/MyBids";
import Won from "./pages/Won";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      {/* Full-screen page, no navbar */}
      <Route path="/login" element={<AuthPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/auctions/:id" element={<AuctionDetail />} />
        <Route path="/sell" element={<CreateAuction />} />
        <Route path="/my/auctions" element={<MyAuctions />} />
        <Route path="/my/bids" element={<MyBids />} />
        <Route path="/my/won" element={<Won />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
