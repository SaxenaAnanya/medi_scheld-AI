const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Doctor = require("./models/Doctor");
const Patient = require("./models/Patient");

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing data
    await Doctor.deleteMany({});
    await Patient.deleteMany({});

    // Create a mock doctor
    const doctor = new Doctor({
      _id: "65a3f4e9a1b2c3d4e5f6bc79",
      name: "Dr. Sarah Wilson",
      specialty: "Cardiologist",
      availability: [
        { day: "Monday", slots: [{ start: "09:00", end: "17:00" }] },
        { day: "Tuesday", slots: [{ start: "09:00", end: "17:00" }] },
        { day: "Wednesday", slots: [{ start: "09:00", end: "17:00" }] },
        { day: "Thursday", slots: [{ start: "09:00", end: "17:00" }] },
        { day: "Friday", slots: [{ start: "09:00", end: "17:00" }] },
      ],
      bio: "Expert in cardiovascular health with over 15 years of experience.",
      rating: 4.9,
    });

    // Create a mock patient
    const patient = new Patient({
      _id: "65a3f4e9a1b2c3d4e5f6bc78",
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "+1234567890",
      medicalHistory: ["Hypertension", "Diabetes"],
    });

    await doctor.save();
    await patient.save();

    console.log("Seeding successful!");
    process.exit();
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
};

seedData();
