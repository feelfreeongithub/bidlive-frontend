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
import ProtectedRoute from "./components/layout/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Full-screen page, no navbar */}
      <Route path="/login" element={<AuthPage />} />
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/auctions/:id" element={<AuctionDetail />} />

        {/* Sellers only */}
        <Route element={<ProtectedRoute roles={["seller"]} />}>
          <Route path="/sell" element={<CreateAuction />} />
          <Route path="/my/auctions" element={<MyAuctions />} />
        </Route>

        {/* Bidders only */}
        <Route element={<ProtectedRoute roles={["bidder"]} />}>
          <Route path="/my/bids" element={<MyBids />} />
          <Route path="/my/won" element={<Won />} />
        </Route>

        {/* Admins only */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
