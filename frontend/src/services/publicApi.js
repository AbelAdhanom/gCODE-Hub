import { apiService } from './api.js';

const unwrap = r => r && typeof r === 'object' && 'data' in r ? r.data : r;
const collection = r => {
  const v = unwrap(r);
  if (Array.isArray(v)) return translateContent(v);
  if (v && Array.isArray(v.items)) return translateContent(v.items);
  if (v && Array.isArray(v.results)) return translateContent(v.results);
  if (v && Array.isArray(v.data)) return translateContent(v.data);
  return [];
};

/**
 * Get the current language from localStorage or default to 'en'
 */
const getLanguage = () => {
  return localStorage.getItem('language') || localStorage.getItem('gcode-language') || 'en';
};

const withLanguage = url => url;

const translateContent = value => {
  if (Array.isArray(value)) return value.map(translateContent);
  if (!value || typeof value !== 'object' || getLanguage() !== 'am') return value;

  return Object.entries(value).reduce((translated, [key, field]) => {
    if (key.endsWith('Am')) return translated;
    const amValue = value[`${key}Am`];
    translated[key] = amValue !== undefined && amValue !== null && amValue !== ''
      ? amValue
      : translateContent(field);
    return translated;
  }, {});
};

const normalizeEvent = (event) => {
  if (!event) return event;
  const startsAt = event.startsAt || event.date;
  const dateObj = startsAt ? new Date(startsAt) : null;
  const registeredCount = event._count?.registrations ?? (typeof event.registeredCount === 'number' ? event.registeredCount : 0);
  return {
    ...event,
    date: dateObj ? dateObj.toISOString().split('T')[0] : null,
    time: dateObj ? dateObj.toTimeString().slice(0, 5) : null,
    imageUrl: event.imageUrl || event.image,
    registeredCount,
    capacity: event.capacity ?? 100,
    fee: event.fee || (event.feeAmount ? `ETB ${event.feeAmount}` : 'Free'),
    feeAmount: typeof event.feeAmount === 'number' ? event.feeAmount : (event.fee && event.fee.toLowerCase().includes('etb') ? parseInt(event.fee.replace(/\D/g, ''), 10) || 0 : 0),
  };
};

const normalizeEvents = (events) => {
  if (!Array.isArray(events)) return events;
  return events.map(normalizeEvent);
};

const normalizeNews = (news) => {
  if (!news) return news;
  return {
    ...news,
    imageUrl: news.coverImageUrl || news.image,
  };
};

const normalizeNewsList = (news) => {
  if (!Array.isArray(news)) return news;
  return news.map(normalizeNews);
};

const normalizeNotification = (n) => {
  if (!n) return n;
  return {
    ...n,
    message: n.message || n.body || n.description,
    read: n.read !== undefined ? n.read : (n.status === 'read'),
  };
};

const normalizeNotifications = (ns) => {
  if (!Array.isArray(ns)) return ns;
  return ns.map(normalizeNotification);
};
const auth = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};
const resource = r => {
  const v = unwrap(r);
  if (v && v.item && typeof v.item === 'object') return translateContent(v.item);
  if (v && v.result && typeof v.result === 'object') return translateContent(v.result);
  return translateContent(v);
};
export const isNetworkError = e => {
  const m = String(e?.message || '').toLowerCase();
  return m.includes('failed to fetch') || m.includes('networkerror') || m.includes('network request failed') || m.includes('load failed');
};

