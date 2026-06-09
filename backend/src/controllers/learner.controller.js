const prisma = require('../utils/prisma');

const getLearners = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      role: 'learner',
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [learners, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          _count: {
            select: { courseAssignments: true, resourceAssignments: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      learners: learners.map((l) => ({
        ...l,
        assignedCoursesCount: l._count.courseAssignments,
        assignedResourcesCount: l._count.resourceAssignments,
      })),
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const assignments = await prisma.courseAssignment.findMany({
      where: { userId },
      include: {
        course: {
          include: { _count: { select: { resources: true } } },
        },
      },
      orderBy: { assignedAt: 'desc' },
    });

    res.json(
      assignments.map((a) => ({
        assignmentId: a.id,
        assignedAt: a.assignedAt,
        plan: a.plan,
        ...a.course,
        resourcesCount: a.course._count.resources,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyResources = async (req, res) => {
  try {
    const userId = req.user.id;
    const { search, courseId } = req.query;

    const where = { userId };
    if (search || courseId) {
      where.resource = {};
      if (search) where.resource.name = { contains: search, mode: 'insensitive' };
      if (courseId) where.resource.courseId = parseInt(courseId);
    }

    const assignments = await prisma.resourceAssignment.findMany({
      where,
      include: {
        resource: {
          include: { course: { select: { id: true, name: true } } },
        },
      },
      orderBy: { assignedAt: 'desc' },
    });

    res.json(
      assignments.map((a) => ({
        assignmentId: a.id,
        assignedAt: a.assignedAt,
        ...a.resource,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getLearners, getMyCourses, getMyResources };
