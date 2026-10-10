import { apiService } from './api';

export class PartnershipsApiService {
  async submitRequest(data) {
    return apiService.post('/v1/partnerships/request', data);
  }
}

export const partnershipsApi = new PartnershipsApiService();
