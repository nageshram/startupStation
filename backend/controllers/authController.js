import User from '../models/user.js';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../utils/sendEmail.js';

const getJwtSecret = () => process.env.JWT_SECRET;
const getJwtRefreshSecret = () => process.env.JWT_REFRESH_SECRET;

const isSecureRequest = (req) => {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim() === 'https';
  }
  return Boolean(req.secure || process.env.NODE_ENV === 'production');
};

const getCookieOptions = (req, maxAge) => {
  const secure = isSecureRequest(req);
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'None' : 'Lax',
    ...(maxAge !== undefined ? { maxAge } : {}),
  };
};

const generateAccessToken = (user) => {
  const secret = getJwtSecret();
  if (!secret) throw new Error('JWT_SECRET is not configured');
  return jwt.sign(
    { id: user._id, username: user.username, role: user.designation },
    secret,
    { expiresIn: '2h' }
  );
};

const generateRefreshToken = (user) => {
  const secret = getJwtRefreshSecret();
  if (!secret) throw new Error('JWT_REFRESH_SECRET is not configured');
  return jwt.sign(
    { id: user._id, username: user.username, role: user.designation },
    secret,
    { expiresIn: '7d' }
  );
};

export const signup = async (req, res) => {
  try {
    const user = new User(req.body);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();
    const accessToken = generateAccessToken(user);

    res
      .cookie('accessToken', accessToken, getCookieOptions(req, 60 * 60 * 1000))
      .cookie('refreshToken', refreshToken, getCookieOptions(req, 7 * 24 * 60 * 60 * 1000))
      .status(200)
      .json({ message: 'Signup Successful!', user: user.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }
    res.status(400).json({ message: 'Signup failed', error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials password not Matched' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();

    return res
      .cookie('accessToken', accessToken, getCookieOptions(req, 60 * 60 * 1000))
      .cookie('refreshToken', refreshToken, getCookieOptions(req, 7 * 24 * 60 * 60 * 1000))
      .status(200)
      .json({ message: 'Login Successful', user: user.toJSON() });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

// Receive refresh token to allocate new access token
export const refreshToken = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ message: 'Refresh token missing' });

  try {
    const decoded = jwt.verify(token, getJwtRefreshSecret());
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = newRefreshToken;
    await user.save();

    return res
      .cookie('accessToken', newAccessToken, getCookieOptions(req, 60 * 60 * 1000))
      .cookie('refreshToken', newRefreshToken, getCookieOptions(req, 7 * 24 * 60 * 60 * 1000))
      .status(200)
      .json({ message: 'Refresh Token Renewed' });
  } catch {
    return res.status(403).json({ message: 'Token expired or invalid' });
  }
};

export const logout = async (req, res) => {
  try {
    if (req.user?.id) {
      const user = await User.findById(req.user.id);
      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }
    const opts = getCookieOptions(req);
    return res
      .clearCookie('accessToken', opts)
      .clearCookie('refreshToken', opts)
      .status(200)
      .json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    return res.status(500).json({ message: 'Logout failed' });
  }
};

// Generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// 1. SEND OTP
export const sendOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const otp = generateOtp();
    user.otpCode = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 min validity
    await user.save();

    const message = `
      <h2>Password Reset OTP</h2>
      <p>Your OTP code is: <strong>${otp}</strong></p>
      <p>This OTP will expire in 10 minutes.</p>
    `;

    await sendEmail(user.email, 'Startup stn - Your OTP for Password Reset', message);

    res.status(200).json({ message: 'OTP sent to your email' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
};

export const resetPasswordWithOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const user = await User.findOne({
      email,
      otpCode: otp,
      otpExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.password = newPassword;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to reset password' });
  }
};

export const loginStatus = async (req, res) => {
  res.json({ loggedIn: true, user: req.user });
};
