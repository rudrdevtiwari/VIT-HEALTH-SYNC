import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.ts';
import { HealthLog } from '../models/HealthLog.ts';
import { protect, AuthRequest } from '../middleware/auth.ts';

const router = express.Router();

// All routes here require the 'admin' role
router.use(protect(['admin']));

// ─── STATS ───────────────────────────────────────────────────────────────────
router.get('/stats', async (req: AuthRequest, res) => {
  try {
    const [totalStudents, totalDoctors, totalFaculty, totalParents, totalLogs, activeCases, approvedLeaves] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'faculty' }),
      User.countDocuments({ role: 'parent' }),
      HealthLog.countDocuments(),
      HealthLog.countDocuments({ status: 'active' }),
      HealthLog.countDocuments({ leaveStatus: 'proctor_approved' })
    ]);

    res.json({
      totalStudents,
      totalDoctors,
      totalFaculty,
      totalParents,
      totalLogs,
      activeCases,
      approvedLeaves
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── USER MANAGEMENT ─────────────────────────────────────────────────────────

// Get all users with optional filtering
router.get('/users', async (req: AuthRequest, res) => {
  try {
    const { role, search } = req.query;
    let query: any = {};

    if (role && role !== 'all') {
      query.role = role;
    }

    if (search) {
      const s = String(search).trim();
      query.$or = [
        { name: { $regex: s, $options: 'i' } },
        { regNo: { $regex: s, $options: 'i' } },
        { empId: { $regex: s, $options: 'i' } },
        { email: { $regex: s, $options: 'i' } },
        { block: { $regex: s, $options: 'i' } }
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new user (any role)
router.post('/users', async (req: AuthRequest, res) => {
  try {
    const { name, role, password, regNo, block, dob, assignedProctor, empId, email, linkedStudent } = req.body;

    if (!name || !role || !password) {
      return res.status(400).json({ message: 'Name, role, and password are required' });
    }

    // Check unique constraints
    if (role === 'student' && regNo) {
      const existing = await User.findOne({ regNo });
      if (existing) return res.status(400).json({ message: `Registration number ${regNo} already exists` });
    }
    if ((role === 'doctor' || role === 'faculty' || role === 'admin') && empId) {
      const existing = await User.findOne({ empId });
      if (existing) return res.status(400).json({ message: `Employee ID ${empId} already exists` });
    }
    if (email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: `Email ${email} already exists` });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      role,
      password: hashedPassword,
      regNo: role === 'student' ? regNo : undefined,
      block: role === 'student' ? block : undefined,
      dob: role === 'student' ? dob : undefined,
      assignedProctor: role === 'student' ? assignedProctor : undefined,
      empId: (role === 'doctor' || role === 'faculty' || role === 'admin') ? empId : undefined,
      email: (role === 'parent' || role === 'admin') ? email : undefined,
      linkedStudent: role === 'parent' ? linkedStudent : undefined
    });

    await newUser.save();
    const result = newUser.toObject();
    delete (result as any).password;
    res.status(201).json(result);
  } catch (error: any) {
    console.error('Admin create user error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Update an existing user
router.put('/users/:id', async (req: AuthRequest, res) => {
  try {
    const { name, role, password, regNo, block, dob, assignedProctor, empId, email, linkedStudent } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (role) user.role = role;
    if (regNo !== undefined) user.regNo = regNo;
    if (block !== undefined) user.block = block;
    if (dob !== undefined) user.dob = dob;
    if (assignedProctor !== undefined) user.assignedProctor = assignedProctor;
    if (empId !== undefined) user.empId = empId;
    if (email !== undefined) user.email = email;
    if (linkedStudent !== undefined) user.linkedStudent = linkedStudent;

    if (password && password.trim().length > 0) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    const result = user.toObject();
    delete (result as any).password;
    res.json(result);
  } catch (error: any) {
    console.error('Admin update user error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Delete a user
router.delete('/users/:id', async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Prevent deleting oneself
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own active admin account' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── HEALTH LOGS & LEAVES MANAGEMENT ─────────────────────────────────────────

// Get all health logs across the university
router.get('/logs', async (req: AuthRequest, res) => {
  try {
    const logs = await HealthLog.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    console.error('Admin get logs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a health log / leave status
router.put('/logs/:id', async (req: AuthRequest, res) => {
  try {
    const { status, leaveStatus, diagnosis, prescription, illness, leaveReason } = req.body;
    const log = await HealthLog.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Log not found' });

    if (status) log.status = status;
    if (leaveStatus) {
      log.leaveStatus = leaveStatus;
      if (leaveStatus === 'doctor_verified') log.doctorVerified = true;
      if (leaveStatus === 'proctor_approved') {
        log.doctorVerified = true;
        log.proctorApproved = true;
      }
      log.timeline.push({
        type: 'doctor_entry',
        note: `Status updated by Admin to: ${leaveStatus}`,
        author: req.user.name || 'System Administrator'
      });
    }
    if (diagnosis) log.diagnosis = diagnosis;
    if (prescription) log.prescription = prescription;
    if (illness) log.illness = illness;
    if (leaveReason) log.leaveReason = leaveReason;

    await log.save();
    res.json(log);
  } catch (error) {
    console.error('Admin update log error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a health log
router.delete('/logs/:id', async (req: AuthRequest, res) => {
  try {
    const log = await HealthLog.findByIdAndDelete(req.params.id);
    if (!log) return res.status(404).json({ message: 'Log not found' });
    res.json({ message: 'Log deleted successfully' });
  } catch (error) {
    console.error('Admin delete log error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
