
import { useState } from "react";
import { enableDailyReminder } from "../notifications";

export default function ReminderButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleEnable = async () => {
    try {
      setLoading(true);
      setMessage("");

      const result = await enableDailyReminder();

      setMessage(result);
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Could not enable reminder.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reminder-container">
      <button
        className="reminder-button"
        onClick={handleEnable}
        disabled={loading}
      >
        {loading
          ? "Enabling Reminder..."
          : "🔔 Enable 10 PM Reminder"}
      </button>

      {message && (
        <p className="reminder-message" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
