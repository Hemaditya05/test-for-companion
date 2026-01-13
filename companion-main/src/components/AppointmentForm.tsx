"use client";

import { useState } from "react";
import { Calendar, Clock, FileText, Loader2 } from "lucide-react";

interface AppointmentFormProps {
  onSubmit: (date: string, time: string, notes: string) => Promise<void>;
}

export default function AppointmentForm({ onSubmit }: AppointmentFormProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      alert("Please select both date and time");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(date, time, notes);
      setDate("");
      setTime("");
      setNotes("");
      alert("Appointment booked successfully!");
    } catch (error) {
      console.error("Booking error:", error);
      alert("Failed to book appointment");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate time slots
  const timeSlots = [];
  for (let hour = 9; hour <= 17; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeStr = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      timeSlots.push(timeStr);
    }
  }

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-soft border border-beige/50 bg-white/90 p-6 shadow-subtle md:p-8"
    >
      <div className="space-y-6">
        {/* Date Selection */}
        <div>
          <label className="flex items-center space-x-2 text-textdark font-medium mb-2">
            <Calendar className="h-5 w-5 text-bluegrey" />
            <span>Select Date</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={today}
            required
            className="w-full px-4 py-3 rounded-soft bg-cream border border-beige/50 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark"
          />
        </div>

        {/* Time Selection */}
        <div>
          <label className="flex items-center space-x-2 text-textdark font-medium mb-2">
            <Clock className="h-5 w-5 text-bluegrey" />
            <span>Select Time</span>
          </label>
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-soft bg-cream border border-beige/50 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark"
          >
            <option value="">Choose a time</option>
            {timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="flex items-center space-x-2 text-textdark font-medium mb-2">
            <FileText className="h-5 w-5 text-bluegrey" />
            <span>Additional Notes (Optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific topics or concerns you'd like to discuss..."
            className="w-full min-h-[120px] px-4 py-3 rounded-soft bg-cream border border-beige/50 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark placeholder:text-textdark/50 resize-none"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full px-6 py-3 rounded-soft bg-bluegrey text-white hover:bg-bluegrey/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth shadow-soft font-medium"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center space-x-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Booking...</span>
            </span>
          ) : (
            "Book Appointment"
          )}
        </button>
      </div>
    </form>
  );
}

