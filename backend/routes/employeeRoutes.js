import express from 'express';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateProfile,
  updateSalaryInfo,
} from '../controllers/employeeController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getEmployees);
router.post('/', requireAdmin, createEmployee);
router.get('/:id', getEmployeeById);
router.put('/:id/profile', upload.single('profilePicture'), updateProfile);
router.put('/:id/salary', requireAdmin, updateSalaryInfo);

export default router;
