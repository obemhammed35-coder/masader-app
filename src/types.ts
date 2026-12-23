export type Language = 'ar' | 'en';

export type ResourceType = 'lecture' | 'summary' | 'video' | 'reference' | 'exam';

export type DashboardSection = 'overview' | 'courses' | 'resources' | 'pinned';

export interface StudentProfile {
  uid: string;
  displayName: string;
  email: string;
  university: string;
  major: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  instructor: string;
  semester: string;
  credits: number;
  notes: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CourseInput {
  code: string;
  title: string;
  instructor: string;
  semester: string;
  credits: number;
  notes: string;
}

export interface StudyResource {
  id: string;
  courseId: string;
  title: string;
  url: string;
  type: ResourceType;
  description: string;
  isPinned: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StudyResourceInput {
  courseId: string;
  title: string;
  url: string;
  type: ResourceType;
  description: string;
  isPinned: boolean;
}

export type AuthScreenMode = 'login' | 'signup' | 'verify' | 'reset';
