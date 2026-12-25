import { PrismaClient, LeadStatus, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function parsePrice(priceStr: string): number | null {
  const match = priceStr.match(/[\d,]+/);
  if (!match) return null;
  return parseFloat(match[0].replace(/,/g, ''));
}

const categories = [
  { name: 'Development', slug: 'development', type: 'product' },
  { name: 'Consultancy', slug: 'consultancy', type: 'service' },
  { name: 'Training', slug: 'training', type: 'service' },
];

const products = [
  {
    category: 'development',
    title: 'Custom Web Application',
    description:
      'Full-stack web application development using modern frameworks, with CI/CD, testing, and deployment pipelines.',
    price: 'From 660,000 Birr',
    duration: '3–7 weeks',
    tags: ['react', 'node.js', 'full-stack'],
    featured: true,
    sortOrder: 1,
  },
  {
    category: 'development',
    title: 'API Integration Services',
    description:
      'Seamless integration between your existing systems, third-party APIs, and new digital services.',
    price: 'From 175,000 Birr',
    duration: '1–3 weeks',
    tags: ['api', 'integration', 'automation'],
    featured: false,
    sortOrder: 2,
  },
  {
    category: 'development',
    title: 'ERP System Implementation',
    description:
      'End-to-end ERP system setup and customization for enterprise operations. Includes data migration, training, and ongoing support.',
    price: 'From 1,200,000 Birr',
    duration: '3–6 months',
    tags: ['erp', 'sap', 'oracle', 'enterprise'],
    featured: true,
    sortOrder: 3,
  },
  {
    category: 'development',
    title: 'Mobile App Development',
    description:
      'Native and cross-platform mobile application development for iOS and Android with modern UI/UX design.',
    price: 'From 450,000 Birr',
    duration: '2–4 months',
    tags: ['react native', 'flutter', 'mobile', 'ios', 'android'],
    featured: true,
    sortOrder: 4,
  },
  {
    category: 'development',
    title: 'E-Commerce Platform Development',
    description:
      'Full-featured e-commerce solution with payment gateway integration, inventory management, and analytics dashboard.',
    price: 'From 550,000 Birr',
    duration: '3–5 months',
    tags: ['e-commerce', 'shopify', 'woocommerce', 'payment'],
    featured: false,
    sortOrder: 5,
  },
  {
    category: 'development',
    title: 'Cloud Infrastructure Setup',
    description:
      'AWS, Azure, or GCP cloud infrastructure design, deployment, and optimization for scalability and security.',
    price: 'From 280,000 Birr',
    duration: '2–4 weeks',
    tags: ['aws', 'azure', 'cloud', 'devops'],
    featured: false,
    sortOrder: 6,
  },
  {
    category: 'development',
    title: 'Business Intelligence & Analytics',
    description:
      'Data warehouse design and BI tool implementation for actionable insights and real-time reporting.',
    price: 'From 380,000 Birr',
    duration: '4–8 weeks',
    tags: ['bi', 'analytics', 'tableau', 'power bi', 'data'],
    featured: false,
    sortOrder: 7,
  },
  {
    category: 'development',
    title: 'Legacy System Modernization',
    description:
      'Transform outdated systems into modern, maintainable applications with improved performance and security.',
    price: 'From 750,000 Birr',
    duration: '3–6 months',
    tags: ['refactoring', 'modernization', 'architecture', 'migration'],
    featured: false,
    sortOrder: 8,
  },
];

const services = [
  {
    category: 'consultancy',
    title: 'Digital Strategy Consulting',
    description:
      'End-to-end digital transformation roadmaps aligned with your business objectives and market positioning.',
    price: 'From 120,000 Birr',
    duration: '2–4 weeks',
    tags: ['strategy', 'digital', 'enterprise'],
    featured: true,
    sortOrder: 1,
  },
  {
    category: 'consultancy',
    title: 'IT Infrastructure Assessment',
    description:
      'Comprehensive audit and recommendations for modernising your technology stack and reducing operational costs.',
    price: 'From 85,000 Birr',
    duration: '1–2 weeks',
    tags: ['infrastructure', 'audit', 'cloud'],
    featured: false,
    sortOrder: 2,
  },
  {
    category: 'training',
    title: 'Agile Project Management',
    description:
      'Immersive training workshop on Scrum, Kanban, and scaled agile frameworks for delivery teams.',
    price: 'From 45,000 Birr',
    duration: '3 days',
    tags: ['agile', 'scrum', 'workshop'],
    featured: false,
    sortOrder: 3,
  },
  {
    category: 'training',
    title: 'Cybersecurity Awareness Program',
    description:
      'Interactive corporate training covering phishing, data protection, and incident response protocols.',
    price: 'From 60,000 Birr',
    duration: '2 days',
    tags: ['security', 'compliance', 'corporate'],
    featured: true,
    sortOrder: 4,
  },
];

const events = [
  {
    title: 'Digital Transformation Workshop 2026',
    description: 'Join us for an intensive workshop on digital transformation strategies for modern businesses. Learn about cloud migration, process automation, and digital customer experience from industry experts.',
    location: 'gCODE-Hub Training Center, Addis Ababa',
    capacity: 50,
    startsAt: new Date('2026-10-15T09:00:00'),
    endsAt: new Date('2026-10-15T17:00:00'),
    isPublished: true,
    category: 'Workshop',
  },
  {
    title: 'Tech Networking Event',
    description: 'Connect with fellow tech professionals, startups, and industry leaders. Great opportunity to share ideas, find collaborators, and discover new opportunities in the Ethiopian tech ecosystem.',
    location: 'Marriott Hotel, Addis Ababa',
    capacity: 100,
    startsAt: new Date('2026-11-20T18:00:00'),
    endsAt: new Date('2026-11-20T21:00:00'),
    isPublished: true,
    category: 'Networking',
  },
  {
    title: 'Web Development Bootcamp Info Session',
    description: 'Learn about our intensive web development bootcamp. Meet the instructors, see the curriculum, and get your questions answered about starting your career in web development.',
    location: 'Online (Zoom)',
    capacity: 200,
    startsAt: new Date('2026-12-05T14:00:00'),
    endsAt: new Date('2026-12-05T16:00:00'),
    isPublished: true,
    category: 'Information Session',
  },
  {
    title: 'AI & Machine Learning Conference',
    description: 'Annual conference on the latest trends in artificial intelligence and machine learning. Featuring keynote speakers from leading tech companies and hands-on workshops.',
    location: 'United Nations Conference Center, Addis Ababa',
    capacity: 300,
    startsAt: new Date('2027-01-20T09:00:00'),
    endsAt: new Date('2027-01-21T17:00:00'),
    isPublished: true,
    category: 'Conference',
  },
];

const faqs = [
  {
    question: 'What services does gCODE-Hub offer?',
    answer: 'We provide software development, digital transformation consulting, training programs, and technology-enabled business solutions for individuals and organizations.',
    category: 'General',
    isPublished: true,
    order: 1,
  },
  {
    question: 'Can I request a custom software solution?',
    answer: 'Yes. We work with clients to understand their business needs and build tailored digital products, integrations, and operational systems.',
    category: 'Services',
    isPublished: true,
    order: 2,
  },
  {
    question: 'Do you offer training for individuals and teams?',
    answer: 'Yes. We run practical training programs, bootcamps, and corporate capacity-building sessions in technology, project management, and digital skills.',
    category: 'Training',
    isPublished: true,
    order: 3,
  },
  {
    question: 'How can I apply for an internship or job opening?',
    answer: 'Visit the careers page and review the current vacancies and internship opportunities. You can submit your application directly through the relevant listing form.',
    category: 'Careers',
    isPublished: true,
    order: 4,
  },
];

async function main() {
  // Create admin role and user first
  let adminRole = await prisma.role.findUnique({ where: { name: 'admin' } });
  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: { name: 'admin', description: 'Administrator role' },
    });
    console.log('Admin role created');
  }

  // Create admin user
  const adminEmail = 'admin@example.com';
  let adminUser = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!adminUser) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: passwordHash,
        fullName: 'Admin User',
        status: UserStatus.active,
        roleId: adminRole.id,
        emailVerified: true,
      },
    });
    console.log('Admin user created:', adminEmail);
  } else {
    console.log('Admin user already exists:', adminEmail);
  }

  // Create primary admin user (amanualegezahegne2066@gmail.com)
  const primaryAdminEmail = 'amanualegezahegne2066@gmail.com';
  const primaryHash = await bcrypt.hash('Aman20663551@', 10);
  await prisma.user.upsert({
    where: { email: primaryAdminEmail },
    update: {
      fullName: 'Abel Adhanom',
      passwordHash: primaryHash,
      roleId: adminRole.id,
      status: UserStatus.active,
      emailVerified: true,
    },
    create: {
      email: primaryAdminEmail,
      fullName: 'Abel Adhanom',
      passwordHash: primaryHash,
      status: UserStatus.active,
      roleId: adminRole.id,
      emailVerified: true,
    },
  });
  console.log('Primary admin user ensured:', primaryAdminEmail);

  const categoryMap = new Map<string, string>();

  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        type: category.type,
        isActive: true,
      },
      create: {
        name: category.name,
        slug: category.slug,
        type: category.type,
        tags: [],
        isActive: true,
      },
    });
    categoryMap.set(category.slug, record.id);
  }

  // Use an existing user for consultations or create one
  let testUser = await prisma.user.findFirst({ where: { email: 'test.consultant@example.com' } });
  
  if (!testUser) {
    // Get the first available role
    const firstRole = await prisma.role.findFirst();
    if (!firstRole) {
      console.log('No roles found, skipping consultation seed');
      return;
    }
    
    testUser = await prisma.user.create({
      data: {
        email: 'test.consultant@example.com',
        passwordHash: 'hashed_password_here',
        fullName: 'Test Consultant User',
        status: UserStatus.active,
        roleId: firstRole.id,
      },
    });
    console.log(`Test user created: ${testUser.email} (Role ID: ${testUser.roleId})`);
  } else {
    console.log(`Using existing user: ${testUser.email} (Role ID: ${testUser.roleId})`);
  }

  // Create sample consultation requests
  const consultations = [
    {
      userId: testUser.id,
      subject: 'Digital Transformation Strategy',
      description: 'We need help developing a comprehensive digital transformation roadmap for our manufacturing business. Looking for guidance on cloud migration, process automation, and digital customer experience.',
      contactPhone: '+251 911 234 567',
      preferredDate: new Date('2026-09-15'),
      status: LeadStatus.new,
    },
    {
      userId: testUser.id,
      subject: 'ERP System Assessment',
      description: 'Request for assessment of our current ERP system and recommendations for modernization. Current system is legacy and needs urgent upgrade.',
      contactPhone: '+251 922 345 678',
      preferredDate: new Date('2026-09-20'),
      status: LeadStatus.in_progress,
      meetingNotes: 'Initial meeting scheduled with technical team for system audit.',
      scheduledAt: new Date('2026-08-30'),
    },
    {
      userId: testUser.id,
      subject: 'Training Program Inquiry',
      description: 'Interested in corporate training programs for our IT team. Focus areas: cybersecurity, cloud computing, and agile methodologies.',
      contactPhone: '+251 933 456 789',
      preferredDate: new Date('2026-10-01'),
      status: LeadStatus.closed_won,
      meetingNotes: 'Training proposal sent and approved. 3-day workshop scheduled.',
    },
  ];

  // Check if consultations already exist to avoid duplicates
  const existingCount = await prisma.consultancyRequest.count({ where: { userId: testUser.id } });
  if (existingCount === 0) {
    for (const consultation of consultations) {
      await prisma.consultancyRequest.create({ data: consultation });
    }
    console.log(`Created ${consultations.length} sample consultation requests.`);
  } else {
    console.log(`Consultation requests already exist for test user (${existingCount} found).`);
  }

  for (const item of products) {
    const slug = slugify(item.title);
    await prisma.product.upsert({
      where: { slug },
      update: {
        name: item.title,
        description: item.description,
        price: parsePrice(item.price),
        currency: 'ETB',
        duration: item.duration,
        categoryId: categoryMap.get(item.category),
        tags: item.tags,
        isPublished: true,
        isArchived: false,
        sortOrder: item.sortOrder,
      },
      create: {
        name: item.title,
        slug,
        description: item.description,
        price: parsePrice(item.price),
        currency: 'ETB',
        duration: item.duration,
        categoryId: categoryMap.get(item.category),
        tags: item.tags,
        isPublished: true,
        isArchived: false,
        sortOrder: item.sortOrder,
      },
    });
  }

  for (const item of services) {
    const slug = slugify(item.title);
    await prisma.serviceOffering.upsert({
      where: { slug },
      update: {
        name: item.title,
        description: item.description,
        price: parsePrice(item.price),
        currency: 'ETB',
        duration: item.duration,
        categoryId: categoryMap.get(item.category),
        tags: item.tags,
        isPublished: true,
        isArchived: false,
        sortOrder: item.sortOrder,
      },
      create: {
        name: item.title,
        slug,
        description: item.description,
        price: parsePrice(item.price),
        currency: 'ETB',
        duration: item.duration,
        categoryId: categoryMap.get(item.category),
        tags: item.tags,
        isPublished: true,
        isArchived: false,
        sortOrder: item.sortOrder,
      },
    });
  }

  // Seed events
  for (const item of events) {
    const slug = slugify(item.title);
    await prisma.event.upsert({
      where: { slug },
      update: {
        title: item.title,
        description: item.description,
        location: item.location,
        capacity: item.capacity,
        startsAt: item.startsAt,
        endsAt: item.endsAt,
        isPublished: item.isPublished,
        category: item.category,
      },
      create: {
        title: item.title,
        slug,
        description: item.description,
        location: item.location,
        capacity: item.capacity,
        startsAt: item.startsAt,
        endsAt: item.endsAt,
        isPublished: item.isPublished,
        category: item.category,
      },
    });
  }

  for (const faq of faqs) {
    const existing = await prisma.faq.findFirst({ where: { question: faq.question } });
    if (!existing) {
      await prisma.faq.create({ data: faq });
    }
  }

  console.log(`Seeded ${products.length} products, ${services.length} services, ${events.length} events, ${faqs.length} FAQs, and sample consultation requests.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
