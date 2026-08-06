import { PrismaClient, RoleName } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // ─── Roles ────────────────────────────────────────────────────────────────
    console.log('Seeding roles...');

    const roles: { name: RoleName; description: string }[] = [
        { name: RoleName.admin,      description: 'Full platform access and configuration' },
        { name: RoleName.staff,      description: 'Internal gCODE staff with operational access' },
        { name: RoleName.trainer,    description: 'Instructor who delivers courses and programs' },
        { name: RoleName.learner,    description: 'Enrolled trainee or student' },
        { name: RoleName.client,     description: 'Business or NGO client seeking services' },
        { name: RoleName.job_seeker, description: 'Individual applying for job vacancies' },
        { name: RoleName.vendor,     description: 'Vendor or supplier submitting tender proposals' },
    ];

    for (const role of roles) {
        await prisma.role.upsert({
            where: { name: role.name },
            update: {},
            create: role,
        });
    }
    console.log('Roles seeded successfully.');

    // ─── SW Product Categories (GCH-87 / task 8) ─────────────────────────────
    console.log('Seeding SW product categories...');

    const productCategories = [
        {
            name: 'Web Application',
            slug: 'web-application',
            type: 'product',
            description: 'Custom web-based software solutions',
            tags: ['web', 'SaaS', 'portal'],
            sortOrder: 1,
        },
        {
            name: 'Mobile Application',
            slug: 'mobile-application',
            type: 'product',
            description: 'Android and iOS mobile app development',
            tags: ['mobile', 'android', 'iOS'],
            sortOrder: 2,
        },
        {
            name: 'AI Systems',
            slug: 'ai-systems',
            type: 'product',
            description: 'Artificial intelligence and machine learning solutions',
            tags: ['AI', 'ML', 'deep-learning'],
            sortOrder: 3,
        },
        {
            name: 'Automation',
            slug: 'automation',
            type: 'product',
            description: 'Business process automation and RPA solutions',
            tags: ['automation', 'RPA', 'workflow'],
            sortOrder: 4,
        },
        {
            name: 'Data Analytics',
            slug: 'data-analytics',
            type: 'product',
            description: 'Data engineering, BI dashboards, and analytics platforms',
            tags: ['data', 'analytics', 'BI', 'dashboard'],
            sortOrder: 5,
        },
    ];

    for (const cat of productCategories) {
        await prisma.category.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
    }
    console.log('SW product categories seeded successfully.');

    // ─── Services Categories (GCH-87 / task 9) ────────────────────────────────
    console.log('Seeding services categories...');

    const serviceCategories = [
        {
            name: 'Consultancy',
            slug: 'consultancy',
            type: 'service',
            description: 'Business and enterprise consultancy services',
            tags: ['consultancy', 'advisory', 'strategy'],
            sortOrder: 1,
        },
        {
            name: 'Capacity Development',
            slug: 'capacity-development',
            type: 'service',
            description: 'Organizational and team capacity building programs',
            tags: ['capacity', 'training', 'development'],
            sortOrder: 2,
        },
        {
            name: 'Mentorship',
            slug: 'mentorship',
            type: 'service',
            description: 'One-on-one and group mentorship programs',
            tags: ['mentorship', 'coaching', 'guidance'],
            sortOrder: 3,
        },
        {
            name: 'HR Development',
            slug: 'hr-development',
            type: 'service',
            description: 'Human resource development and talent management',
            tags: ['HR', 'talent', 'workforce'],
            sortOrder: 4,
        },
        {
            name: 'Digital Skills',
            slug: 'digital-skills',
            type: 'service',
            description: 'Digital literacy and technology skills training',
            tags: ['digital', 'skills', 'literacy', 'ICT'],
            sortOrder: 5,
        },
    ];

    for (const cat of serviceCategories) {
        await prisma.category.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
    }
    console.log('Services categories seeded successfully.');

    // ─── Job Department Categories ─────────────────────────────────────────────
    console.log('Seeding job department categories...');

    const jobCategories = [
        {
            name: 'Software Development',
            slug: 'job-software-development',
            type: 'job',
            description: 'Engineering and software development roles',
            tags: ['software', 'engineering', 'development'],
            sortOrder: 1,
        },
        {
            name: 'Training & Education',
            slug: 'job-training-education',
            type: 'job',
            description: 'Trainer, instructor, and educator roles',
            tags: ['training', 'teaching', 'education'],
            sortOrder: 2,
        },
        {
            name: 'Administration',
            slug: 'job-administration',
            type: 'job',
            description: 'Administrative and operations roles',
            tags: ['admin', 'operations', 'management'],
            sortOrder: 3,
        },
        {
            name: 'Consultancy',
            slug: 'job-consultancy',
            type: 'job',
            description: 'Consulting and advisory roles',
            tags: ['consultancy', 'advisory'],
            sortOrder: 4,
        },
    ];

    for (const cat of jobCategories) {
        await prisma.category.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
    }
    console.log('Job department categories seeded successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
