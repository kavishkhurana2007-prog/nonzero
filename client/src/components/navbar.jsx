import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="!zero home">
        <img src="/zero-logo.png" alt="!zero" />
        <span className="brand-tagline">
          THE ELITE COMPETITIVE PROGRAMMING SOCIETY OF NSUT
        </span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/members">
          Members
        </NavLink>

        <NavLink to="/apply" className="nav-cta">
          Join us <span>↗</span>
        </NavLink>
      </nav>
    </header>
  );
}