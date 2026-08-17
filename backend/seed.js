const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.machine.create({
    data: {
      id: 'm1',
      name: 'Hydraulic Press 135001',
      type: 'Hydraulic Press',
      location: 'Main Plant',
      status: 'active'
    }
  });
  console.log("Seeded database");
}
main();
