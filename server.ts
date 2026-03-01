import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// =====================
// DATABASE CONNECTION
// =====================
const startDatabase = async () => {
  let MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.log('No MONGODB_URI found. Starting in-memory MongoDB...');
    const mongod = await MongoMemoryServer.create();
    MONGODB_URI = mongod.getUri();
  }

  try {
    await mongoose.connect(MONGODB_URI!);
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};

startDatabase();

// =====================
// SCHEMAS
// =====================
const ClinicalRecordSchema = new mongoose.Schema({
  date: String,
  creatinine: Number,
  urea: Number,
  systolicBP: Number,
  diastolicBP: Number,
  glucose: Number,
  rbcCount: Number,
  albumin: Number,
  uricAcid: Number,
  eGFR: Number,
  stage: String,
});

const SymptomSchema = new mongoose.Schema({
  date: String,
  description: String,
  severity: String,
  fatigue: Boolean,
  swelling: Boolean,
  nausea: Boolean,
  appetiteLoss: Boolean,
});

const MedicationSchema = new mongoose.Schema({
  medicineName: String,
  dosage: String,
  scheduledTimings: [String],
  takenSlots: { type: Map, of: [String] },
  durationDays: Number,
  frequencyPerDay: Number,
  startDate: String,
});

const FluidLogSchema = new mongoose.Schema({
  date: String,
  amountMl: Number,
});

// 🔥 FIXED USER SCHEMA
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['PATIENT', 'DOCTOR'], default: 'PATIENT' },
  age: Number,
  gender: String,
  contactNumber: String,
  weightKg: Number,
  records: [ClinicalRecordSchema],
  symptoms: [SymptomSchema],
  medications: [MedicationSchema],
  fluidLogs: [FluidLogSchema],
});

const AppointmentSchema = new mongoose.Schema({
  doctorId: String,
  doctorName: String,
  patientId: String,
  patientName: String,
  date: String,
  time: String,
  status: String,
  notes: String,
});

const User = mongoose.model('User', UserSchema);
const Appointment = mongoose.model('Appointment', AppointmentSchema);

// =====================
// AUTH ROUTES
// =====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const newUser = new User(req.body);
    await newUser.save();

    res.status(201).json({ message: 'User registered successfully', user: newUser });
  } catch (error: any) {
    console.error("REGISTER ERROR:", error);

    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate email detected' });
    }

    res.status(500).json({ message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json(user);
  } catch (error: any) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =====================
// OTHER ROUTES
// =====================
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

app.get('/api/appointments', async (req, res) => {
  const appointments = await Appointment.find();
  res.json(appointments);
});

app.post('/api/appointments', async (req, res) => {
  const appointment = new Appointment(req.body);
  await appointment.save();
  res.status(201).json(appointment);
});

// =====================
// VITE DEV MIDDLEWARE
// =====================
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));

  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

// =====================
// START SERVER
// =====================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});