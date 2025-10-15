const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Create default roles
  const roles = [
    { name: 'admin' },
    { name: 'trainer' },
    { name: 'trainee' },
  ];

  for (const roleData of roles) {
    const existingRole = await prisma.role.findUnique({ where: { name: roleData.name } });
    if (!existingRole) {
      await prisma.role.create({ data: roleData });
    }
  }

  // Create default capabilities (example)
  const capabilities = [
    { name: 'manage_courses' },
    { name: 'view_reports' },
    { name: 'edit_users' },
  ];

  for (const capData of capabilities) {
    const existingCap = await prisma.capability.findUnique({ where: { name: capData.name } });
    if (!existingCap) {
      await prisma.capability.create({ data: capData });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
