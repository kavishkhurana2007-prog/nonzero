
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="brand footer-brand" aria-label="!zero home">
        <img src="/zero-logo.png" alt="!zero" />
      </Link>

      <p>Never settle for zero.</p>

      <span className="footer-copy">
        © {new Date().getFullYear()} !zero · NSUT
      </span>

      <p className="made-by">
        Made with <span>♥</span> by Kavish Khurana
      </p>
    </footer>
  );
}
