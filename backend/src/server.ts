import express, { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import csrf from 'csurf';

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// ADVANCED SECURITY HEADERS & CSP (Week 4)
// ==========================================
// Enforces HTTPS (HSTS) and blocks malicious script injections (CSP)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [], // Automatically upgrades HTTP requests to HTTPS
    },
  },
  hsts: {
    maxAge: 31536000, // Enforces HTTPS for 1 year
    includeSubDomains: true,
    preload: true
  }
}));

// ==========================================
// STRICT CORS CONFIGURATION (Week 4)
// ==========================================
// Restricts cross-origin resource sharing to your designated frontend domain
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'https://your-deployed-frontend.com'],
  credentials: true // Crucial to allow secure cookies to be transmitted
}));

// ==========================================
// RATE LIMITING PROTECTION (Week 4)
// ==========================================
// Mitigates brute-force/denial-of-service attempts by limiting requests per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15-minute evaluation window
  max: 100, // Caps each distinct client IP at 100 calls per window
  message: { error: 'Too many requests originating from this client network. Please halt for 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/tasks', apiLimiter); // Protects your main resource routing block

// Essential Core Parsers
app.use(express.json()); // Fixes empty bodies (req.body) on PUT/POST requests
app.use(cookieParser()); // Mandated parser layer to safely read cookie keys for CSRF

// ==========================================
// CSRF PROTECTION MIDDLEWARE (Week 5)
// ==========================================
// Challenges state-changing methods (POST/PUT/DELETE) with an anti-forgery token check
const csrfProtection = csrf({ cookie: { httpOnly: true, secure: process.env.NODE_ENV === 'production' } });
app.use(csrfProtection);

// Explicit safe route allowing your frontend to request the current valid token value
app.get('/api/csrf-token', (req: Request, res: Response) => {
  res.json({ csrfToken: req.csrfToken() });
});

// ==========================================
// MONGODB DATABASE CONFIGURATION
// ==========================================
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow_db';

mongoose.connect(MONGO_URI)
  .then(() => console.log('🚀 Connected to MongoDB pipeline successfully.'))
  .catch((err) => console.error('❌ Database connection fault:', err));

// Define Task Schema
interface ITask {
  title: string;
  description: string;
  status: string;
  priority: string;
  category?: string;
  dueDate?: Date;
  createdAt: Date;
}

const taskSchema = new mongoose.Schema<ITask>({
  title: { type: String, required: true, minlength: 5 },
  description: { type: String, required: true, minlength: 10 },
  status: { type: String, required: true, enum: ['Todo', 'In Progress', 'Done'], default: 'Todo' },
  priority: { type: String, required: true, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  category: { type: String, default: 'General Workspace' },
  dueDate: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model<ITask>('Task', taskSchema);

// ==========================================
// ROUTE ENDPOINTS
// ==========================================

// 1. GET ALL TASKS (with limit constraints)
app.get('/tasks', async (req: Request, res: Response) => {
  try {
    const limitQuery = parseInt(req.query.limit as string) || 10;
    const tasks = await Task.find().sort({ createdAt: -1 }).limit(limitQuery);
    res.json(tasks);
  } catch (err) {
    console.error('Error fetching schemas:', err);
    res.status(500).json({ error: 'Failed to extract database entries.' });
  }
});

// 2. CREATE A NEW TASK
app.post('/tasks', async (req: Request, res: Response) => {
  try {
    const { title, description, status, priority, dueDate, category } = req.body;
    
    const newTask = new Task({
      title,
      description,
      status,
      priority,
      dueDate,
      category
    });

    await newTask.save();
    res.status(201).json(newTask);
  } catch (err: any) {
    console.error('Error creating schema entry:', err);
    res.status(400).json({ error: err.message || 'Payload rejected by backend guards.' });
  }
});

// 3. UPDATE AN EXISTING TASK
app.put('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, dueDate, category } = req.body;

    // Safe Mongoose-level Parameterization (Defends against query injection strings)
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      { title, description, status, priority, dueDate, category },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task entry matching targeted ID was not found.' });
    }

    res.json(updatedTask);
  } catch (err: any) {
    console.error('Backend Error on PUT handler:', err);
    res.status(400).json({ error: err.message || 'Failed to modify task parameters.' });
  }
});

// 4. PURGE/DELETE A TASK
app.delete('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task could not be mapped for deletion.' });
    }

    res.json({ message: 'Document purged from database successfully.', deletedTask });
  } catch (err) {
    console.error('Error on DELETE routing block:', err);
    res.status(500).json({ error: 'Failed to drop record index from engine.' });
  }
});

// ==========================================
// REJECTION WRAPPER (Global Error Framework)
// ==========================================
// Intercepts and sanitizes CSRF check failures seamlessly without crashing the process
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ error: 'Security structural integrity compromised: Invalid CSRF Token verification.' });
  }
  next(err);
});

// ==========================================
// START PIPELINE SERVER
// ==========================================
app.listen(PORT, () => {
  console.log(`🌐 TaskFlow API engine online securely at http://localhost:${PORT}`);
});