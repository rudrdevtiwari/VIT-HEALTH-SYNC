import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.ts';
import { protect, AuthRequest } from '../middleware/auth.ts';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_for_dev';

// Standard login (student, doctor, faculty, admin)
router.post('/login', async (req, res) => {
  try {
    const { identifier, password, role } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Identifier and password are required' });
    }

    const cleanId = String(identifier).trim();
    // Escape special regex characters in the identifier
    const escapedId = cleanId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const idRegex = new RegExp(`^${escapedId}$`, 'i');

    let query: any = { role };
    if (role === 'student') query.regNo = { $regex: idRegex };
    else if (role === 'doctor' || role === 'faculty') query.empId = { $regex: idRegex };
    else if (role === 'parent') query.email = { $regex: idRegex };
    else if (role === 'admin') query.$or = [{ empId: { $regex: idRegex } }, { email: { $regex: idRegex } }, { name: { $regex: idRegex } }];

    const user = await User.findOne(query);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Canonical identifier from the database record
    const canonicalId = user.regNo || user.empId || user.email || user.name || cleanId;

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name, identifier: canonicalId },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token, user: { id: user._id, name: user.name, role: user.role, identifier: canonicalId } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Parent login: requires Student Reg No + Parent Email + Student DOB (Case-Insensitive)
router.post('/parent-login', async (req, res) => {
  try {
    const { regNo, email, dob } = req.body; // dob as YYYY-MM-DD

    if (!regNo || !email || !dob) {
      return res.status(400).json({ message: 'Reg No, Email, and Student DOB are required.' });
    }

    const cleanRegNo = String(regNo).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const cleanEmail = String(email).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regRegex = new RegExp(`^${cleanRegNo}$`, 'i');
    const emailRegex = new RegExp(`^${cleanEmail}$`, 'i');

    // Find the student by case-insensitive Reg No and check DOB
    const student = await User.findOne({ role: 'student', regNo: { $regex: regRegex } });
    if (!student) {
      return res.status(401).json({ message: 'No student found with this Registration Number.' });
    }
    if (student.dob !== dob) {
      return res.status(401).json({ message: 'Student Date of Birth does not match.' });
    }

    // Find the parent record by case-insensitive email and linked student
    const parent = await User.findOne({
      role: 'parent',
      email: { $regex: emailRegex },
      linkedStudent: { $regex: regRegex }
    });

    if (!parent) {
      return res.status(401).json({ message: 'Parent email is not registered for this student.' });
    }

    const token = jwt.sign(
      { id: parent._id, role: 'parent', name: parent.name, identifier: parent.email, linkedStudent: student.regNo },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: parent._id,
        name: parent.name,
        role: 'parent',
        identifier: parent.email,
        linkedStudent: student.regNo,
        studentName: student.name
      }
    });
  } catch (error) {
    console.error('Parent login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor/Admin: Look up a student by Registration Number for auto-fill (Case-Insensitive)
router.get('/student/:regNo', protect(['doctor', 'admin']), async (req: AuthRequest, res) => {
  try {
    const cleanReg = String(req.params.regNo).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const student = await User.findOne({
      role: 'student',
      regNo: { $regex: new RegExp(`^${cleanReg}$`, 'i') }
    });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ name: student.name, regNo: student.regNo, block: student.block || 'Unknown' });
  } catch (error) {
    console.error('Student lookup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
