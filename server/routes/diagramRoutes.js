import express from 'express';
import {
  getUserDiagrams,
  getDiagramById,
  createDiagram,
  updateDiagram,
  deleteDiagram,
} from '../controllers/diagramController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.param('id', (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
    return res.status(400).json({ message: 'Некоректний номер діаграми.' });
  }
  next();
});

const validateDiagram = (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ message: 'Необхідно передати дані діаграми.' });
  }
  const creating = req.method === 'POST';
  if (creating || Object.hasOwn(body, 'title')) {
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 200) {
      return res
        .status(400)
        .json({ message: 'Назва діаграми повинна містити від 1 до 200 символів.' });
    }
    body.title = body.title.trim();
  }
  if (
    (creating || Object.hasOwn(body, 'type')) &&
    !['CLASS', 'USE_CASE', 'SEQUENCE', 'ACTIVITY'].includes(body.type)
  ) {
    return res.status(400).json({ message: 'Оберіть підтримуваний тип діаграми.' });
  }
  if (creating || Object.hasOwn(body, 'data')) {
    if (
      !body.data ||
      typeof body.data !== 'object' ||
      !Array.isArray(body.data.nodes) ||
      !Array.isArray(body.data.connections)
    ) {
      return res
        .status(400)
        .json({ message: 'Дані діаграми повинні містити списки елементів і зв’язків.' });
    }
  }
  next();
};

router.get('/', getUserDiagrams);
router.get('/:id', getDiagramById);
router.post('/', validateDiagram, createDiagram);
router.put('/:id', validateDiagram, updateDiagram);
router.delete('/:id', deleteDiagram);

export default router;
