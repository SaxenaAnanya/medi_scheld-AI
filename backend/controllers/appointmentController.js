const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const { isWithinInterval, overlaps, parseISO } = require("date-fns");

exports.createAppointment = async (req, res) => {
  try {
    const { doctorId, patientId, startTime, endTime, notes } = req.body;
    const start = new Date(startTime);
    const end = new Date(endTime);

    // Conflict detection
    const existingAppointments = await Appointment.find({
      doctor: doctorId,
      status: "booked",
      $or: [
        { startTime: { $lt: end, $gte: start } },
        { endTime: { $gt: start, $lte: end } },
        { startTime: { $lte: start }, endTime: { $gte: end } },
      ],
    });

    if (existingAppointments.length > 0) {
      return res.status(400).json({
        message:
          "Conflict detected: Doctor is already booked for this time slot.",
      });
    }

    const appointment = new Appointment({
      doctor: doctorId,
      patient: patientId,
      startTime: start,
      endTime: end,
      notes,
    });

    await appointment.save();
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ status: "booked" })
      .populate("doctor")
      .populate("patient");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: "cancelled" },
      { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
