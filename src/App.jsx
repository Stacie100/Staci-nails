import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import BottomTabBar from "./components/layout/BottomTabBar";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Book from "./pages/Book";
import Shop from "./pages/Shop";
import About from "./pages/About";
import OwnerPanel from "./pages/OwnerPanel";

export default function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 transition-colors duration-300">
      <Navbar />
      <main className="pb-24">
        <Routes>
          <Route path="/"        element={<Home />}       />
          <Route path="/services"element={<Services />}   />
          <Route path="/book"    element={<Book />}       />
          <Route path="/shop"    element={<Shop />}       />
          <Route path="/about"   element={<About />}      />
          <Route path="/owner"   element={<OwnerPanel />} />
        </Routes>
      </main>
      <BottomTabBar />
    </div>
  );
}