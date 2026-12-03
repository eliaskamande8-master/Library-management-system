import { useState } from "react";

const STUDY_SPACES = [
  { id: "1", name: "Room A (4 seats)" },
  { id: "2", name: "Room B (8 seats - Whiteboard)" },
  { id: "3", name: "Quiet Pod 1 (1 seat)" },
];

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: "",
    date: "",
    startTime: "",
    endTime: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Booking payload ready for next week's API:", form);
    setSubmitted(true);
  };

  return (
    <div>
      <h2>Book a Study Space</h2>
      {submitted && (
        <p style={{ color: "green" }}>
          Booking request recorded for {form.date} ({form.startTime} - {form.endTime})!
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label>
          Study Space:
          <select
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            required
          >
            <option value="">Select a study space</option>
            {STUDY_SPACES.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date:
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Start Time:
          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          End Time:
          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </label>

        <button type="submit">Request Booking</button>
      </form>
    </div>
  );
}