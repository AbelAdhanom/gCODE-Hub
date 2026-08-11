export const mockData = {
  courses: [
    {
      id: 1,
      slug: 'full-stack-web-development',
      title: 'Full-Stack Web Development',
      description: 'Comprehensive training in modern web development technologies including React, Node.js, and database management.',
      duration: '12 weeks',
      price: 45000,
      currency: 'ETB',
      level: 'Intermediate',
      tags: ['React', 'Node.js', 'MongoDB'],
      instructor: 'Dr. Alemayehu Teshome',
      startDate: '2026-09-15',
      isPublished: true,
      imageUrl: '/images/courses/fullstack.jpg'
    },
    {
      id: 2,
      slug: 'data-science-python',
      title: 'Data Science with Python',
      description: 'Learn data analysis, machine learning, and visualization using Python, pandas, and scikit-learn.',
      duration: '10 weeks',
      price: 38000,
      currency: 'ETB',
      level: 'Beginner',
      tags: ['Python', 'Machine Learning', 'Data Analysis'],
      instructor: 'Prof. Meseret Hailu',
      startDate: '2026-10-01',
      isPublished: true,
      imageUrl: '/images/courses/datascience.jpg'
    },
    {
      id: 3,
      slug: 'cybersecurity-fundamentals',
      title: 'Cybersecurity Fundamentals',
      description: 'Essential cybersecurity concepts, threat analysis, and protection strategies for modern enterprises.',
      duration: '8 weeks',
      price: 32000,
      currency: 'ETB',
      level: 'Beginner',
      tags: ['Security', 'Network', 'Risk Management'],
      instructor: 'Eng. Dawit Bekele',
      startDate: '2026-09-22',
      isPublished: true,
      imageUrl: '/images/courses/cybersecurity.jpg'
    }
  ],

  testimonials: [
    {
      id: 1,
      authorName: 'Hanan Mohammed',
      authorRole: 'Software Developer',
      organization: 'Addis Software PLC',
      content: 'The full-stack development course at gCODE transformed my career. The hands-on approach and real-world projects gave me the confidence to build complex applications.',
      rating: 5,
      isVerified: true,
      createdAt: '2026-07-15T00:00:00Z'
    },
    {
      id: 2,
      authorName: 'Kassahun Tesfaye',
      authorRole: 'Data Analyst',
      organization: 'Ethiopian Airlines',
      content: 'Outstanding data science training with practical applications. The instructors have deep industry experience and the curriculum is perfectly structured.',
      rating: 5,
      isVerified: true,
      createdAt: '2026-06-28T00:00:00Z'
    },
    {
      id: 3,
      authorName: 'Selamawit Tadesse',
      authorRole: 'IT Security Specialist',
      organization: 'Commercial Bank of Ethiopia',
      content: 'The cybersecurity program provided comprehensive knowledge that I immediately applied at work. Highly recommended for IT professionals.',
      rating: 4,
      isVerified: true,
      createdAt: '2026-08-03T00:00:00Z'
    }
  ],

  team: [
    {
      id: 1,
      name: 'Dr. Alemayehu Teshome',
      role: 'Chief Technology Officer',
      bio: 'PhD in Computer Science with 15+ years in software architecture and enterprise solutions.',
      photoUrl: '/images/team/alemayehu.jpg',
      expertiseArea: 'Software Architecture, Cloud Computing',
      linkedinUrl: 'https://linkedin.com/in/alemayehu-teshome'
    },
    {
      id: 2,
      name: 'Prof. Meseret Hailu',
      role: 'Head of Data Science',
      bio: 'Professor of Statistics and lead researcher in machine learning applications for developing countries.',
      photoUrl: '/images/team/meseret.jpg',
      expertiseArea: 'Data Science, Machine Learning',
      linkedinUrl: 'https://linkedin.com/in/meseret-hailu'
    },
    {
      id: 3,
      name: 'Eng. Dawit Bekele',
      role: 'Cybersecurity Director',
      bio: 'Certified Ethical Hacker with expertise in enterprise security and risk management.',
      photoUrl: '/images/team/dawit.jpg',
      expertiseArea: 'Cybersecurity, Risk Management',
      linkedinUrl: 'https://linkedin.com/in/dawit-bekele'
    }
  ],

  portfolio: [
    {
      id: 1,
      slug: 'banking-digital-transformation',
      title: 'Banking Digital Transformation',
      client: 'Development Bank of Ethiopia',
      description: 'Complete digital banking platform with mobile apps, web portal, and core banking integration.',
      tags: ['Fintech', 'Mobile App', 'Web Platform'],
      imageUrl: '/images/portfolio/banking.jpg',
      projectUrl: 'https://dbe.com.et',
      isPublished: true,
      completedAt: '2026-06-30T00:00:00Z'
    },
    {
      id: 2,
      slug: 'healthcare-management-system',
      title: 'Healthcare Management System',
      client: 'Tikur Anbessa Hospital',
      description: 'Hospital management system with patient records, scheduling, and inventory management.',
      tags: ['Healthcare', 'Management System', 'Database'],
      imageUrl: '/images/portfolio/healthcare.jpg',
      isPublished: true,
      completedAt: '2026-08-15T00:00:00Z'
    }
  ],

  products: [
    {
      id: 1,
      slug: 'digital-strategy-consulting',
      name: 'Digital Strategy Consulting',
      description: 'End-to-end digital transformation roadmaps aligned with your business objectives.',
      price: 250000,
      currency: 'ETB',
      tags: ['Strategy', 'Digital', 'Enterprise'],
      isPublished: true,
      isArchived: false,
      imageUrl: '/images/products/strategy.jpg'
    },
    {
      id: 2,
      slug: 'custom-web-application',
      name: 'Custom Web Application',
      description: 'Full-stack web application development using modern frameworks.',
      price: 660000,
      currency: 'ETB',
      tags: ['React', 'Node.js', 'Full-Stack'],
      isPublished: true,
      isArchived: false,
      imageUrl: '/images/products/webapp.jpg'
    }
  ],

  tenders: [
    {
      id: 1,
      slug: 'lms-platform-procurement',
      title: 'Learning Management System Platform',
      description: 'Procurement of LMS platform with SCORM compliance and mobile support.',
      estimatedBudget: 750000,
      currency: 'ETB',
      referenceNumber: 'TND-2026-001',
      status: 'published',
      deadline: '2026-09-30T23:59:59Z',
      requirements: ['SCORM 2004 compliant', 'Mobile-first design', 'API integration support']
    },
    {
      id: 2,
      slug: 'cybersecurity-audit-services',
      title: 'Cybersecurity Audit Services',
      description: 'Comprehensive cybersecurity assessment and penetration testing services.',
      estimatedBudget: 500000,
      currency: 'ETB',
      referenceNumber: 'TND-2026-002',
      status: 'published',
      deadline: '2026-10-15T23:59:59Z',
      requirements: ['Certified ethical hackers', 'ISO 27001 compliance', 'Detailed vulnerability reports']
    }
  ],

  jobs: [
    {
      id: 1,
      slug: 'senior-full-stack-developer',
      title: 'Senior Full-Stack Developer',
      description: 'We are looking for an experienced full-stack developer to join our growing team.',
      department: 'Software Development',
      type: 'full-time',
      location: 'Addis Ababa, Ethiopia',
      salaryRange: '35,000 - 55,000 ETB',
      requirements: 'Bachelor\'s degree in Computer Science, 3+ years React/Node.js experience',
      isPublished: true,
      deadline: '2026-10-31T23:59:59Z'
    },
    {
      id: 2,
      slug: 'data-scientist',
      title: 'Data Scientist',
      description: 'Join our data team to work on machine learning projects and business intelligence.',
      department: 'Data Science',
      type: 'full-time',
      location: 'Addis Ababa, Ethiopia',
      salaryRange: '40,000 - 65,000 ETB',
      requirements: 'Master\'s in Statistics/Computer Science, Python, SQL, ML frameworks',
      isPublished: true,
      deadline: '2026-11-15T23:59:59Z'
    }
  ]
};