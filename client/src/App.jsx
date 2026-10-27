
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";

import Navbar from "./components/navbar.jsx";
import Footer from "./components/footer.jsx";
import Home from "./pages/home.jsx";
import Members from "./pages/members.jsx";
import Apply from "./pages/apply.jsx";
import Admin from "./pages/admin.jsx";
import { api } from "./services/api.js";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function Layout() {
    const { pathname } = useLocation();

  useEffect(() => {
    api.trackEvent("page_view", pathname).catch(() => {});
  }, [pathname]);
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/members" element={<Members />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/admin" element={<Admin />} />
        <Route
          path="*"
          element={
            <main className="page-main section-wrap not-found">
              <p className="eyebrow">404 / NOT FOUND</p>
              <h1>Wrong <span className="green">turn.</span></h1>
              <a href="/" className="button button-primary">Back home ↗</a>
            </main>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
