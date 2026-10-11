export const generateRef = (prefix = 'REF') => {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${ts}-${rand}`;
};

const dateLocale = () => localStorage.getItem('language') === 'am' ? 'am-ET-u-ca-gregory' : 'en-GB';

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(dateLocale(), {
    day: 'numeric', month: 'short', year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString(dateLocale(), {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const vacancyTitleKeys = {
  'business-development-executive': 'businessDevelopmentExecutive',
  'ux-ui-designer': 'uxUiDesigner',
  'project-manager': 'projectManager',
  'senior-frontend-developer': 'seniorFrontendDeveloper',
  'junior-frontend-developer': 'juniorFrontendDeveloper',
};

const vacancyDepartmentKeys = {
  Sales: 'sales',
  Design: 'design',
  Operations: 'operations',
  Engineering: 'engineering',
};

const vacancyLocationKeys = {
  'Addis Abeba, Ethiopia': 'addisAbabaEthiopia',
  'Hybrid – Addis Abeba': 'hybridAddisAbaba',
  'Remote / Addis Abeba': 'remoteAddisAbaba',
  Mekelle: 'mekelle',
};

export const localizeVacancyDisplay = (vacancy, t) => {
  if (!vacancy) return vacancy;
  const type = String(vacancy.type || '').toLowerCase().replace(/[-_ ]/g, '');
  const typeKey = { fulltime: 'fullTime', contract: 'contract', parttime: 'partTime' }[type];
  const titleKey = vacancyTitleKeys[vacancy.slug];
  const departmentKey = vacancyDepartmentKeys[vacancy.department];
  const locationKey = vacancyLocationKeys[vacancy.location];
  const salary = vacancy.salary || vacancy.salaryRange || t('vacancies.competitiveSalary');

  return {
    ...vacancy,
    displayTitle: titleKey ? t(`vacancies.jobTitles.${titleKey}`, { defaultValue: vacancy.title }) : vacancy.title,
    displayDepartment: departmentKey ? t(`vacancies.departments.${departmentKey}`, { defaultValue: vacancy.department }) : vacancy.department,
    displayLocation: locationKey ? t(`vacancies.locations.${locationKey}`, { defaultValue: vacancy.location }) : vacancy.location,
    displayType: typeKey ? t(`vacancies.types.${typeKey}`, { defaultValue: vacancy.type }) : vacancy.type,
    displaySalary: localStorage.getItem('language') === 'am'
      ? String(salary).replace(/\bBirr\b/g, 'ብር').replace(/\/mo\b/g, '/ወር').replace(/\bcommission\b/gi, 'ኮሚሽን')
      : salary,
  };
};

export const daysUntil = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

export const fileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
