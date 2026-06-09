const prisma = require('../utils/prisma');

const adminDashboard = async (req, res) => {
  try {
    const [
      totalLearners,
      totalCourses,
      totalResources,
      totalAssignments,
      recentCourses,
      recentLearners,
      recentResourceAssignments,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'learner' } }),
      prisma.course.count(),
      prisma.resource.count(),
      prisma.resourceAssignment.count(),
      prisma.course.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { resources: true } } },
      }),
      prisma.user.findMany({
        where: { role: 'learner' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, name: true, email: true, createdAt: true,
          _count: { select: { courseAssignments: true, resourceAssignments: true } },
        },
      }),
      prisma.resourceAssignment.findMany({
        take: 5,
        orderBy: { assignedAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          resource: {
            select: { name: true, course: { select: { name: true } } },
          },
        },
      }),
    ]);

    res.json({
      stats: { totalLearners, totalCourses, totalResources, totalAssignments },
      recentCourses: recentCourses.map((c) => ({ ...c, resourcesCount: c._count.resources })),
      recentLearners: recentLearners.map((l) => ({
        ...l,
        assignedCoursesCount: l._count.courseAssignments,
        assignedResourcesCount: l._count.resourceAssignments,
      })),
      recentResourceAssignments,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const learnerDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const [assignedCoursesCount, assignedResourcesCount, recentCourses, recentResources] =
      await Promise.all([
        prisma.courseAssignment.count({ where: { userId } }),
        prisma.resourceAssignment.count({ where: { userId } }),
        prisma.courseAssignment.findMany({
          where: { userId },
          take: 5,
          orderBy: { assignedAt: 'desc' },
          include: {
            course: {
              include: { _count: { select: { resources: true } } },
            },
          },
        }),
        prisma.resourceAssignment.findMany({
          where: { userId },
          take: 5,
          orderBy: { assignedAt: 'desc' },
          include: {
            resource: {
              include: { course: { select: { name: true } } },
            },
          },
        }),
      ]);

    res.json({
      stats: { assignedCoursesCount, assignedResourcesCount },
      recentCourses: recentCourses.map((ca) => ({
        ...ca.course,
        resourcesCount: ca.course._count.resources,
        assignedAt: ca.assignedAt,
      })),
      recentResources: recentResources.map((ra) => ({
        ...ra.resource,
        assignedAt: ra.assignedAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { adminDashboard, learnerDashboard };
