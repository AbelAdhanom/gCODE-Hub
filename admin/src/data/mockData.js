// Mock data for admin dashboard
export const courses = [
  { id: 1, title: 'Advanced React', category: 'Web Dev', trainer: 'Dr. John', status: 'active', enrolled: 24, capacity: 30, price: '5000 Birr', duration: '4 weeks', enrichment: { cpdPoints: 10 }, lmsSync: '2026-08-06T08:00:00Z' },
];

export const syncLogs = [
  { id: 1, timestamp: '2026-08-06T08:00:00Z', status: 'success', message: 'Synced 45 courses', duration: '1.2s' },
];

export const vacancies = [
  { 
    id: 1, 
    title: 'Senior Frontend Developer', 
    department: 'Engineering',
    status: 'open',
    postedDate: '2026-08-01T10:00:00Z',
    deadline: '2026-08-31T23:59:59Z',
    applicantsCount: 12,
    salary: '80,000 - 120,000 Birr/month',
    location: 'Addis Ababa, Ethiopia'
  },
  { 
    id: 2, 
    title: 'Product Manager', 
    department: 'Product',
    status: 'open',
    postedDate: '2026-08-05T09:00:00Z',
    deadline: '2026-09-05T23:59:59Z',
    applicantsCount: 8,
    salary: '75,000 - 100,000 Birr/month',
    location: 'Addis Ababa, Ethiopia'
  },
  { 
    id: 3, 
    title: 'Backend Engineer (Python)', 
    department: 'Engineering',
    status: 'closed',
    postedDate: '2026-07-15T08:00:00Z',
    deadline: '2026-08-14T23:59:59Z',
    applicantsCount: 25,
    salary: '85,000 - 130,000 Birr/month',
    location: 'Addis Ababa, Ethiopia'
  },
];

