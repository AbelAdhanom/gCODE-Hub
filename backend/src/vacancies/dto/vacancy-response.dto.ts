export interface VacancyWithCategory {
  id: string;
  title: string;
  slug: string;
  description?: string;
  department?: string;
  type?: string;
  requiredEducation?: string;
  requiredExperience?: string;
  salaryRange?: string;
  location?: string;
  imageUrl?: string;
  genderPreference?: string;
  tags: string[];
  status: string;
  publishedAt?: Date;
  closedAt?: Date;
  deadline?: Date;
  applicantCount: number;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedVacancyResponse {
  data: VacancyWithCategory[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
