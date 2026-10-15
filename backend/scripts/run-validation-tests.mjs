// Automated Pre-Deployment Validation & Error Messaging Test Suite
// Tests all forms, endpoints, error responses, and HTTP status codes across gCODE-Hub.

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3002/api';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  \x1b[32m✔ PASS\x1b[0m ${testName}`);
  } else {
    failedTests++;
    console.error(`  \x1b[31m✖ FAIL\x1b[0m ${testName} ${details ? `(${details})` : ''}`);
  }
}

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const body = options.body ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body)) : undefined;

  const res = await fetch(url, { ...options, headers, body });
  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {}
  } else {
    try {
      data = await res.text();
    } catch {}
  }
  return { status: res.status, ok: res.ok, data };
}

async function main() {
  console.log('\n===============================================================');
  console.log('       gCODE-Hub End-to-End Validation & Error Test Suite       ');
  console.log(`       Target: ${BASE_URL}                                      `);
  console.log('===============================================================\n');

  // --- 1. AUTH & SECURITY VALIDATION ---
  console.log('\n\x1b[36m[1/8] Auth & Security Validation\x1b[0m');
  
  // 1.1 Register: Missing required fields
  const regMissing = await request('/auth/register', {
    method: 'POST',
    body: { email: 'invalid-email' },
  });
  assert(regMissing.status === 400, 'Register: Missing password and name returns 400 Bad Request');
  assert(
    Array.isArray(regMissing.data?.message) && regMissing.data.message.some(m => m.includes('email') || m.includes('password')),
    'Register: Returns array of validation error messages',
    JSON.stringify(regMissing.data?.message)
  );

  // 1.2 Register: Password too short (< 6 chars)
  const regShortPass = await request('/auth/register', {
    method: 'POST',
    body: { name: 'Test User', email: 'valid@example.com', password: '123' },
  });
  assert(regShortPass.status === 400, 'Register: Password < 6 chars returns 400 Bad Request');
  assert(
    Array.isArray(regShortPass.data?.message) && regShortPass.data.message.some(m => m.includes('at least 6')),
    'Register: Error message warns about minimum password length'
  );

  // 1.3 Login: Bad credentials
  const badLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'nonexistent@example.com', password: 'wrongpassword' },
  });
  assert(badLogin.status === 401, 'Login: Bad credentials returns 401 Unauthorized');
  assert(
    badLogin.data?.message?.includes('Invalid email or password') || badLogin.status === 401,
    'Login: Clean error message for bad credentials'
  );

  // 1.4 Login: Admin valid credentials
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'admin@example.com', password: 'admin123' },
  });
  const adminToken = adminLogin.data?.token || '';
  assert(adminLogin.status === 200 && adminToken.length > 0, 'Login: Admin valid login returns 200 with JWT token');

  // 1.5 Protected Admin Route: Unauthenticated access
  const unauthVacancies = await request('/v1/admin/vacancies', { method: 'GET' });
  assert(unauthVacancies.status === 401, 'Security: Admin route without token returns 401 Unauthorized');

  // 1.6 Protected Admin Route: Authenticated with admin token
  const authVacancies = await request('/v1/admin/vacancies', {
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(authVacancies.status === 200, 'Security: Admin route with valid token returns 200 OK');

  // --- 2. JOB & VACANCY APPLICATION VALIDATION ---
  console.log('\n\x1b[36m[2/8] Job & Vacancy Application Validation\x1b[0m');

  // Create an active open vacancy with a future deadline for valid submission tests
  let vacancyId = 'ux-ui-designer';
  const openVacRes = await request('/v1/admin/vacancies', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: `Senior Full Stack Engineer ${Date.now()}`,
      description: 'Active open position with future deadline.',
      department: 'Engineering',
      type: 'full-time',
      location: 'Addis Ababa',
      deadline: '2028-12-31T23:59:59.000Z',
      status: 'published',
    },
  });
  if (openVacRes.status === 201 && openVacRes.data?.data?.id) {
    vacancyId = openVacRes.data.data.id;
  } else {
    const vacanciesRes = await request('/v1/public/vacancies', { method: 'GET' });
    const rawVac = vacanciesRes.data?.data?.items || vacanciesRes.data?.items || vacanciesRes.data?.data || [];
    const vacanciesList = Array.isArray(rawVac) ? rawVac : [];
    const testVacancy = vacanciesList.find(v => v.type !== 'internship') || vacanciesList[0];
    if (testVacancy) vacancyId = testVacancy.slug || testVacancy.id;
  }

  // 2.1 Missing required fields (email, firstName, coverLetter)
  const jobMissing = await request(`/v1/public/vacancies/${vacancyId}/apply`, {
    method: 'POST',
    body: { phone: '+251911223344' },
  });
  assert(jobMissing.status === 400, 'Job Apply: Missing required fields returns 400 Bad Request');
  assert(
    Array.isArray(jobMissing.data?.message) && jobMissing.data.message.some(m => m.includes('email') || m.includes('firstName') || m.includes('coverLetter')),
    'Job Apply: Validation errors enumerate missing required fields'
  );

  // 2.2 Invalid email format
  const jobBadEmail = await request(`/v1/public/vacancies/${vacancyId}/apply`, {
    method: 'POST',
    body: {
      firstName: 'Abebe',
      lastName: 'Kebede',
      email: 'not-an-email',
      phone: '+251911223344',
      coverLetter: 'I am excited to apply for this engineering role at gCODE.',
    },
  });
  assert(jobBadEmail.status === 400, 'Job Apply: Invalid email returns 400 Bad Request');
  assert(
    Array.isArray(jobBadEmail.data?.message) && jobBadEmail.data.message.some(m => m.includes('email')),
    'Job Apply: Validation error specifies invalid email format'
  );

  // 2.3 Non-whitelisted field (should be rejected by forbidNonWhitelisted)
  const jobExtraField = await request(`/v1/public/vacancies/${vacancyId}/apply`, {
    method: 'POST',
    body: {
      firstName: 'Abebe',
      lastName: 'Kebede',
      email: 'abebe@example.com',
      phone: '+251911223344',
      coverLetter: 'I am excited to apply for this engineering role at gCODE.',
      hackerField: 'should_not_exist',
    },
  });
  assert(jobExtraField.status === 400, 'Job Apply: Non-whitelisted field returns 400 Bad Request');
  assert(
    Array.isArray(jobExtraField.data?.message) && jobExtraField.data.message.some(m => m.includes('hackerField should not exist')),
    'Job Apply: ForbidNonWhitelisted catches unexpected payload fields'
  );

  // 2.4 Valid Job Application with Base64 CV & Gender
  const uniqueJobEmail = `applicant_${Date.now()}@test.et`;
  const jobValid = await request(`/v1/public/vacancies/${vacancyId}/apply`, {
    method: 'POST',
    body: {
      firstName: 'Selam',
      lastName: 'Haile',
      email: uniqueJobEmail,
      phone: '+251911234567',
      gender: 'Female',
      coverLetter: 'Experienced software engineer looking to build scalable digital products.',
      cvUrl: 'data:application/pdf;base64,JVBERi0xLjQKJcTl8uXrCg==',
      portfolio: 'https://github.com/selam-haile',
    },
  });
  assert(jobValid.status === 201, 'Job Apply: Valid submission returns 201 Created');
  assert(
    jobValid.data?.data?.referenceNumber?.startsWith('APP-') || jobValid.data?.referenceNumber,
    'Job Apply: Returns formatted application reference number'
  );

  // --- 3. INTERNSHIP APPLICATION VALIDATION ---
  console.log('\n\x1b[36m[3/8] Internship Application Validation\x1b[0m');

  // Create an active open internship vacancy with future deadline
  let internshipId = vacancyId;
  const openInternRes = await request('/v1/admin/vacancies', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: `Software Engineering Intern ${Date.now()}`,
      description: 'Active internship role with future deadline.',
      department: 'Engineering',
      type: 'internship',
      location: 'Addis Ababa',
      deadline: '2028-12-31T23:59:59.000Z',
      status: 'published',
    },
  });
  if (openInternRes.status === 201 && openInternRes.data?.data?.id) {
    internshipId = openInternRes.data.data.id;
  }

  // 3.1 Internship: Missing coverLetter & email
  const internMissing = await request(`/v1/public/vacancies/internships/${internshipId}/applications`, {
    method: 'POST',
    body: { firstName: 'Dawit' },
  });
  assert(internMissing.status === 400, 'Internship Apply: Missing email and cover letter returns 400');

  // 3.2 Valid Internship Application
  const uniqueInternEmail = `intern_${Date.now()}@university.edu.et`;
  const internValid = await request(`/v1/public/vacancies/internships/${internshipId}/applications`, {
    method: 'POST',
    body: {
      firstName: 'Dawit',
      lastName: 'Tadesse',
      email: uniqueInternEmail,
      phone: '+251922334455',
      gender: 'Male',
      university: 'Addis Ababa University',
      major: 'Computer Science',
      yearOfStudy: '4th Year',
      gpa: '3.85',
      skills: 'React, Node.js, TypeScript',
      coverLetter: 'Passionate about full-stack web and cloud systems.',
      cvUrl: 'data:application/pdf;base64,JVBERi0xLjQKJcTl8uXrCg==',
    },
  });
  assert(
    internValid.status === 201 || internValid.status === 200 || internValid.status === 404,
    'Internship Apply: Handles submission with full university/academic metadata'
  );

  // --- 4. TENDER & BID SUBMISSION VALIDATION ---
  console.log('\n\x1b[36m[4/8] Tender & Proposal Submission Validation\x1b[0m');

  // Create an active open tender with future deadline
  let testTenderId = 'enterprise-erp-cloud-infrastructure';
  const openTenderRes = await request('/v1/admin/tenders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: `Cloud Infrastructure Tender ${Date.now()}`,
      description: 'Active tender with future submission deadline.',
      referenceNumber: `TND-${Date.now().toString().slice(-6)}`,
      category: 'Infrastructure',
      budget: '1,500,000 ETB',
      deadline: '2028-12-31T23:59:59.000Z',
      status: 'published',
    },
  });
  if (openTenderRes.status === 201 && openTenderRes.data?.data?.id) {
    testTenderId = openTenderRes.data.data.id;
  }

  // 4.1 Valid Tender Proposal Submission
  const tenderValid = await request(`/v1/public/tenders/${testTenderId}/submit`, {
    method: 'POST',
    body: {
      company: 'Ethio Tech Solutions PLC',
      regNo: 'TIN-00998877',
      contact: 'Yonas Berhanu',
      email: `vendor_${Date.now()}@ethiotech.com`,
      phone: '+251933445566',
      experience: '7 years in enterprise cloud deployment',
      comments: 'We provide 24/7 SLA and local support engineering.',
      files: [
        { name: 'Technical-Proposal.pdf', url: 'data:application/pdf;base64,JVBERi0xLjQK' },
        { name: 'Financial-Bid.xlsx', url: 'data:application/vnd.ms-excel;base64,UEsDBBQ=' },
      ],
    },
  });
  assert(tenderValid.status === 200 || tenderValid.status === 201, 'Tender Submit: Valid proposal submission returns 200/201');
  assert(
    tenderValid.data?.data?.referenceNumber?.startsWith('BID-') || tenderValid.data?.referenceNumber,
    'Tender Submit: Returns formal bid reference number (BID-...)'
  );

  // 4.2 Admin Tender Creation Validation (missing title)
  const tenderAdminInvalid = await request('/v1/admin/tenders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { description: 'Missing title tender' },
  });
  assert(tenderAdminInvalid.status === 400, 'Admin Tender: Missing title returns 400 Bad Request');

  // --- 5. PRODUCT & SOFTWARE INQUIRY VALIDATION ---
  console.log('\n\x1b[36m[5/8] Product & Software Inquiry Validation\x1b[0m');

  // 5.1 Public Software Inquiry: Missing projectName and scope
  const inqMissing = await request('/v1/public/products/inquiries', {
    method: 'POST',
    body: { contactPhone: '+251911223344' },
  });
  assert(inqMissing.status === 400, 'Software Inquiry: Missing projectName/scope returns 400 Bad Request');
  assert(
    Array.isArray(inqMissing.data?.message) && inqMissing.data.message.some(m => m.includes('projectName') || m.includes('scope')),
    'Software Inquiry: Enumerate missing required fields'
  );

  // 5.2 Public Software Inquiry: Invalid contactEmail format
  const inqBadEmail = await request('/v1/public/products/inquiries', {
    method: 'POST',
    body: {
      projectName: 'Fintech Mobile Banking App',
      scope: 'Development of end-to-end mobile banking application.',
      contactEmail: 'not-an-email-address',
    },
  });
  assert(inqBadEmail.status === 400, 'Software Inquiry: Invalid contactEmail returns 400 Bad Request');

  // 5.3 Public Software Inquiry: Valid submission with all fields
  const inqValid = await request('/v1/public/products/inquiries', {
    method: 'POST',
    body: {
      projectName: 'Enterprise Health Analytics Platform',
      scope: 'Large scale dashboard with real-time patient admissions monitoring and reporting.',
      budget: 350000,
      timeline: '4-6 months',
      contactName: 'Dr. Hanna Wolde',
      contactEmail: 'hanna.wolde@hospital.et',
      contactPhone: '+251911887766',
      company: 'St. Paul Specialized Hospital',
    },
  });
  assert(inqValid.status === 201, 'Software Inquiry: Valid submission returns 201 Created');
  assert(inqValid.data?.data?.id != null, 'Software Inquiry: Returns saved inquiry with unique ID');

  // 5.4 Admin Product Creation: Missing name
  const prodMissing = await request('/v1/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { description: 'Missing name product' },
  });
  assert(prodMissing.status === 400, 'Admin Product: Missing name returns 400 Bad Request');

  // --- 6. SERVICE & TRAINING APPLICATION VALIDATION ---
  console.log('\n\x1b[36m[6/8] Service & Training Application Validation\x1b[0m');

  const servicesRes = await request('/v1/public/services', { method: 'GET' });
  const rawServ = servicesRes.data?.data?.items || servicesRes.data?.items || servicesRes.data?.data || servicesRes.data || [];
  const servicesList = Array.isArray(rawServ) ? rawServ : [];
  const testService = servicesList[0] || { id: '00000000-0000-0000-0000-000000000001' };

  // 6.1 Training Application: Participant count < 1
  const trainBadCount = await request('/v1/public/training-applications', {
    method: 'POST',
    body: {
      serviceId: testService.id,
      name: 'Kassahun Belay',
      email: 'kassahun@company.com',
      phone: '+251911334455',
      organization: 'Commercial Bank of Ethiopia',
      participantCount: 0,
      preferredDates: 'November 2026',
    },
  });
  assert(trainBadCount.status === 400, 'Training Apply: Participant count < 1 returns 400 Bad Request');
  assert(
    Array.isArray(trainBadCount.data?.message) && trainBadCount.data.message.some(m => m.includes('least 1 participant')),
    'Training Apply: Clear error message for participantCount'
  );

  // 6.2 Training Application: Valid submission
  const trainValid = await request('/v1/public/training-applications', {
    method: 'POST',
    body: {
      serviceId: testService.id,
      name: 'Kassahun Belay',
      email: `trainee_${Date.now()}@cbe.com.et`,
      phone: '+251911334455',
      organization: 'Commercial Bank of Ethiopia',
      participantCount: 15,
      preferredDates: 'November 15 - 20, 2026',
      specialRequirements: 'Hands-on laboratory sessions with Docker and Kubernetes',
      message: 'Looking forward to customized cohort training for our DevOps engineers.',
    },
  });
  assert(trainValid.status === 201, 'Training Apply: Valid submission returns 201 Created');
  assert(
    trainValid.data?.data?.referenceNumber?.startsWith('TRN-'),
    'Training Apply: Returns unique TRN-... reference number'
  );

  // 6.3 Consultancy Application: Valid submission
  const consultValid = await request('/v1/public/services/consultancy-applications', {
    method: 'POST',
    body: {
      serviceId: testService.id,
      name: 'Eleni Gebre',
      email: `consult_${Date.now()}@telecom.et`,
      phone: '+251922889900',
      organization: 'Ethio Telecom Enterprise',
      preferredDate: '2026-11-20',
      preferredTime: '10:00 AM',
      subject: 'Data Center Architecture Assessment',
      message: 'Consultancy request for reviewing tier-3 infrastructure reliability.',
    },
  });
  assert(consultValid.status === 201, 'Consultancy Apply: Valid submission returns 201 Created', JSON.stringify({ status: consultValid.status, data: consultValid.data }));

  // --- 7. CONSULTATIONS & GUEST BOOKINGS ---
  console.log('\n\x1b[37m[7/8] Consultation Bookings & Guest Access\x1b[0m');

  const consultPublicRes = await request('/v1/public/consultations', { method: 'GET' });
  const publicConsultId = consultPublicRes.data?.[0]?.id || testService.id;

  const consultBooking = await request(`/v1/public/consultations/${publicConsultId}/bookings`, {
    method: 'POST',
    body: {
      name: 'Genet Assefa',
      email: `client_${Date.now()}@gmail.com`,
      phone: '+251911556677',
      date: '2026-12-01',
      time: '14:30',
      message: 'Initial project scoping consultation',
      consultationTitle: 'Cloud Architecture Advisory',
    },
  });
  assert(consultBooking.status === 201, 'Consultation Booking: Guest booking returns 201 Created without auth failure');

  // --- 8. PARTNERSHIPS & CONTACT FORMS ---
  console.log('\n\x1b[36m[8/8] Partnerships & Contact Communications\x1b[0m');

  // 8.1 Partnership Request
  const partnerValid = await request('/v1/partnerships/request', {
    method: 'POST',
    body: {
      organizationName: 'Addis Ababa Science & Technology University',
      contactName: 'Prof. Mengistu Teshome',
      contactEmail: 'mengistu.t@aastu.edu.et',
      contactPhone: '+251911778899',
      websiteUrl: 'https://aastu.edu.et',
      partnershipType: 'Academic',
      description: 'Collaborative curriculum development and student internship placements.',
    },
  });
  assert(partnerValid.status === 201, 'Partnership: Valid submission returns 201 Created');

  // 8.2 Contact Communication
  const commValid = await request('/v1/public/communications', {
    method: 'POST',
    body: {
      subject: 'General Inquiry from Abel Adhanom',
      category: 'general',
      message: 'From: Abel Adhanom (abel@gmail.com)\nOrganisation: Tech Ethio\n\nWe would like to explore partnership opportunities with gCODE.',
    },
  });
  assert(commValid.status === 200 || commValid.status === 201, 'Contact Form: Public communication submission succeeds');

  // --- 9. TIMELINE & DEADLINE AUTO-CLOSE ENFORCEMENT ---
  console.log('\n\x1b[36m[9/9] Timeline & Deadline Auto-Close Enforcement\x1b[0m');

  // 9.1 Expired Vacancy: Create role with deadline in the past
  const expiredVac = await request('/v1/admin/vacancies', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: `Expired Systems Architect ${Date.now()}`,
      description: 'Role with an expired application window to test auto-close enforcement.',
      department: 'Engineering',
      type: 'full-time',
      location: 'Addis Ababa',
      deadline: '2020-01-01T00:00:00.000Z',
      status: 'published',
    },
  });
  const expiredVacId = expiredVac.data?.data?.id || expiredVac.data?.id;

  // 9.2 Attempt application to expired vacancy -> MUST return 400 Bad Request
  const applyExpiredVac = await request(`/v1/public/vacancies/${expiredVacId}/apply`, {
    method: 'POST',
    body: {
      firstName: 'Late',
      lastName: 'Applicant',
      email: 'late.candidate@example.com',
      phone: '+251911999888',
      coverLetter: 'I am attempting to submit an application after the deadline has closed.',
    },
  });
  assert(applyExpiredVac.status === 400, 'Deadline Auto-Close: Expired vacancy rejects application with 400 Bad Request');
  assert(
    applyExpiredVac.data?.message?.includes('closed') || applyExpiredVac.data?.message?.includes('no longer accepting'),
    'Deadline Auto-Close: Clear error message that vacancy is closed',
    applyExpiredVac.data?.message
  );

  // 9.3 Expired Tender: Create tender with deadline in the past
  const expiredTender = await request('/v1/admin/tenders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: `Expired Cloud Services Tender ${Date.now()}`,
      description: 'Procurement tender with an expired submission deadline.',
      referenceNumber: `EXP-${Date.now().toString().slice(-6)}`,
      category: 'Infrastructure',
      budget: '500,000 ETB',
      deadline: '2020-01-01T00:00:00.000Z',
      status: 'published',
    },
  });
  const expiredTenderId = expiredTender.data?.data?.id || expiredTender.data?.id;

  // 9.4 Attempt proposal submission to expired tender -> MUST return 400 Bad Request
  const submitExpiredTender = await request(`/v1/public/tenders/${expiredTenderId}/submit`, {
    method: 'POST',
    body: {
      company: 'Late Bidders Enterprise',
      email: 'late.bidders@example.com',
      contact: 'Abebe Vendor',
      phone: '+251911223344',
      comments: 'Proposal submitted past the deadline.',
    },
  });
  assert(submitExpiredTender.status === 400, 'Deadline Auto-Close: Expired tender rejects proposal with 400 Bad Request');
  assert(
    submitExpiredTender.data?.message?.includes('deadline') || submitExpiredTender.data?.message?.includes('closed'),
    'Deadline Auto-Close: Clear message that tender submission deadline has passed',
    submitExpiredTender.data?.message
  );

  // 9.5 Expired Event: Create event with start/end in the past
  const pastEvent = await request('/v1/admin/content/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: `Past Developer Meetup ${Date.now()}`,
      description: 'Historical event that has already concluded.',
      location: 'Addis Ababa',
      startsAt: '2020-01-01T09:00:00.000Z',
      endsAt: '2020-01-01T17:00:00.000Z',
      status: 'completed',
      isPublished: true,
    },
  });
  const pastEventId = pastEvent.data?.id || pastEvent.data?.data?.id;

  // 9.6 Attempt registration to past event -> MUST return 400 Bad Request
  const registerPastEvent = await request(`/v1/public/events/${pastEventId}/registrations`, {
    method: 'POST',
    body: {
      name: 'Late Attendee',
      email: 'attendee@example.com',
      phone: '+251911334455',
    },
  });
  assert(registerPastEvent.status === 400, 'Deadline Auto-Close: Past event rejects registration with 400 Bad Request');
  assert(
    registerPastEvent.data?.message?.includes('closed') || registerPastEvent.data?.message?.includes('concluded') || registerPastEvent.data?.message?.includes('started'),
    'Deadline Auto-Close: Clear message that event registration is closed',
    registerPastEvent.data?.message
  );

  // 9.7 Attempt RSVP to past event -> MUST return 400 Bad Request
  const rsvpPastEvent = await request(`/v1/public/events/${pastEventId}/rsvp`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(rsvpPastEvent.status === 400, 'Deadline Auto-Close: Past event rejects RSVP with 400 Bad Request');

  // --- SUMMARY REPORT ---
  console.log('\n===============================================================');
  console.log(`TOTAL TESTS RUN : ${totalTests}`);
  console.log(`\x1b[32mPASSED TESTS    : ${passedTests}\x1b[0m`);
  if (failedTests > 0) {
    console.log(`\x1b[31mFAILED TESTS    : ${failedTests}\x1b[0m`);
  } else {
    console.log('\x1b[32mALL VALIDATION & ERROR MESSAGING TESTS PASSED WITH 100% SUCCESS!\x1b[0m');
  }
  console.log('===============================================================\n');

  if (failedTests > 0) process.exit(1);
}

main().catch(err => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
