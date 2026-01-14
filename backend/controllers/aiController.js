const { GoogleGenerativeAI } = require("@google/generative-ai");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const dotenv = require("dotenv");

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

exports.suggestSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    // Get existing appointments for the day
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctor: doctorId,
      status: "booked",
      startTime: { $gte: startOfDay, $lte: endOfDay },
    });

    const bookedSlotsInput = appointments.map((app) => {
      const start = new Date(app.startTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const end = new Date(app.endTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      return `${start}-${end}`;
    });

    const dayOfWeek = new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
    });
    const availability = doctor.availability.find((a) => a.day === dayOfWeek);

    const prompt = `
      You are an expert AI medical appointment scheduler.
      Context:
      - Date: ${date} (${dayOfWeek})
      - Doctor: ${doctor.name} (${doctor.specialty})
      - Doctor's Availability for ${dayOfWeek}: ${JSON.stringify(
      availability ? availability.slots : "None"
    )}
      - ALREADY BOOKED SLOTS (STRICTLY EXCLUDE THESE): ${
        bookedSlotsInput.length > 0 ? bookedSlotsInput.join(", ") : "None"
      }

      Task:
      Suggest the 3 most optimal 30-minute booking slots for this date.
      Rules:
      1. You MUST NOT suggest any slot that overlaps with the ALREADY BOOKED SLOTS.
      2. Slots must be within the Doctor's Availability.
      3. Slots should ideally be back-to-back with current bookings to minimize gaps, but NOT overlapping.
      4. Each slot must be 30 minutes long.
      5. Return suggestions as a JSON array of objects: [{"start": "HH:mm", "end": "HH:mm"}].
      6. Return ONLY the JSON array. NO markdown, NO text.
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const suggestions = JSON.parse(cleanedText);
    res.json(suggestions);
  } catch (err) {
    console.error("AI Suggestion Error:", err);
    res.status(500).json({ message: "Failed to generate AI suggestions" });
  }
};
