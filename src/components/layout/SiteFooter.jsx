import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

const COLUMNS = [
  {
    title: "Navigation",
    links: [["/", "Home"], ["/browse", "Browse All Items"], ["/report/lost", "Report Lost"], ["/report/found", "Report Found"]]
  },
  {
    title: "User Area",
    links: [["/dashboard", "My Dashboard"], ["/my-reports", "My Reports"], ["/claims", "Ownership Claims"], ["/profile", "Account Profile"]]
  },
  {
    title: "Campus Support",
    links: [["/about", "About KHEUNH-OT"], ["/contact", "Campus Security Desk"], ["/admin", "Admin Portal"]]
  }
];

export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <BrandLogo />
          <p>A cloud-powered, university-wide platform to safeguard campus property and support the student community.</p>
        </div>
        {COLUMNS.map(col => (
          <div className="footer-column" key={col.title}>
            <h4>{col.title}</h4>
            <ul className="footer-links">
              {col.links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <span>&copy; {year} KHEUNH-OT. All rights reserved.</span>
        <span>Built with Firebase &amp; React</span>
      </div>
    </footer>
  );
}
