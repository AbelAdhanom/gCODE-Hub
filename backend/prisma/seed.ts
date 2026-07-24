import { PrismaClient, RoleName } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding roles...');

    const roles: { name: RoleName; description: string }[] = [
        { name: RoleName.admin, description: 'Full platform access and configuration' },
        { name: RoleName.staff, description: 'Internal gCODE staff with operational access' },
        { name: RoleName.trainer, description: 'Instructor who delivers courses and programs' },
        { name: RoleName.learner, description: 'Enrolled trainee or student' },
        { name: RoleName.client, description: 'Business or NGO client seeking services' },
        { name: RoleName.job_seeker, description: 'Individual applying for job vacancies' },
        { name: RoleName.vendor, description: 'Vendor or supplier submitting tender proposals' },
    ];

    for (const role of roles) {
        await prisma.role.upsert({
            where: { name: role.name },
            update: {},
            create: role,
        });
    }

    console.log('Roles seeded successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
