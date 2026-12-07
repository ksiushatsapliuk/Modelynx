import jwt from 'jsonwebtoken';
import prisma from '../prismaClient.js';
import { jwtSecret } from '../authConfig.js';

export const authenticateToken = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: 'Доступ заборонено. Сесія відсутня.' });
  let verified;
  try {
    verified = jwt.verify(token, jwtSecret(), { algorithms: ['HS256'] });
    if (
      typeof verified !== 'object' ||
      !Number.isInteger(verified.userId) ||
      typeof verified.jti !== 'string' ||
      !Number.isFinite(verified.exp)
    )
      throw new Error('Missing session');
  } catch {
    return res
      .status(401)
      .json({ message: 'Сесію завершено або її термін минув. Увійдіть знову.' });
  }
  try {
    const session = await prisma.session.findUnique({ where: { id: verified.jti } });
    if (!session || session.userId !== verified.userId || session.expiresAt <= new Date()) {
      return res
        .status(401)
        .json({ message: 'Сесію завершено або її термін минув. Увійдіть знову.' });
    }
    req.user = verified;
    next();
  } catch {
    res.status(503).json({ message: 'Не вдалося перевірити сесію. Спробуйте ще раз.' });
  }
};
