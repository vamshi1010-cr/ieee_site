import { CONTACT_EMAIL } from "../../data/site";

const ALLOWED_DOMAINS = ["gmail.com", "cbit.org.in", "cbit.ac.in"];

export const isAllowedEmail = (email) =>
  ALLOWED_DOMAINS.includes(email.trim().toLowerCase().split("@")[1]);

export const mailtoLink = ({ name, email, message }) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Message from ${name}`)}` +
  `&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
