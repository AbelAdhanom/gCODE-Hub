export interface ServiceOfferingWithCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  price?: number;
  currency: string;
  duration?: string;
  targetAudience?: string;
  categoryId?: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  tags: string[];
  isPublished: boolean;
  isArchived: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedServiceOfferings {
  data: ServiceOfferingWithCategory[];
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
