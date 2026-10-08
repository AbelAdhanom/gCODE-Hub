import { Injectable, Logger } from '@nestjs/common';
import * as https from 'https';
import * as http from 'http';

/**
 * LMS API Client Service
 * 
 * Integrates with external Learning Management System (LMS)
 * Handles authentication, API calls, and error management
 * 
 * Supported LMS Systems:
 * - Moodle (API v3.0+)
 * - Canvas LMS
 * - Brightspace D2L
 * - Custom SOAP/REST APIs
 */
@Injectable()
export class LmsClientService {
  private readonly logger = new Logger('LmsClientService');
  private readonly lmsBaseUrl = process.env.LMS_API_URL || 'http://localhost:8080';
  private readonly lmsApiToken = process.env.LMS_API_TOKEN || 'test-token-123';
  private readonly lmsApiKey = process.env.LMS_API_KEY || '';
  private readonly lmsUsername = process.env.LMS_USERNAME || '';
  private readonly lmsPassword = process.env.LMS_PASSWORD || '';
  private readonly lmsSystemType = process.env.LMS_SYSTEM || 'moodle'; // moodle, canvas, d2l, custom

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  /**
   * GCH-143: LMS API Endpoints Documentation
   * 
   * MOODLE API:
   * - GET /webservice/rest/server.php?wsfunction=core_course_get_courses&moodlewsrestformat=json
   * - GET /webservice/rest/server.php?wsfunction=core_course_get_contents&courseid=1&moodlewsrestformat=json
   * - GET /webservice/rest/server.php?wsfunction=core_user_get_users_by_field&field=id&values[0]=1&moodlewsrestformat=json
   * 
   * CANVAS API:
   * - GET /api/v1/courses
   * - GET /api/v1/courses/:id/modules
   * - GET /api/v1/users/:id
   * 
   * D2L API:
   * - GET /d2l/api/le/{version}/courses/
   * - GET /d2l/api/le/{version}/courses/{courseId}/content/
   * - GET /d2l/api/lp/{version}/users/{userId}
   */

  async getCourses(params?: {
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
    try {
      this.logger.log(`📚 Fetching courses from ${this.lmsSystemType} LMS...`);

      let endpoint = '';
      let options: any = {};

      if (this.lmsSystemType === 'moodle') {
        endpoint = `/webservice/rest/server.php?wsfunction=core_course_get_courses&moodlewsrestformat=json&wstoken=${this.lmsApiToken}`;
      } else if (this.lmsSystemType === 'canvas') {
        endpoint = `/api/v1/courses?per_page=${params?.limit || 100}&page=${(params?.offset || 0) / (params?.limit || 100) + 1}`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      } else if (this.lmsSystemType === 'd2l') {
        endpoint = `/d2l/api/le/1.0/courses/`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      }

      const data = await this.makeRequest('GET', endpoint, null, options);
      
      this.logger.log(`✅ Successfully fetched ${Array.isArray(data) ? data.length : 1} courses`);
      return Array.isArray(data) ? data : [data];
    } catch (error) {
      this.logger.error(`❌ Failed to fetch courses: ${this.getErrorMessage(error)}`);
      throw error;
    }
  }

  async getCourseDetails(courseId: string | number): Promise<any> {
    try {
      this.logger.log(`📖 Fetching details for course ${courseId}...`);

      let endpoint = '';
      let options: any = {};

      if (this.lmsSystemType === 'moodle') {
        endpoint = `/webservice/rest/server.php?wsfunction=core_course_get_contents&courseid=${courseId}&moodlewsrestformat=json&wstoken=${this.lmsApiToken}`;
      } else if (this.lmsSystemType === 'canvas') {
        endpoint = `/api/v1/courses/${courseId}`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      } else if (this.lmsSystemType === 'd2l') {
        endpoint = `/d2l/api/le/1.0/courses/${courseId}`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      }

      const data = await this.makeRequest('GET', endpoint, null, options);
      return data;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch course ${courseId}: ${this.getErrorMessage(error)}`);
      throw error;
    }
  }

  async getTrainer(trainerId: string | number): Promise<any> {
    try {
      this.logger.log(`👤 Fetching trainer ${trainerId} from LMS...`);

      let endpoint = '';
      let options: any = {};

      if (this.lmsSystemType === 'moodle') {
        endpoint = `/webservice/rest/server.php?wsfunction=core_user_get_users_by_field&field=id&values[0]=${trainerId}&moodlewsrestformat=json&wstoken=${this.lmsApiToken}`;
      } else if (this.lmsSystemType === 'canvas') {
        endpoint = `/api/v1/users/${trainerId}`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      } else if (this.lmsSystemType === 'd2l') {
        endpoint = `/d2l/api/lp/1.0/users/${trainerId}`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      }

      const data = await this.makeRequest('GET', endpoint, null, options);
      return Array.isArray(data) ? data[0] : data;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch trainer ${trainerId}: ${this.getErrorMessage(error)}`);
      throw error;
    }
  }

