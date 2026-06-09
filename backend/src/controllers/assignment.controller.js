const prisma = require('../utils/prisma');

const PLAN_TIERS = {
  NoPlan: ['NoPlan'],
  Bronze: ['NoPlan', 'Bronze'],
  Silver: ['NoPlan', 'Bronze', 'Silver'],
  Gold:   ['NoPlan', 'Bronze', 'Silver', 'Gold'],
};

const assignCourse = async (req, res) => {
  try {
    const { courseId, userIds, plan = 'Gold' } = req.body;
    if (!courseId || !userIds?.length) {
      return res.status(400).json({ message: 'courseId and userIds are required' });
    }

    const tiers = PLAN_TIERS[plan] || PLAN_TIERS.Gold;
    const resources = await prisma.resource.findMany({
      where: { courseId: parseInt(courseId), plan: { in: tiers } },
    });

    const resourceAssignments = [];
    for (const userId of userIds) {
      for (const resource of resources) {
        resourceAssignments.push({ userId: parseInt(userId), resourceId: resource.id });
      }
    }

    for (const userId of userIds) {
      await prisma.courseAssignment.upsert({
        where: { userId_courseId: { userId: parseInt(userId), courseId: parseInt(courseId) } },
        create: { userId: parseInt(userId), courseId: parseInt(courseId), plan },
        update: { plan },
      });
    }

    const ra = await prisma.resourceAssignment.createMany({
      data: resourceAssignments,
      skipDuplicates: true,
    });

    res.status(201).json({
      message: 'Course assigned successfully',
      plan,
      resourceAssignments: ra.count,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// History shows only course assignments
const getAssignments = async (req, res) => {
  try {
    const { search } = req.query;

    const courseAssignments = await prisma.courseAssignment.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, name: true } },
      },
      orderBy: { assignedAt: 'desc' },
    });

    let result = courseAssignments.map((a) => ({
      id: `c-${a.id}`,
      rawId: a.id,
      type: 'Course',
      learner: a.user,
      item: a.course.name,
      courseId: a.courseId,
      plan: a.plan,
      assignedAt: a.assignedAt,
    }));

    if (search) {
      result = result.filter(
        (a) =>
          a.learner.name.toLowerCase().includes(search.toLowerCase()) ||
          a.item.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete course assignment + all its resource assignments for that learner
const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    const ca = await prisma.courseAssignment.findUnique({
      where: { id: parseInt(id) },
      include: { course: { include: { resources: { select: { id: true } } } } },
    });

    if (!ca) return res.status(404).json({ message: 'Assignment not found' });

    const resourceIds = ca.course.resources.map((r) => r.id);

    await prisma.resourceAssignment.deleteMany({
      where: { userId: ca.userId, resourceId: { in: resourceIds } },
    });

    await prisma.courseAssignment.delete({ where: { id: parseInt(id) } });

    res.json({ message: 'Course and all its resources removed from learner' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Assignment not found' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { assignCourse, getAssignments, deleteAssignment };