class PublicApiService {
  async getCourses() {
    return collection(await apiService.get(withLanguage('/v1/public/courses')));
  }
  async getCourse(slug) {
    return resource(await apiService.get(withLanguage(`/v1/public/courses/${slug}`)));
  }
  async enrollCourse(id, data) {
    return resource(await apiService.post(`/v1/public/courses/${id}/enroll`, data));
  }
  async getTestimonials() {
    return collection(await apiService.get('/testimonials'));
  }
  async getTeam() {
    return collection(await apiService.get('/team'));
  }
  async getPortfolio() {
    return collection(await apiService.get('/portfolio'));
  }
  async getProducts() {
    return collection(await apiService.get(withLanguage('/products')));
  }
  async getProduct(slug) {
    return resource(await apiService.get(withLanguage(`/products/${slug}`)));
  }
  async getTenders() {
    return collection(await apiService.get(withLanguage('/tenders')));
  }
  async getTender(slug) {
    return resource(await apiService.get(withLanguage(`/tenders/${slug}`)));
  }
  async getJobs() {
    return collection(await apiService.get(withLanguage('/jobs')));
  }
  async getJob(slug) {
    return resource(await apiService.get(withLanguage(`/jobs/${slug}`)));
  }
  async getInternships() {
    const data = collection(await apiService.get(withLanguage('/v1/public/vacancies/internships')));
    return data.filter(item => (item.type || '').toLowerCase() === 'internship');
  }
  async getInternship(id) {
    try {
      return resource(await apiService.get(withLanguage(`/v1/public/vacancies/internships/${id}`)));
    } catch {
      return resource(await apiService.get(withLanguage(`/v1/public/vacancies/${id}`)));
    }
  }
  async applyInternship(id, data) {
    return resource(await apiService.post(`/v1/public/vacancies/internships/${id}/applications`, data, auth()));
  }
  async getMyApplications() {
    return collection(await apiService.get('/v1/public/vacancies/internship-applications/me', auth()));
  }
  async getServices() {
    return collection(await apiService.get(withLanguage('/v1/public/services')));
  }
  async getService(slug) {
    return resource(await apiService.get(withLanguage(`/v1/public/services/${slug}`)));
  }
  async getConsultations() {
    return collection(await apiService.get(withLanguage('/v1/public/consultations')));
  }
  async getConsultation(id) {
    return resource(await apiService.get(withLanguage(`/v1/public/consultations/${id}`)));
  }
  async bookConsultation(id, data) {
    return resource(await apiService.post(`/v1/public/consultations/${id}/bookings`, data, auth()));
  }
  async getMyConsultations() {
    return collection(await apiService.get('/v1/consultations/mine', auth()));
  }
  async getMyTrainingApplications() {
    return collection(await apiService.get('/v1/training-applications/mine', auth()));
  }
  async applyForTraining(serviceId, data) {
    return resource(await apiService.post(`/v1/public/services/${serviceId}/applications`, data, auth()));
  }
  async getEvents() {
    return normalizeEvents(collection(await apiService.get(withLanguage('/v1/public/events'))));
  }
  async getEvent(id) {
    return normalizeEvent(resource(await apiService.get(withLanguage(`/v1/public/events/${id}`))));
  }
  async registerEvent(id, data) {
    return resource(await apiService.post(`/v1/public/events/${id}/registrations`, data, auth()));
  }
  async getNews() {
    return normalizeNewsList(collection(await apiService.get(withLanguage('/v1/public/news'))));
  }
  async getNewsItem(id) {
    return normalizeNews(resource(await apiService.get(withLanguage(`/v1/public/news/${id}`))));
  }
  async getNotifications() {
    return normalizeNotifications(collection(await apiService.get('/v1/public/notifications', auth())));
  }
  async markNotificationRead(id) {
    return resource(await apiService.patch(`/v1/public/notifications/${id}/read`, undefined, auth()));
  }
  async markAllNotificationsRead() {
    return resource(await apiService.patch('/v1/public/notifications/read-all', undefined, auth()));
  }
  // Communications
  async sendCommunication(data) {
    return resource(await apiService.post('/v1/public/communications', data, auth()));
  }
  async getMyCommunications() {
    return collection(await apiService.get('/v1/public/communications/my-tickets', auth()));
  }
  async getCommunicationById(id) {
    return resource(await apiService.get(`/v1/public/communications/my-tickets/${id}`, auth()));
  }
  async replyToCommunication(id, message) {
    return resource(await apiService.post(`/v1/public/communications/my-tickets/${id}/reply`, { message }, auth()));
  }

  async health() {
    return apiService.get('/health');
  }

  // FAQs
  async getFaqs() {
    return collection(await apiService.get(withLanguage('/v1/faqs')));
  }
}

export const publicApi = new PublicApiService();