import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="brand"><Logo size={30} /><strong>Civic<em>Connect</em></strong></div>
      <nav aria-label="Footer">
        <Link to="/about#privacy">Privacy Policy</Link>
        <Link to="/about#terms">Terms of Service</Link>
        <Link to="/about#contact">Contact Us</Link>
      </nav>
      <p>Together for a Better, Safer India ♥ · Developed by <Link to="/about#developer">THAMAYANTHI J</Link></p>
    </footer>
  );
}
