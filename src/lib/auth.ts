import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { connectDB } from './mongodb';
import { User, IUser } from './models';

const SECRET_KEY = process.env.SECRET_KEY || 'your-super-secret-key';

export interface AccessTokenPayload {
  sub: string;
  userId?: string;
  exp?: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 8);
}

export async function verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export function createAccessToken(data: { sub: string; userId?: string }): string {
  // 100 years persistent session matching legacy FastAPI backend
  return jwt.sign(data, SECRET_KEY, {
    algorithm: 'HS256',
    expiresIn: '36500d',
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET_KEY, { algorithms: ['HS256'] }) as AccessTokenPayload;
    if (!decoded || !decoded.sub) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function createPasswordResetToken(email: string): string {
  return jwt.sign({ sub: email, type: 'reset' }, SECRET_KEY, {
    algorithm: 'HS256',
    expiresIn: '15m',
  });
}

export function verifyPasswordResetToken(token: string): string | null {
  try {
    const decoded = jwt.verify(token, SECRET_KEY, { algorithms: ['HS256'] }) as {
      sub?: string;
      type?: string;
    };
    if (decoded.type !== 'reset' || !decoded.sub) return null;
    return decoded.sub;
  } catch {
    return null;
  }
}

export function createCaptchaChallenge(): { question: string; token: string } {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  const question = `${a} + ${b} = ?`;
  const token = jwt.sign({ answer: String(a + b), type: 'captcha' }, SECRET_KEY, {
    algorithm: 'HS256',
    expiresIn: '10m',
  });
  return { question, token };
}

export function verifyCaptchaChallenge(token: string, answer: string): boolean {
  try {
    const decoded = jwt.verify(token, SECRET_KEY, { algorithms: ['HS256'] }) as {
      answer?: string;
      type?: string;
    };
    return decoded.type === 'captcha' && decoded.answer === answer.trim();
  } catch {
    return false;
  }
}

export function extractBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
    return parts[1];
  }
  return null;
}

export async function getCurrentUser(req: NextRequest): Promise<IUser | null> {
  const token = extractBearerToken(req);
  if (!token) return null;
  const payload = verifyAccessToken(token);
  if (!payload) return null;

  await connectDB();
  const user = await User.findOne({ username: payload.sub });
  if (!user) return null;
  return user;
}

export async function getCurrentActiveUser(req: NextRequest): Promise<{ user: IUser | null; error?: string; status?: number }> {
  const user = await getCurrentUser(req);
  if (!user) {
    return { user: null, error: 'Could not validate credentials', status: 401 };
  }
  if (!user.is_active) {
    return { user: null, error: 'Inactive user', status: 400 };
  }
  return { user };
}

export async function getCurrentAdminUser(req: NextRequest): Promise<{ user: IUser | null; error?: string; status?: number }> {
  const result = await getCurrentActiveUser(req);
  if (!result.user) return result;
  if (!result.user.is_superuser) {
    return { user: null, error: "The user doesn't have enough privileges", status: 403 };
  }
  return { user: result.user };
}
