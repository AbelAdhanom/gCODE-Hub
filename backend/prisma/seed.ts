import { PrismaClient } from '@prisma/client';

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

async function main() {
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

  console.log(`Seeded ${products.length} products and ${services.length} services.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
