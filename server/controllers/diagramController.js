import prisma from '../prismaClient.js';
import { diagramDataError } from '../utils/diagramValidation.js';

export const getUserDiagrams = async (req, res) => {
  try {
    const userId = req.user.userId;
    const diagrams = await prisma.diagram.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        type: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json(diagrams);
  } catch (error) {
    console.error('Помилка отримання діаграм:', error);
    res.status(500).json({ message: 'Помилка при отриманні списку діаграм.' });
  }
};

export const getDiagramById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const diagram = await prisma.diagram.findFirst({
      where: { id: parseInt(id, 10), userId },
    });

    if (!diagram) {
      return res.status(404).json({ message: 'Діаграму не знайдено.' });
    }

    res.json(diagram);
  } catch (error) {
    console.error('Помилка отримання діаграми:', error);
    res.status(500).json({ message: 'Помилка при отриманні діаграми.' });
  }
};

export const createDiagram = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, type, data } = req.body;

    if (!title || !type || !data) {
      return res.status(400).json({ message: 'Необхідно вказати назву, тип та дані діаграми.' });
    }

    const validationError = diagramDataError(data, type);
    if (validationError) return res.status(400).json({ message: validationError });

    const newDiagram = await prisma.diagram.create({
      data: {
        title,
        type,
        data,
        userId,
      },
    });

    res.status(201).json(newDiagram);
  } catch (error) {
    console.error('Помилка створення діаграми:', error);
    res.status(500).json({ message: 'Помилка при збереженні нової діаграми.' });
  }
};

export const updateDiagram = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { title, type, data } = req.body;

    const existingDiagram = await prisma.diagram.findFirst({
      where: { id: parseInt(id, 10), userId },
    });

    if (!existingDiagram) {
      return res.status(404).json({ message: 'Діаграму не знайдено або доступ заборонено.' });
    }

    const validationError = diagramDataError(
      data ?? existingDiagram.data,
      type ?? existingDiagram.type,
    );
    if (validationError) return res.status(400).json({ message: validationError });

    const expected = req.body.expectedUpdatedAt;
    if (expected === undefined || expected === null)
      return res.status(428).json({
        code: 'VERSION_REQUIRED',
        message:
          'Відсутня версія діаграми. Відкрийте серверну версію або збережіть свою роботу окремою копією.',
      });
    if (
      typeof expected !== 'string' ||
      !Number.isFinite(Date.parse(expected)) ||
      new Date(expected).toISOString() !== expected
    )
      return res.status(400).json({ message: 'Некоректна версія діаграми.' });
    const version = new Date(expected);

    const updatedDiagram = await prisma.$transaction(async (tx) => {
      const result = await tx.diagram.updateMany({
        where: { id: existingDiagram.id, userId, updatedAt: version },
        data: {
          ...(title && { title }),
          ...(type && { type }),
          ...(data && { data }),
          updatedAt: new Date(Math.max(Date.now(), existingDiagram.updatedAt.getTime() + 1)),
        },
      });
      return result.count === 1
        ? tx.diagram.findFirst({ where: { id: existingDiagram.id, userId } })
        : null;
    });
    if (!updatedDiagram)
      return res.status(409).json({
        code: 'VERSION_CONFLICT',
        message:
          'Діаграму вже змінено або видалено в іншій вкладці. Ваші зміни залишилися в редакторі. Збережіть їх окремою копією або відкрийте серверну версію.',
      });

    res.json(updatedDiagram);
  } catch (error) {
    console.error('Помилка оновлення діаграми:', error);
    res.status(500).json({ message: 'Помилка при оновленні діаграми.' });
  }
};

export const deleteDiagram = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const existingDiagram = await prisma.diagram.findFirst({
      where: { id: parseInt(id, 10), userId },
    });

    if (!existingDiagram) {
      return res.status(404).json({ message: 'Діаграму не знайдено або доступ заборонено.' });
    }

    await prisma.diagram.delete({
      where: { id: parseInt(id, 10) },
    });

    res.json({ message: 'Діаграму успішно видалено.' });
  } catch (error) {
    console.error('Помилка видалення діаграми:', error);
    res.status(500).json({ message: 'Помилка при видаленні діаграми.' });
  }
};
