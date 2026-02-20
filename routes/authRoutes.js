import { Router } from 'express';
import { register, login, activateAccount, forgotPassword, resetPassword, getProfile, updateProfilePicture } from '../controllers/authController.js';
import { userUpload, uploadProfilePicture } from '../middleware/upload.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', userUpload.single('profilePicture'), register);

router.post('/login', login);

router.get('/activate', activateAccount);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/profile',authenticate, getProfile);
router.put('/profile/picture',authenticate,uploadProfilePicture.single('profilePicture'),updateProfilePicture);

export default router;