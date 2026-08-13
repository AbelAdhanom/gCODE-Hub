export interface CategoryWithChildren {
  id: string;
  name: string;
  slug: string;
  type: string;
  description?: string;
  parentId?: string;
  parent?: CategoryWithChildren | null;
  children?: CategoryWithChildren[];
  tags: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
}

export interface PaginatedCategories {
  data: CategoryWithChildren[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface DependencyCount {
  products: number;
  services: number;
  jobs: number;
  tenders: number;
  total: number;
}