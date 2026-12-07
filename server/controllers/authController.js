import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prismaClient.js';
import { randomUUID } from 'node:crypto';
import { SESSION_MS, cookieOptions, jwtSecret } from '../authConfig.js';
import { registrationError, normalizeEmail, validEmail } from '../authValidation.js';

export const register = async (req, res) => {
  try {
    const error = registrationError(req.body);
    if (error) return res.status(400).json({ message: error });
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Такий email вже зареєстровано.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
      },
    });

    res.status(201).json({ message: 'Користувача успішно зареєстровано.', userId: newUser.id });
  } catch (error) {
    if (error.code === 'P2002')
      return res.status(400).json({ message: 'Такий email вже зареєстровано.' });
    console.error('Помилка реєстрації:', error.code || error.name);
    res.status(500).json({ message: 'Внутрішня помилка сервера при реєстрації.' });
  }
};

export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    if (
      !validEmail(email) ||
      typeof password !== 'string' ||
      !password ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({ message: 'Невірні облікові дані.' });
    }

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (!user) {
      return res.status(400).json({ message: 'Невірні облікові дані.' });
    }

    if (user.lockUntil && new Date(user.lockUntil) > new Date()) {
      const minutesLeft = Math.ceil((new Date(user.lockUntil) - new Date()) / (1000 * 60));
      return res.status(403).json({
        message: `Обліковий запис тимчасово заблоковано через 5 невдалих спроб. Спробуйте через ${minutesLeft} хв.`,
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      const updatedAttempts = user.failedAttempts + 1;
      let lockUntil = null;

      if (updatedAttempts >= 5) {
        lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts: updatedAttempts >= 5 ? 0 : updatedAttempts,
          lockUntil: lockUntil,
        },
      });

      const attemptsLeft = 5 - updatedAttempts;
      if (updatedAttempts >= 5) {
        return res.status(403).json({
          message: 'Перевищено ліміт спроб. Обліковий запис заблоковано на 15 хвилин.',
        });
      }

      return res.status(400).json({
        message: `Невірні облікові дані. Залишилось спроб: ${attemptsLeft}`,
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { failedAttempts: 0, lockUntil: null },
    });

    const sessionId = randomUUID();
    const token = jwt.sign({ userId: user.id, email: user.email }, jwtSecret(), {
      expiresIn: '24h',
      jwtid: sessionId,
      algorithm: 'HS256',
    });
    await prisma.$transaction([
      prisma.session.deleteMany({ where: { userId: user.id, expiresAt: { lte: new Date() } } }),
      prisma.session.create({
        data: { id: sessionId, userId: user.id, expiresAt: new Date(Date.now() + SESSION_MS) },
      }),
    ]);
    res.cookie('token', token, { ...cookieOptions(), maxAge: SESSION_MS });

    res.json({
      message: 'Успішна авторизація.',
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    console.error('Помилка авторизації:', error);
    res.status(500).json({ message: 'Внутрішня помилка сервера при авторизації.' });
  }
};

export const logout = async (req, res) => {
  try {
    let payload;
    try {
      payload = jwt.verify(req.cookies?.token || '', jwtSecret(), { algorithms: ['HS256'] });
    } catch {}
    if (
      payload &&
      typeof payload === 'object' &&
      typeof payload.jti === 'string' &&
      Number.isInteger(payload.userId)
    ) {
      await prisma.session.deleteMany({ where: { id: payload.jti, userId: payload.userId } });
    }
    res.clearCookie('token', cookieOptions());
    res.json({ message: 'Успішний вихід із системи.' });
  } catch {
    res.status(503).json({ message: 'Не вдалося завершити сесію. Спробуйте вийти ще раз.' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, createdAt: true },
    });
    if (!user) {
      return res.status(404).json({ message: 'Користувача не знайдено.' });
    }
    res.json({ user });
  } catch {
    res.status(500).json({ message: 'Помилка отримання профілю.' });
  }
};
