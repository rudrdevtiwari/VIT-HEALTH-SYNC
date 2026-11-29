import express from 'express';
import { protect, AuthRequest } from '../middleware/auth.ts';
import { HealthLog } from '../models/HealthLog.ts';
import { User } from '../models/User.ts';

const router = express.Router();

// Student: Apply for leave on existing active log
router.post('/apply/:logId', protect(['student']), async (req: AuthRequest, res) => {
  try {
    const { startDate, endDate, reason, attachmentName, attachmentData } = req.body;
    const log = await HealthLog.findById(req.params.logId);
    
    if (!log) return res.status(404).json({ message: 'Log not found' });
    if (log.studentId !== req.user.identifier) return res.status(403).json({ message: 'Not your log' });

    log.leaveStartDate = startDate;
    log.leaveEndDate = endDate;
    log.leaveReason = reason;
    if (attachmentName) {
      log.attachmentName = attachmentName;
      if (attachmentData) log.attachmentData = attachmentData;
      log.timeline.push({
        type: 'student_update',
        note: `Attached medical certificate: ${attachmentName}`,
        author: req.user.name
      });
    }
    log.leaveStatus = 'applied';

    await log.save();
    res.json(log);
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Student: Submit Outside Hospital Medical Certificate & Apply Leave Directly
router.post('/outside-hospital', protect(['student']), async (req: AuthRequest, res) => {
  try {
    const { 
      illness, 
      hospitalName, 
      externalDoctorName, 
      startDate, 
      endDate, 
      reason, 
      attachmentName, 
      attachmentData 
    } = req.body;

    // Fetch student profile for hostel block
    const userDoc = await User.findById(req.user.id);
    const studentBlock = userDoc?.block || 'Hostel Block 1';

    const newLog = new HealthLog({
      studentId: req.user.identifier,
      studentName: req.user.name,
      studentBlock,
      illness: illness || 'Outside Medical Treatment',
      diagnosis: `External hospital consultation at ${hospitalName || 'Private Hospital'}${externalDoctorName ? ` by Dr. ${externalDoctorName}` : ''}.`,
      prescription: 'Refer to attached external hospital prescription & discharge documents.',
      expectedDuration: 'As advised by outside physician',
      status: 'active',
      isOutsideHospital: true,
      hospitalName: hospitalName || 'Outside Hospital',
      externalDoctorName: externalDoctorName || '',
      leaveStartDate: startDate,
      leaveEndDate: endDate,
      leaveReason: reason || 'Medical treatment at outside hospital',
      attachmentName: attachmentName || 'Outside_Hospital_Certificate',
      attachmentData: attachmentData || '',
      leaveStatus: 'applied',
      timeline: [
        {
          type: 'student_update',
          note: `Uploaded outside hospital certificate from ${hospitalName || 'External Hospital'}. Awaiting campus doctor legitimacy check.`,
          author: req.user.name
        }
      ]
    });

    await newLog.save();
    res.status(201).json(newLog);
  } catch (error) {
    console.error('Outside hospital certificate submission error:', error);
    res.status(500).json({ message: 'Server error submitting outside hospital certificate' });
  }
});

// Doctor Only: Verify medical legitimacy
router.patch('/verify-doctor/:logId', protect(['doctor']), async (req: AuthRequest, res) => {
  try {
    const { action, note } = req.body; // action: 'approve' | 'reject'
    const log = await HealthLog.findById(req.params.logId);
    
    if (!log) return res.status(404).json({ message: 'Log not found' });

    if (action === 'approve') {
      log.doctorVerified = true;
      log.leaveStatus = 'doctor_verified';
      log.timeline.push({ type: 'doctor_entry', note: `Leave Verified: ${note || 'Medical legitimacy confirmed.'}`, author: req.user.name });
    } else {
      log.leaveStatus = 'rejected';
      log.rejectionReason = note;
      log.timeline.push({ type: 'doctor_entry', note: `Leave Rejected: ${note}`, author: req.user.name });
    }

    await log.save();
    res.json(log);
  } catch (error) {
    console.error('Verify leave error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Faculty Only: Grant final leave approval
router.patch('/approve-proctor/:logId', protect(['faculty']), async (req: AuthRequest, res) => {
  try {
    const { action, note } = req.body;
    const log = await HealthLog.findById(req.params.logId);
    
    if (!log) return res.status(404).json({ message: 'Log not found' });
    if (!log.doctorVerified && action === 'approve') {
      return res.status(400).json({ message: 'Cannot approve: Doctor has not verified this leave yet.' });
    }

    if (action === 'approve') {
      log.proctorApproved = true;
      log.leaveStatus = 'proctor_approved';
      log.timeline.push({ type: 'doctor_entry', note: `Leave Approved by Proctor: ${note || 'Academic leave granted.'}`, author: req.user.name });
    } else {
      log.leaveStatus = 'rejected';
      log.rejectionReason = note;
      log.timeline.push({ type: 'doctor_entry', note: `Leave Rejected by Proctor: ${note}`, author: req.user.name });
    }

    await log.save();
    res.json(log);
  } catch (error) {
    console.error('Approve leave error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Public Gate Pass Verification (No login required - for hostel security scanner)
router.get('/verify-pass/:id', async (req, res) => {
  try {
    const log = await HealthLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ valid: false, message: 'Invalid or forged medical pass ID. Record does not exist.' });
    }

    const isAuthorized = log.leaveStatus === 'proctor_approved';

    res.json({
      valid: true,
      isAuthorized,
      passId: log._id,
      studentName: log.studentName,
      studentId: log.studentId,
      studentBlock: log.studentBlock,
      illness: log.illness,
      leaveStartDate: log.leaveStartDate,
      leaveEndDate: log.leaveEndDate,
      leaveStatus: log.leaveStatus,
      doctorVerified: log.doctorVerified,
      proctorApproved: log.proctorApproved,
      doctorNote: log.timeline?.find((t: any) => t.type === 'doctor_entry' && t.note.includes('Leave Verified'))?.note,
      proctorNote: log.timeline?.find((t: any) => t.type === 'doctor_entry' && t.note.includes('Leave Approved'))?.note,
      issuedAt: log.createdAt
    });
  } catch (error) {
    console.error('Verify pass error:', error);
    res.status(500).json({ valid: false, message: 'Server verification error' });
  }
});

export default router;
