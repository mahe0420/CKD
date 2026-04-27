import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'renalcare_secret_key_2024';

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// MongoDB Connection
const startDatabase = async () => {
  let MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.log('No MONGODB_URI found. Starting an in-memory MongoDB server for this session...');
    try {
      const mongod = await MongoMemoryServer.create();
      MONGODB_URI = mongod.getUri();
      console.log('In-memory MongoDB server started at:', MONGODB_URI);
    } catch (err) {
      console.error('Failed to start in-memory MongoDB server:', err);
      // Fallback to local default if memory server fails
      MONGODB_URI = 'mongodb://localhost:27017/renalcare';
    }
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    console.log('Please ensure MONGODB_URI is correctly set in your environment variables.');
  }
};

startDatabase();

// Schemas
const ClinicalRecordSchema = new mongoose.Schema({
  id: String,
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
  id: String,
  date: String,
  description: String,
  severity: String,
  fatigue: Boolean,
  swelling: Boolean,
  nausea: Boolean,
  appetiteLoss: Boolean,
});

const MedicationSchema = new mongoose.Schema({
  id: String,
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

const UserSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  name: String,
  email: { type: String, unique: true },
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

// Hash password before saving
UserSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
UserSchema.methods.comparePassword = async function(candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
};

const AppointmentSchema = new mongoose.Schema({
  id: String,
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

// Middleware to verify JWT
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// API Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const newUser = new User(req.body);
    await newUser.save();
    
    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({ user: newUser, token });
  } catch (error) {
    res.status(500).json({ message: 'Error registering user', error });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await (user as any).comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ user, token });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error });
  }
});

app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
});

app.get('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findOne({ id: req.params.id });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error });
  }
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    // If password is being updated, it will be hashed by the pre-save hook
    // However, findOneAndUpdate doesn't trigger pre-save hooks by default for some versions/configs
    // Let's handle password update explicitly if present
    const updateData = { ...req.body };
    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }

    const user = await User.findOneAndUpdate({ id: req.params.id }, updateData, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error });
  }
});

app.get('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const appointments = await Appointment.find();
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching appointments', error });
  }
});

app.post('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const newAppointment = new Appointment(req.body);
    await newAppointment.save();
    res.status(201).json(newAppointment);
  } catch (error) {
    res.status(500).json({ message: 'Error creating appointment', error });
  }
});

app.put('/api/appointments/:id', authenticateToken, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Error updating appointment', error });
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
