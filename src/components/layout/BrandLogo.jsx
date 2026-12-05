import { Link } from "react-router-dom";

export default function BrandLogo({ style }) {
  return (
    <Link to="/" className="brand-logo" style={style} aria-label="KHEUNH-OT home">
      <img src="/logo.svg" alt="" className="brand-icon" width="40" height="40" />
      <span>KHEUNH<span>-OT</span></span>
    </Link>
  );
}
