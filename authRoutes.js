// src/routes/authRoutes.js
const express = require('express');
const passport = require('passport');
const { 
  register, 
  login, 
  logout, 
  googleCallback,
  getMe 
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Public routes with rate limiting
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

// Google OAuth routes
router.get('/google', passport.authenticate('google', { 
  scope: ['profile', 'email'] 
}));

router.get('/google/callback', 
  passport.authenticate('google', { 
    failureRedirect: '/login',
    session: false 
  }),
  googleCallback
);

// Protected routes
router.get('/logout', verifyToken, logout);
router.get('/me', verifyToken, getMe);

module.exports = router;