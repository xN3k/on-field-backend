import 'dotenv/config';
import { PrismaClient, Role, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@onfield.dev' },
    update: {},
    create: {
      email: 'admin@onfield.dev',
      name: 'Ada Admin',
      passwordHash,
      role: Role.ADMIN,
      teamId: 'team-alpha',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@onfield.dev' },
    update: {},
    create: {
      email: 'manager@onfield.dev',
      name: 'Max Manager',
      passwordHash,
      role: Role.MANAGER,
      teamId: 'team-alpha',
    },
  });

  const worker1 = await prisma.user.upsert({
    where: { email: 'worker1@onfield.dev' },
    update: {},
    create: {
      email: 'worker1@onfield.dev',
      name: 'Will Worker',
      passwordHash,
      role: Role.WORKER,
      teamId: 'team-alpha',
    },
  });

  const worker2 = await prisma.user.upsert({
    where: { email: 'worker2@onfield.dev' },
    update: {},
    create: {
      email: 'worker2@onfield.dev',
      name: 'Wendy Worker',
      passwordHash,
      role: Role.WORKER,
      teamId: 'team-alpha',
    },
  });

  // Sample geofenced tasks (San Francisco area).
  await prisma.task.createMany({
    data: [
      {
        title: 'Inspect transformer at Market St',
        description: 'Routine inspection of the substation transformer.',
        status: TaskStatus.PENDING,
        assignedToId: worker1.id,
        geofenceLat: 37.7749,
        geofenceLng: -122.4194,
        geofenceRadius: 150,
      },
      {
        title: 'Repair fiber line on Mission St',
        description: 'Customer reported intermittent outage.',
        status: TaskStatus.IN_PROGRESS,
        assignedToId: worker1.id,
        geofenceLat: 37.7599,
        geofenceLng: -122.4148,
        geofenceRadius: 100,
      },
      {
        title: 'Meter reading — Sunset District',
        description: 'Quarterly meter readings for block 12.',
        status: TaskStatus.PENDING,
        assignedToId: worker2.id,
        geofenceLat: 37.7521,
        geofenceLng: -122.4943,
        geofenceRadius: 200,
      },
    ],
  });

  console.log('Seeded users:', {
    admin: admin.email,
    manager: manager.email,
    workers: [worker1.email, worker2.email],
  });
  console.log('Password for all seeded users: Password123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
