import { useState } from "react";
import { CONTACT_EMAIL } from "../data/site";
import { isAllowedEmail, mailtoLink } from "../features/contact/contact";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [note, setNote] = useState(null);
  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: form[name],
    required: true,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = (e) => {
    e.preventDefault();
    if (!isAllowedEmail(form.email)) {
      setNote({
        error: true,
        text: "Please use a gmail.com, cbit.org.in or cbit.ac.in email address",
      });
      return;
    }
    window.location.href = mailtoLink(form);
    setNote({
      text: `Your email app should open with the message ready to send. If it doesn't, write to ${CONTACT_EMAIL}.`,
    });
  };

  return (
    <form className="form" onSubmit={submit}>
      <label htmlFor="contact-name">
        Name
        <input {...field("name")} autoComplete="name" placeholder="Your full name" />
      </label>
      <label htmlFor="contact-email">
        Email
        <input
          {...field("email")}
          type="email"
          autoComplete="email"
          placeholder="your.email@domain.com"
          aria-describedby="contact-hint"
        />
        <small id="contact-hint">Please use a gmail.com, cbit.org.in or cbit.ac.in address</small>
      </label>
      <label htmlFor="contact-message">
        Message
        <textarea {...field("message")} rows="3" placeholder="Tell us what's on your mind..." />
      </label>
      <button className="btn">Send Message</button>
      <p className={`form__note${note?.error ? " is-error" : ""}`} role="status">
        {note?.text}
      </p>
    </form>
  );
}
