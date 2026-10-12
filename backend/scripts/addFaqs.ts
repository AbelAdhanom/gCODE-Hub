import * as process from 'process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const professionalFaqs = [
  // General & Company
  {
    question: "What is gCODE-Hub, and what is its core mission?",
    answer: "gCODE-Hub is a premier unified digital platform designed to bridge the gap between technology and business. Our core mission is to empower organizations through digital transformation and equip individuals with industry-leading skills, functioning as both a technology provider and an advanced learning ecosystem.",
    category: "General",
    isPublished: true,
    order: 10
  },
  {
    question: "How can I partner with or hire gCODE Technologies?",
    answer: "You can partner with us by scheduling a consultation via our Services page or by submitting an inquiry on our Contact page. Our executive team will arrange a discovery meeting to discuss your organizational needs and how our solutions align with your strategic goals.",
    category: "General",
    isPublished: true,
    order: 11
  },
  
  // Services & Solutions
  {
    question: "What kind of custom software solutions do you provide?",
    answer: "We engineer enterprise-grade solutions tailored to specific business requirements. This includes scalable web applications, cross-platform mobile apps, cloud infrastructure deployments, ERP integrations, and secure API development, utilizing cutting-edge technologies.",
    category: "Services",
    isPublished: true,
    order: 20
  },
  {
    question: "How does the digital transformation consulting process work?",
    answer: "Our consulting process begins with a comprehensive audit of your current digital infrastructure. We then identify operational bottlenecks, propose a customized technological roadmap, and assist your team in implementing and adopting these new digital strategies.",
    category: "Services",
    isPublished: true,
    order: 21
  },
  {
    question: "Do you offer post-deployment maintenance and support?",
    answer: "Absolutely. We offer dedicated Service Level Agreements (SLAs) for post-deployment maintenance, ensuring continuous system monitoring, security patching, feature updates, and technical support to guarantee maximum uptime.",
    category: "Services",
    isPublished: true,
    order: 22
  },

  // Products
  {
    question: "Are your software products customizable to my organization's needs?",
    answer: "Yes. While our products offer robust out-of-the-box functionality, they are built with a modular architecture that allows our engineering team to customize features, integrate with existing legacy systems, and white-label interfaces as required.",
    category: "Products",
    isPublished: true,
    order: 30
  },
  {
    question: "How do I request a demo of a specific product?",
    answer: "You can request a personalized product demonstration by visiting the specific product page in our portfolio and clicking 'Request Demo'. A technical sales representative will coordinate a live walkthrough at your convenience.",
    category: "Products",
    isPublished: true,
    order: 31
  },

  // Training & Courses
  {
    question: "Who are the instructors for the professional training courses?",
    answer: "Our courses are led by senior industry practitioners and certified experts who bring years of real-world experience to the classroom. This ensures that our curriculum remains aligned with current industry standards and best practices.",
    category: "Training",
    isPublished: true,
    order: 40
  },
  {
    question: "Do you provide corporate training for entire teams?",
    answer: "Yes, we offer specialized corporate training programs that can be tailored to address the specific skill gaps within your organization. These sessions can be conducted on-site, virtually, or via a hybrid model.",
    category: "Training",
    isPublished: true,
    order: 41
  },
  {
    question: "Will I receive a certification upon course completion?",
    answer: "Upon successfully passing the final assessments and completing the coursework, participants are awarded a verified gCODE Professional Certificate, which can be linked to professional profiles such as LinkedIn.",
    category: "Training",
    isPublished: true,
    order: 42
  },

  // Careers & Opportunities
  {
    question: "What is the application process for vacancies and internships?",
    answer: "Candidates can browse open positions on our Vacancies or Internships pages and apply directly through the platform. The process typically involves an initial resume screening, a technical assessment, and formal interviews with our engineering and HR teams.",
    category: "Careers",
    isPublished: true,
    order: 50
  },
  {
    question: "What does the gCODE internship program entail?",
    answer: "Our internship program is a rigorous, hands-on experience where interns work alongside senior engineers on live projects. It is designed to bridge the gap between academic theory and professional execution, offering mentorship and career-building opportunities.",
    category: "Careers",
    isPublished: true,
    order: 51
  }
];

async function main() {
  console.log('Starting FAQ seeding...');
  
  let count = 0;
  for (const faq of professionalFaqs) {
    const existing = await prisma.faq.findFirst({
      where: { question: faq.question }
    });

    if (!existing) {
      await prisma.faq.create({
        data: faq
      });
      count++;
    }
  }

  console.log(`Successfully added ${count} professional FAQs to the database.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
