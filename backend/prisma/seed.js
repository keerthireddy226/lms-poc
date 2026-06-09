const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  await prisma.resourceAssignment.deleteMany();
  await prisma.courseAssignment.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('123456', 10);

  await prisma.user.create({
    data: { name: 'Admin User', email: 'admin@test.com', password: hashedPassword, role: 'admin' },
  });

  const learners = await Promise.all([
    prisma.user.create({ data: { name: 'Alice Johnson',  email: 'learner@test.com', password: hashedPassword, role: 'learner' } }),
    prisma.user.create({ data: { name: 'Bob Smith',      email: 'bob@test.com',     password: hashedPassword, role: 'learner' } }),
    prisma.user.create({ data: { name: 'Carol Williams', email: 'carol@test.com',   password: hashedPassword, role: 'learner' } }),
    prisma.user.create({ data: { name: 'David Brown',    email: 'david@test.com',   password: hashedPassword, role: 'learner' } }),
    prisma.user.create({ data: { name: 'Emma Davis',     email: 'emma@test.com',    password: hashedPassword, role: 'learner' } }),
  ]);

  const coursesData = [
    { name: 'PMP',                    description: 'Project Management Professional certification prep covering PMBOK principles, project lifecycle, risk management, and stakeholder engagement.' },
    { name: 'Certified Scrum Master', description: 'Certified ScrumMaster training covering Agile principles, Sprint planning, Daily Scrums, retrospectives, and Scrum team facilitation techniques.' },
    { name: 'DevOps Foundation',      description: 'DevOps fundamentals covering CI/CD pipelines, containerization with Docker, Kubernetes orchestration, and cloud deployment strategies.' },
    { name: 'AWS Cloud Practitioner', description: 'AWS Cloud Practitioner certification prep covering core AWS services, cloud concepts, security, pricing models, and global infrastructure.' },
  ];

  const courses = await Promise.all(
    coursesData.map((c) => prisma.course.create({ data: c }))
  );

  // 4 resources per course — Bronze, Silver, Gold, NoPlan (basic free doc at bottom)
  for (const course of courses) {
    const slug = course.name.toLowerCase().replace(/\s+/g, '-');
    await prisma.resource.createMany({
      data: [
        { name: `${course.name} Study Material`, fileType: 'PDF', fileUrl: `/uploads/${slug}-study-material.pdf`, plan: 'Bronze', courseId: course.id },
        { name: `${course.name} Mock Test`,       fileType: 'PDF', fileUrl: `/uploads/${slug}-mock-test.pdf`,       plan: 'Silver', courseId: course.id },
        { name: `${course.name} Templates Pack`,  fileType: 'ZIP', fileUrl: `/uploads/${slug}-templates.zip`,       plan: 'Gold',   courseId: course.id },
        { name: `${course.name} Course Overview`, fileType: 'PDF', fileUrl: `/uploads/${slug}-overview.pdf`,        plan: 'NoPlan', courseId: course.id },
      ],
    });
  }

  // Sample assignments for Alice
  const [pmp, scrum] = courses;

  await prisma.courseAssignment.create({ data: { userId: learners[0].id, courseId: pmp.id } });
  const pmpResources = await prisma.resource.findMany({ where: { courseId: pmp.id } });
  await prisma.resourceAssignment.createMany({
    data: pmpResources.map((r) => ({ userId: learners[0].id, resourceId: r.id })),
    skipDuplicates: true,
  });

  // Scrum Master — Gold plan, assign all 4 resources (NoPlan + Bronze + Silver + Gold)
  await prisma.courseAssignment.create({ data: { userId: learners[0].id, courseId: scrum.id, plan: 'Gold' } });
  const scrumResources = await prisma.resource.findMany({ where: { courseId: scrum.id } });
  await prisma.resourceAssignment.createMany({
    data: scrumResources.map((r) => ({ userId: learners[0].id, resourceId: r.id })),
    skipDuplicates: true,
  });

  console.log('Seed complete!');
  console.log('Admin:   admin@test.com / 123456');
  console.log('Learner: learner@test.com / 123456');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
