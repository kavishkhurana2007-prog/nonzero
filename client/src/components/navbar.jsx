import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { api } from "../services/api.js";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  function closeMenu() {
    setMenuOpen(false);
  }

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="!zero home" onClick={closeMenu}>
        <img src="/zero-logo.png" alt="!zero" />
        <span className="brand-tagline">
          THE ELITE COMPETITIVE PROGRAMMING SOCIETY OF NSUT
        </span>
      </Link>

      <button
        type="button"
        className="menu-toggle"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav id="primary-navigation" className={`nav-links${menuOpen ? " nav-links-open" : ""}`}>
        <NavLink to="/" end onClick={closeMenu}>
          Home
        </NavLink>
        <NavLink to="/members" onClick={closeMenu}>
          Core Team
        </NavLink>
        <NavLink
        to="/apply"
        className="nav-cta"
        onClick={() => {
          closeMenu();
          api.trackEvent("join_click", "/").catch(() => {});
        }}
      >
        Join us <span>↗</span>
      </NavLink>
      </nav>
    </header>
  );
}