export const applicants = {
  1: [
    { id: 1, name: 'Abebe Kebede', email: 'abebe@example.com', phone: '+251912345678', appliedDate: '2026-08-06T10:30:00Z', status: 'reviewed', resume: 'resume_1.pdf', experience: '5 years' },
    { id: 2, name: 'Almaz Hailu', email: 'almaz@example.com', phone: '+251912345679', appliedDate: '2026-08-07T14:15:00Z', status: 'shortlisted', resume: 'resume_2.pdf', experience: '7 years' },
    { id: 3, name: 'Chala Dessalegn', email: 'chala@example.com', phone: '+251912345680', appliedDate: '2026-08-08T09:45:00Z', status: 'new', resume: 'resume_3.pdf', experience: '3 years' },
    { id: 4, name: 'Desta Bekele', email: 'desta@example.com', phone: '+251912345681', appliedDate: '2026-08-09T16:20:00Z', status: 'rejected', resume: 'resume_4.pdf', experience: '2 years' },
    { id: 5, name: 'Fasika Lemma', email: 'fasika@example.com', phone: '+251912345682', appliedDate: '2026-08-10T11:00:00Z', status: 'reviewed', resume: 'resume_5.pdf', experience: '6 years' },
    { id: 6, name: 'Girma Ayele', email: 'girma@example.com', phone: '+251912345683', appliedDate: '2026-08-11T13:30:00Z', status: 'new', resume: 'resume_6.pdf', experience: '4 years' },
    { id: 7, name: 'Habtamu Muleta', email: 'habtamu@example.com', phone: '+251912345684', appliedDate: '2026-08-12T10:15:00Z', status: 'shortlisted', resume: 'resume_7.pdf', experience: '8 years' },
    { id: 8, name: 'Iro Solomon', email: 'iro@example.com', phone: '+251912345685', appliedDate: '2026-08-13T15:45:00Z', status: 'new', resume: 'resume_8.pdf', experience: '1 year' },
    { id: 9, name: 'Jamal Ahmed', email: 'jamal@example.com', phone: '+251912345686', appliedDate: '2026-08-13T16:00:00Z', status: 'reviewed', resume: 'resume_9.pdf', experience: '5 years' },
    { id: 10, name: 'Kaleb Yimer', email: 'kaleb@example.com', phone: '+251912345687', appliedDate: '2026-08-13T17:30:00Z', status: 'new', resume: 'resume_10.pdf', experience: '3 years' },
    { id: 11, name: 'Luwam Tekle', email: 'luwam@example.com', phone: '+251912345688', appliedDate: '2026-08-14T08:00:00Z', status: 'new', resume: 'resume_11.pdf', experience: '6 years' },
    { id: 12, name: 'Marta Assefa', email: 'marta@example.com', phone: '+251912345689', appliedDate: '2026-08-14T09:30:00Z', status: 'reviewed', resume: 'resume_12.pdf', experience: '4 years' },
  ],
  2: [
    { id: 13, name: 'Natnael Gebreab', email: 'natnael@example.com', phone: '+251912345690', appliedDate: '2026-08-07T11:00:00Z', status: 'shortlisted', resume: 'resume_13.pdf', experience: '10 years' },
    { id: 14, name: 'Onfkote Kebede', email: 'onfkote@example.com', phone: '+251912345691', appliedDate: '2026-08-08T12:30:00Z', status: 'reviewed', resume: 'resume_14.pdf', experience: '8 years' },
    { id: 15, name: 'Priya Menon', email: 'priya@example.com', phone: '+251912345692', appliedDate: '2026-08-10T14:00:00Z', status: 'new', resume: 'resume_15.pdf', experience: '5 years' },
    { id: 16, name: 'Rauf Adem', email: 'rauf@example.com', phone: '+251912345693', appliedDate: '2026-08-11T10:15:00Z', status: 'new', resume: 'resume_16.pdf', experience: '7 years' },
    { id: 17, name: 'Selam Tekle', email: 'selam@example.com', phone: '+251912345694', appliedDate: '2026-08-12T09:45:00Z', status: 'reviewed', resume: 'resume_17.pdf', experience: '6 years' },
    { id: 18, name: 'Tewodros Yohannes', email: 'tewodros@example.com', phone: '+251912345695', appliedDate: '2026-08-13T11:00:00Z', status: 'new', resume: 'resume_18.pdf', experience: '4 years' },
    { id: 19, name: 'Uzione Zeleke', email: 'uzione@example.com', phone: '+251912345696', appliedDate: '2026-08-14T08:30:00Z', status: 'new', resume: 'resume_19.pdf', experience: '3 years' },
    { id: 20, name: 'Viviana Tamrat', email: 'viviana@example.com', phone: '+251912345697', appliedDate: '2026-08-14T10:00:00Z', status: 'shortlisted', resume: 'resume_20.pdf', experience: '9 years' },
  ],
  3: [
    { id: 21, name: 'Waliyya Hassan', email: 'waliyya@example.com', phone: '+251912345698', appliedDate: '2026-07-20T09:00:00Z', status: 'shortlisted', resume: 'resume_21.pdf', experience: '9 years' },
    { id: 22, name: 'Xamari Muhammed', email: 'xamari@example.com', phone: '+251912345699', appliedDate: '2026-07-21T10:30:00Z', status: 'reviewed', resume: 'resume_22.pdf', experience: '7 years' },
    { id: 23, name: 'Yohannes Tekle', email: 'yohannes@example.com', phone: '+251912345700', appliedDate: '2026-07-22T14:00:00Z', status: 'shortlisted', resume: 'resume_23.pdf', experience: '11 years' },
    { id: 24, name: 'Zainab Ali', email: 'zainab@example.com', phone: '+251912345701', appliedDate: '2026-07-25T09:45:00Z', status: 'reviewed', resume: 'resume_24.pdf', experience: '8 years' },
    { id: 25, name: 'Amira Ibrahim', email: 'amira@example.com', phone: '+251912345702', appliedDate: '2026-08-01T11:15:00Z', status: 'new', resume: 'resume_25.pdf', experience: '5 years' },
  ],
};
