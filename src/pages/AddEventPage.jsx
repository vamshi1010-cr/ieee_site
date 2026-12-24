import { useState } from "react";
import toast from "react-hot-toast";
import { SOCIETIES } from "../data/societies";
import { useCreateEvent } from "../features/events/useCreateEvent";
import { useRestAt } from "../hooks/useRestAt";
import { useTitle } from "../hooks/useTitle";

const EMPTY = { title: "", description: "", date: "", location: "", conductedBy: "" };

export default function AddEventPage() {
  useTitle("Add Event");
  useRestAt("calendar");
  const [form, setForm] = useState(EMPTY);
  const [otherHost, setOtherHost] = useState("");
  const [images, setImages] = useState([]);
  const { createEvent, isLoading } = useCreateEvent();
  const field = (name) => ({
    id: `event-${name}`,
    value: form[name],
    disabled: isLoading,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = (e) => {
    e.preventDefault();
    const conductedBy = form.conductedBy === "Other" ? otherHost.trim() : form.conductedBy;
    const event = { ...form, conductedBy, image: images };
    if (Object.values(event).some((value) => value.length === 0)) {
      toast.error("Please fill all the fields");
      return;
    }
    createEvent(event);
  };

  return (
    <div className="desk desk--tall">
      <h1>Add Event</h1>
      <form className="form" onSubmit={submit}>
        <label htmlFor="event-title">
          Title
          <input {...field("title")} placeholder="Enter title" />
        </label>
        <label htmlFor="event-description">
          Description
          <textarea {...field("description")} rows="4" placeholder="Enter description" />
        </label>
        <label htmlFor="event-images">
          Event images
          <input
            id="event-images"
            type="file"
            accept="image/*"
            multiple
            disabled={isLoading}
            onChange={(e) => setImages([...e.target.files])}
          />
        </label>
        <div className="form__pair">
          <label htmlFor="event-date">
            Date
            <input {...field("date")} type="date" />
          </label>
          <label htmlFor="event-location">
            Location
            <input {...field("location")} placeholder="Enter location" />
          </label>
        </div>
        <label htmlFor="event-conductedBy">
          Conducted By
          <select {...field("conductedBy")}>
            <option value="">Select conducted by</option>
            {SOCIETIES.map((s) => (
              <option key={s.slug}>{s.name}</option>
            ))}
            <option>Other</option>
          </select>
        </label>
        {form.conductedBy === "Other" && (
          <label htmlFor="event-other">
            Please specify
            <input
              id="event-other"
              value={otherHost}
              disabled={isLoading}
              onChange={(e) => setOtherHost(e.target.value)}
              placeholder="Enter who conducted the event"
            />
          </label>
        )}
        <button className="btn" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Event"}
        </button>
      </form>
    </div>
  );
}
