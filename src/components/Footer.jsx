import { Link } from "react-router-dom";
import { CONTACT_EMAIL, MAP_URL, SOCIAL_LINKS } from "../data/site";
import { useReveal } from "../hooks/useReveal";
import ContactForm from "./ContactForm";

/* Contact section and footer. On the home page it is transparent, so the 3D world shows through. */
export default function Footer({ stop, solid }) {
  const heading = useReveal();
  return (
    <footer className={`footer${solid ? " footer--solid" : ""}`} id="contact1" data-stop={stop}>
      <div className="footer__grid">
        <div>
          <h2 ref={heading}>Contact Us</h2>
          <p className="footer__lead">We'd love to hear from you. Send us a message!</p>
          <ContactForm />
        </div>
        <div className="footer__links">
          <div>
            <h3>Quick Links</h3>
            <Link to="/#about">About</Link>
            <Link to="/#coreteam">Team</Link>
            <Link to="/#events">Events</Link>
            <Link to="/gallery">Gallery</Link>
          </div>
          <div>
            <h3>Get In Touch</h3>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            {SOCIAL_LINKS.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ))}
          </div>
          <div className="footer__map">
            <h3>Visit Us</h3>
            <iframe
              src={MAP_URL}
              title="Google Maps - CBIT Location"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
            <p>Gandipet, Hyderabad, Telangana 500075</p>
          </div>
        </div>
      </div>
      <div className="footer__end">
        <p>
          IEEE Student Branch · CBIT Hyderabad. Official student branch of the Institute of
          Electrical and Electronics Engineers (IEEE) — the world's largest technical professional
          organisation.
        </p>
        <p>
          Advancing Technology for Humanity — IEEE Student Branch, Chaitanya Bharathi Institute of
          Technology, Hyderabad. Region 10 · Asia Pacific
        </p>
        <p>
          © {new Date().getFullYear()} IEEE CBIT Student Branch. All rights reserved. A student
          branch of IEEE — Institute of Electrical and Electronics Engineers.
        </p>
      </div>
    </footer>
  );
}
