export interface ApplicantWithUser {
  id: string;
  vacancyId: string;
  vacancy?: {
    id: string;
    title: string;
    department?: string;
  };
  userId: string;
  user?: {
    id: string;
    email: string;
    fullName?: string;
    profile?: {
      phone?: string;
      avatarUrl?: string;
    };
  };
  cvUrl?: string;
  coverLetter?: string;
  status: string;
  pipelineStage: string;
  rating?: number;
  notes?: string;
  interviewDates: Date[];
  appliedAt: Date;
  updatedAt: Date;
  statusChangedAt: Date;
}

export interface PaginatedApplicantResponse {
  data: ApplicantWithUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PipelineCountByStage {
  applied: number;
  shortlisted: number;
  interviewed: number;
  offered: number;
  rejected: number;
  hired: number;
}
