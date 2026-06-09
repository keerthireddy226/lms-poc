const prisma = require('../utils/prisma');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.ppt', '.pptx', '.doc', '.docx', '.xls', '.xlsx', '.zip'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
  limits: { fileSize: 50 * 1024 * 1024 },
}).single('file');

const getResources = async (req, res) => {
  try {
    const { search, courseId, plan, userId } = req.query;

    const where = {};
    if (search) where.name = { contains: search, mode: 'insensitive' };
    if (courseId) where.courseId = parseInt(courseId);
    if (plan) where.plan = plan;
    if (userId) {
      where.resourceAssignments = { some: { userId: parseInt(userId) } };
    }

    const resources = await prisma.resource.findMany({
      where,
      include: {
        course: { select: { id: true, name: true } },
        _count: { select: { resourceAssignments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      resources.map((r) => ({
        ...r,
        assignedUsersCount: r._count.resourceAssignments,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createResource = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });

    try {
      const { name, courseId, plan, fileType } = req.body;
      if (!name || !courseId || !plan || !fileType) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      const fileUrl = req.file ? `/uploads/${req.file.filename}` : `/uploads/mock-${Date.now()}.pdf`;

      const resource = await prisma.resource.create({
        data: {
          name,
          fileType,
          fileUrl,
          plan,
          courseId: parseInt(courseId),
        },
        include: { course: { select: { id: true, name: true } } },
      });

      res.status(201).json(resource);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  });
};

const updateResource = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });

    try {
      const { id } = req.params;
      const { name, courseId, plan, fileType } = req.body;

      const data = {};
      if (name) data.name = name;
      if (courseId) data.courseId = parseInt(courseId);
      if (plan) data.plan = plan;
      if (fileType) data.fileType = fileType;
      if (req.file) data.fileUrl = `/uploads/${req.file.filename}`;

      const resource = await prisma.resource.update({
        where: { id: parseInt(id) },
        data,
        include: { course: { select: { id: true, name: true } } },
      });

      res.json(resource);
    } catch (err) {
      if (err.code === 'P2025') return res.status(404).json({ message: 'Resource not found' });
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  });
};

const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.resource.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Resource not found' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getResources, createResource, updateResource, deleteResource };
