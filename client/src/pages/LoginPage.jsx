import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { readingList, dispatch } = useReadingList();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Authenticate user
      const response = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message || "Login failed";
        throw new Error(message);
      }

      // 2. Save JWT right away
      const token = data.access_token || data.token;
      if (!token) {
        throw new Error("No token returned from server");
      }
      localStorage.setItem("token", token);

      // 3. Optional stretch goal: merge guest reading list with backend
      const guestBookIds = readingList.map((book) => book.id);
      if (guestBookIds.length > 0) {
        try {
          const mergeResponse = await fetch(
            "http://localhost:3000/reading-list/merge",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ bookIds: guestBookIds }),
            }
          );

          if (mergeResponse.ok) {
            const mergeData = await mergeResponse.json();
            const mergedBooks = Array.isArray(mergeData)
              ? mergeData
              : mergeData.mergedBooks || [];
            dispatch({ type: "SET_LIST", payload: mergedBooks });
          }
        } catch {
          // Keep local reading list if merge endpoint isn't implemented yet
        }
      }

      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Log In</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <input
        name="email"
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? "Logging In..." : "Log In"}
      </button>

      <p>
        Need an account? <Link to="/register">Register</Link>
      </p>
    </form>
  );
}