import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Seeding database...\n');

    // --- Clean existing data ---
    await prisma.leaveRequest.deleteMany();
    await prisma.leaveBalance.deleteMany();
    await prisma.leaveType.deleteMany();
    await prisma.user.deleteMany();

    // --- Create Users ---
    const employee = await prisma.user.create({
        data: {
            name: 'สมชาย ใจดี',
            email: 'somchai@company.com',
            role: 'EMPLOYEE',
        },
    });
    console.log(`✅ Created Employee: ${employee.name} (id: ${employee.id})`);

    const manager = await prisma.user.create({
        data: {
            name: 'สมหญิง รักงาน',
            email: 'somying@company.com',
            role: 'MANAGER',
        },
    });
    console.log(`✅ Created Manager: ${manager.name} (id: ${manager.id})`);

    // --- Create Leave Types ---
    const leaveTypes = await Promise.all([
        prisma.leaveType.create({
            data: { name: 'Sick Leave', defaultQuota: 30 },
        }),
        prisma.leaveType.create({
            data: { name: 'Annual Leave', defaultQuota: 10 },
        }),
        prisma.leaveType.create({
            data: { name: 'Personal Leave', defaultQuota: 5 },
        }),
    ]);

    console.log(`\n✅ Created Leave Types:`);
    leaveTypes.forEach((lt) => {
        console.log(`   - ${lt.name} (quota: ${lt.defaultQuota} days)`);
    });

    // --- Create Leave Balances for both users ---
    const users = [employee, manager];
    for (const user of users) {
        for (const leaveType of leaveTypes) {
            await prisma.leaveBalance.create({
                data: {
                    userId: user.id,
                    leaveTypeId: leaveType.id,
                    usedDays: 0,
                    remainingDays: leaveType.defaultQuota,
                },
            });
        }
    }

    console.log(`\n✅ Created Leave Balances for ${users.length} users × ${leaveTypes.length} leave types`);

    // --- Summary ---
    console.log('\n─────────────────────────────────────');
    console.log('📋 Seed Summary:');
    console.log(`   Users:        ${users.length}`);
    console.log(`   Leave Types:  ${leaveTypes.length}`);
    console.log(`   Balances:     ${users.length * leaveTypes.length}`);
    console.log('─────────────────────────────────────');
    console.log('\n🎉 Seeding complete!\n');
    console.log('💡 Use these headers for API testing:');
    console.log(`   Employee: x-user-id: ${employee.id}`);
    console.log(`   Manager:  x-user-id: ${manager.id}`);
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
