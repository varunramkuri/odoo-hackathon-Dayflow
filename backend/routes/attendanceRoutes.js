import express from 'express';
import {
  checkIn,
  checkOut,
  getTodayStatus,
  getAttendanceForDay,
  getMyMonthlyAttendance,
} from '../controllers/attendanceController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/checkin', checkIn);
router.post('/checkout', checkOut);
router.get('/today-status', getTodayStatus);
router.get('/day', requireAdmin, getAttendanceForDay);
router.get('/my-monthly', getMyMonthlyAttendance);

export default router;