  async authenticate(): Promise<boolean> {
    try {
      this.logger.log(`🔐 Authenticating with ${this.lmsSystemType} LMS...`);

      let endpoint = '';
      let options: any = {};

      if (this.lmsSystemType === 'moodle') {
        endpoint = `/webservice/rest/server.php?wsfunction=core_webservice_get_site_info&moodlewsrestformat=json&wstoken=${this.lmsApiToken}`;
      } else if (this.lmsSystemType === 'canvas') {
        endpoint = `/api/v1/users/self`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      } else if (this.lmsSystemType === 'd2l') {
        endpoint = `/d2l/api/lp/1.0/users/whoami`;
        options = { headers: { Authorization: `Bearer ${this.lmsApiToken}` } };
      }

      const response = await this.makeRequest('GET', endpoint, null, options);
      this.logger.log(`✅ Authentication successful`);
      return true;
    } catch (error) {
      this.logger.error(`❌ Authentication failed: ${this.getErrorMessage(error)}`);
      return false;
    }
  }

  /**
   * GCH-144: LMS API Client Wrapper
   * Generic HTTP request handler with retry logic and error handling
   */
  private async makeRequest(
    method: string,
    endpoint: string,
    body?: any,
    options?: any,
    retries = 3,
  ): Promise<any> {
    const url = new URL(this.lmsBaseUrl + endpoint);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    const requestOptions = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options?.headers,
      },
      timeout: 10000,
    };

    return new Promise((resolve, reject) => {
      const request = client.request(url, requestOptions, (res) => {
        let data = '';

        res.on('data', chunk => (data += chunk));

        res.on('end', () => {
          try {
            const parsed = data ? JSON.parse(data) : {};
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsed);
            } else if (res.statusCode === 401 || res.statusCode === 403) {
              reject(new Error(`Authentication failed: ${res.statusMessage}`));
            } else {
              reject(new Error(`LMS API error: ${res.statusCode} ${res.statusMessage}`));
            }
          } catch (e) {
            reject(new Error(`Failed to parse LMS response: ${this.getErrorMessage(e)}`));
          }
        });
      });

      request.on('error', (error) => {
        if (retries > 0) {
          this.logger.warn(`Request failed, retrying... (${retries} attempts left)`);
          setTimeout(() => {
            this.makeRequest(method, endpoint, body, options, retries - 1)
              .then(resolve)
              .catch(reject);
          }, 1000);
        } else {
          reject(error);
        }
      });

      request.on('timeout', () => {
        request.destroy();
        reject(new Error('LMS API request timeout'));
      });

      if (body) {
        request.write(JSON.stringify(body));
      }

      request.end();
    });
  }

  /**
   * Test connection to LMS
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const isAuthenticated = await this.authenticate();
      if (isAuthenticated) {
        const courses = await this.getCourses({ limit: 1 });
        return {
          success: true,
          message: `✅ LMS connected successfully (${this.lmsSystemType}). Found ${courses.length} course(s).`,
        };
      }
      return { success: false, message: '❌ LMS authentication failed' };
    } catch (error) {
      return {
        success: false,
        message: `❌ LMS connection failed: ${this.getErrorMessage(error)}`,
      };
    }
  }
}
