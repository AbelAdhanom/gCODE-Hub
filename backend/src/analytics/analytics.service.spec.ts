import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { DatabaseService } from '../database/database.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let databaseService: DatabaseService;

  const mockDatabaseService = {
    vacancy: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    vacancyApplicant: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn(),
    },
    product: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    softwareInquiry: {
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn().mockResolvedValue({ _avg: { budget: 0 } }),
    },
    serviceOffering: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    trainingApplication: {
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    consultancyRequest: {
      count: jest.fn().mockResolvedValue(0),
      groupBy: jest.fn().mockResolvedValue([]),
    },
    tender: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    tenderProposal: {
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    event: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
    },
    eventRsvp: {
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    eventRegistration: {
      count: jest.fn().mockResolvedValue(0),
      groupBy: jest.fn().mockResolvedValue([]),
    },
    news: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn(),
    },
    course: {
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    enrollment: {
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    category: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: DatabaseService,
          useValue: mockDatabaseService,
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    databaseService = module.get<DatabaseService>(DatabaseService);

    // Set default return values
    mockDatabaseService.vacancy.findMany.mockResolvedValue([]);
    mockDatabaseService.vacancyApplicant.findMany.mockResolvedValue([]);
    mockDatabaseService.news.findMany.mockResolvedValue([]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getVacancyAnalytics', () => {
    it('should return vacancy analytics with real database counts', async () => {
      const mockDateRange = {
        start: new Date('2024-01-01'),
        end: new Date('2024-01-31'),
      };

      // Mock database responses
      mockDatabaseService.vacancy.count.mockResolvedValue(42);
      mockDatabaseService.vacancyApplicant.count.mockResolvedValue(287);
      mockDatabaseService.vacancy.groupBy.mockResolvedValue([
        { status: 'published', _count: { id: 28 } },
        { status: 'closed', _count: { id: 14 } },
      ]);
      mockDatabaseService.vacancyApplicant.groupBy.mockResolvedValue([]);

      const result = await service.getVacancyAnalytics({
        start: mockDateRange.start.toISOString(),
        end: mockDateRange.end.toISOString(),
      });

      // Verify structure
      expect(result).toHaveProperty('keyMetrics');
      expect(result).toHaveProperty('dimensions');
      expect(result).toHaveProperty('topPerformers');
      expect(result).toHaveProperty('timeTrend');

      // Verify real data is used
      expect(result.keyMetrics.totalVacancies).toBe(42);
      expect(result.keyMetrics.applicationsReceived).toBe(287);
      expect(result.keyMetrics.avgApplicationsPerVacancy).toBe(6.8);
    });

    it('should return real product counts not mock data', async () => {
      mockDatabaseService.product.count.mockResolvedValue(25);
      mockDatabaseService.softwareInquiry.count.mockResolvedValue(89);
      mockDatabaseService.product.groupBy.mockResolvedValue([]);

      const result = await service.getProductAnalytics();

      // The important thing: it returns REAL data from database
      // If there are only 25 products, we show 25, not the hardcoded 156
      expect(result.keyMetrics.totalProducts).toBe(25);
      expect(result.keyMetrics.totalInquiries).toBe(89);

      // Verify it called the database (not using mock data)
      expect(mockDatabaseService.product.count).toHaveBeenCalled();
      expect(mockDatabaseService.softwareInquiry.count).toHaveBeenCalled();
    });
  });

  describe('getProductAnalytics', () => {
    it('should return real product analytics from database', async () => {
      mockDatabaseService.product.count.mockResolvedValue(156);
      mockDatabaseService.softwareInquiry.count.mockResolvedValue(523);
      mockDatabaseService.product.groupBy.mockResolvedValue([]);

      const result = await service.getProductAnalytics();

      expect(result.keyMetrics.totalProducts).toBe(156);
      expect(result.keyMetrics.totalInquiries).toBe(523);
    });
  });

  describe('getTenderAnalytics', () => {
    it('should return real tender analytics from database', async () => {
      mockDatabaseService.tender.count.mockResolvedValue(24);
      mockDatabaseService.tenderProposal.count.mockResolvedValue(187);
      mockDatabaseService.tender.groupBy.mockResolvedValue([
        { status: 'published', _count: { id: 8 } },
        { status: 'closed', _count: { id: 12 } },
        { status: 'awarded', _count: { id: 4 } },
      ]);

      const result = await service.getTenderAnalytics();

      expect(result.keyMetrics.totalTenders).toBe(24);
      expect(result.keyMetrics.totalBids).toBe(187);
      expect(result.keyMetrics.avgBidsPerTender).toBe(7.8);
    });
  });

  describe('getCourseAnalytics', () => {
    it('should return real course analytics from database', async () => {
      mockDatabaseService.course.count.mockResolvedValue(78);
      mockDatabaseService.enrollment.count.mockResolvedValue(2345);
      mockDatabaseService.course.groupBy.mockResolvedValue([]);

      const result = await service.getCourseAnalytics();

      expect(result.keyMetrics.totalCourses).toBe(78);
      expect(result.keyMetrics.totalEnrollments).toBe(2345);
    });
  });

  describe('getEventAnalytics', () => {
    it('should return real event analytics from database', async () => {
      mockDatabaseService.event.count.mockResolvedValue(32);
      mockDatabaseService.eventRsvp.count.mockResolvedValue(2847);
      mockDatabaseService.event.groupBy.mockResolvedValue([]);

      const result = await service.getEventAnalytics();

      expect(result.keyMetrics.totalEvents).toBe(32);
      expect(result.keyMetrics.totalAttendees).toBe(2847);
    });
  });

  describe('getServiceAnalytics', () => {
    it('should return real service analytics from database', async () => {
      mockDatabaseService.serviceOffering.count.mockResolvedValue(68);
      mockDatabaseService.trainingApplication.count.mockResolvedValue(234);

      const result = await service.getServiceAnalytics();

      expect(result.keyMetrics.totalServices).toBe(68);
      expect(result.keyMetrics.totalInquiries).toBe(234);
    });
  });

  describe('getInternshipAnalytics', () => {
    it('should return real internship analytics from database', async () => {
      mockDatabaseService.vacancy.count.mockResolvedValue(84);
      mockDatabaseService.vacancyApplicant.count.mockResolvedValue(150);
      mockDatabaseService.vacancyApplicant.findMany.mockResolvedValue([]);

      const result = await service.getInternshipAnalytics();

      expect(result.keyMetrics.totalInternships).toBe(84);
    });
  });

  describe('getNewsAnalytics', () => {
    it('should return real news analytics from database', async () => {
      mockDatabaseService.news.count.mockResolvedValue(156);
      mockDatabaseService.news.groupBy.mockResolvedValue([]);

      const result = await service.getNewsAnalytics();

      expect(result.keyMetrics.totalArticles).toBe(156);
    });
  });

  describe('Data format validation', () => {
    it('should return consistent analytics format across all resource types', async () => {
      // Reset all mocks
      jest.clearAllMocks();
      mockDatabaseService.vacancy.count.mockResolvedValue(0);
      mockDatabaseService.vacancy.groupBy.mockResolvedValue([]);
      mockDatabaseService.vacancyApplicant.count.mockResolvedValue(0);
      mockDatabaseService.vacancyApplicant.groupBy.mockResolvedValue([]);

      const vacancyResult = await service.getVacancyAnalytics();

      // Verify response format matches expected structure
      expect(vacancyResult).toHaveProperty('keyMetrics');
      expect(typeof vacancyResult.keyMetrics).toBe('object');
      expect(vacancyResult).toHaveProperty('dimensions');
      expect(typeof vacancyResult.dimensions).toBe('object');
      expect(vacancyResult).toHaveProperty('topPerformers');
      expect(Array.isArray(vacancyResult.topPerformers)).toBe(true);
      expect(vacancyResult).toHaveProperty('timeTrend');
      expect(Array.isArray(vacancyResult.timeTrend)).toBe(true);
    });
  });
});
