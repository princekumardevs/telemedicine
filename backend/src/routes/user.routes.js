import { Router } from 'express';
import { getMyProfile, updateMyProfile } from '../controllers/user.controller.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/me', authenticate, getMyProfile);
router.patch('/me', authenticate, updateMyProfile);

export default router;