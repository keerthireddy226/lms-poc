const prisma = require('../utils/prisma');

const getCourses = async (req, res) => {
  try {
    const { search } = req.query;
    const where = search
      ? { name: { contains: search, mode: 'insensitive' } }
      : {};

    const courses = await prisma.course.findMany({
      where,
      include: {
        _count: { select: { resources: true, courseAssignments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      courses.map((c) => ({
        ...c,
        resourcesCount: c._count.resources,
        assignmentsCount: c._count.courseAssignments,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createCourse = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) {
      return res.status(400).json({ message: 'Name and description are required' });
    }
    const course = await prisma.course.create({ data: { name, description } });
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const course = await prisma.course.update({
      where: { id: parseInt(id) },
      data: { name, description },
    });
    res.json(course);
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Course not found' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.course.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Course deleted' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Course not found' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getCourses, createCourse, updateCourse, deleteCourse };
