import express from 'express';
import {
  applyTimeOff,
  getMyRequests,
  getAllRequests,
  handleRequestAction,
} from '../controllers/timeOffController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/apply', upload.single('attachment'), applyTimeOff);
router.get('/my-requests', getMyRequests);
router.get('/all', requireAdmin, getAllRequests);
router.put('/:id/action', requireAdmin, handleRequestAction);

export default router;
