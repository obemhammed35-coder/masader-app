import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  Course,
  CourseInput,
  ResourceType,
  StudentProfile,
  StudyResource,
  StudyResourceInput,
} from '../types';

const VALID_RESOURCE_TYPES: ResourceType[] = [
  'lecture',
  'summary',
  'video',
  'reference',
  'exam',
];

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return Date.now();
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const candidate =
    trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString().slice(0, 2048);
  } catch {
    return '';
  }
}

export function safeOpenHref(raw: string): string | undefined {
  const sanitized = sanitizeExternalUrl(raw);
  return sanitized || undefined;
}

export function normalizeCourseInput(input: CourseInput): CourseInput {
  const creditsNum = Number(input.credits);
  return {
    code: input.code.trim().toUpperCase().slice(0, 24),
    title: input.title.trim().slice(0, 140),
    instructor: input.instructor.trim().slice(0, 100),
    semester: input.semester.trim().slice(0, 60),
    credits: Number.isFinite(creditsNum)
      ? Math.max(0, Math.min(20, Math.round(creditsNum)))
      : 3,
    notes: input.notes.trim().slice(0, 1000),
  };
}

export function normalizeResourceInput(
  input: StudyResourceInput,
): StudyResourceInput {
  const type = VALID_RESOURCE_TYPES.includes(input.type)
    ? input.type
    : 'reference';
  return {
    courseId: input.courseId.trim(),
    title: input.title.trim().slice(0, 180),
    url: sanitizeExternalUrl(input.url),
    type,
    description: input.description.trim().slice(0, 1200),
    isPinned: Boolean(input.isPinned),
  };
}

export async function ensureStudentProfile(params: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<StudentProfile> {
  const path = `users/${params.uid}`;
  const ref = doc(db, 'users', params.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: params.uid,
        displayName:
          typeof data.displayName === 'string' && data.displayName.trim()
            ? data.displayName
            : params.displayName,
        email:
          typeof data.email === 'string' && data.email.trim()
            ? data.email
            : params.email,
        university: typeof data.university === 'string' ? data.university : '',
        major: typeof data.major === 'string' ? data.major : '',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    }

    const newProfile = {
      displayName: params.displayName.trim().slice(0, 80),
      email: params.email.trim().slice(0, 160),
      university: '',
      major: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile, { merge: true });
    return {
      uid: params.uid,
      displayName: newProfile.displayName,
      email: newProfile.email,
      university: '',
      major: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentProfile(
  uid: string,
  updates: Pick<StudentProfile, 'displayName' | 'university' | 'major'>,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await setDoc(
      ref,
      {
        displayName: updates.displayName.trim().slice(0, 80),
        university: updates.university.trim().slice(0, 120),
        major: updates.major.trim().slice(0, 120),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToCourses(
  uid: string,
  onData: (courses: Course[]) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  const path = `users/${uid}/courses`;
  const q = query(collection(db, 'users', uid, 'courses'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Course[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          code: typeof data.code === 'string' ? data.code : '',
          title: typeof data.title === 'string' ? data.title : '',
          instructor: typeof data.instructor === 'string' ? data.instructor : '',
          semester: typeof data.semester === 'string' ? data.semester : '',
          credits: typeof data.credits === 'number' ? data.credits : 0,
          notes: typeof data.notes === 'string' ? data.notes : '',
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeToResources(
  uid: string,
  onData: (resources: StudyResource[]) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  const path = `users/${uid}/resources`;
  const q = query(collection(db, 'users', uid, 'resources'), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudyResource[] = snapshot.docs.map((d) => {
        const data = d.data();
        const rawType = data.type as ResourceType;
        return {
          id: d.id,
          courseId: typeof data.courseId === 'string' ? data.courseId : '',
          title: typeof data.title === 'string' ? data.title : '',
          url: typeof data.url === 'string' ? data.url : '',
          type: VALID_RESOURCE_TYPES.includes(rawType) ? rawType : 'reference',
          description:
            typeof data.description === 'string' ? data.description : '',
          isPinned: Boolean(data.isPinned),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      items.sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.updatedAtMs - a.updatedAtMs;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export async function createCourse(
  uid: string,
  input: CourseInput,
): Promise<string> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Unauthorized course creation attempt.');
  }
  const clean = normalizeCourseInput(input);
  const path = `users/${uid}/courses`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'courses'), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCourse(
  uid: string,
  courseId: string,
  input: CourseInput,
): Promise<void> {
  const clean = normalizeCourseInput(input);
  const path = `users/${uid}/courses/${courseId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'courses', courseId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCourse(
  uid: string,
  courseId: string,
  linkedResourceIds: string[],
): Promise<void> {
  const path = `users/${uid}/courses/${courseId}`;
  try {
    for (const rid of linkedResourceIds) {
      await deleteDoc(doc(db, 'users', uid, 'resources', rid));
    }
    await deleteDoc(doc(db, 'users', uid, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createResource(
  uid: string,
  input: StudyResourceInput,
): Promise<string> {
  const clean = normalizeResourceInput(input);
  const path = `users/${uid}/resources`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'resources'), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateResource(
  uid: string,
  resourceId: string,
  input: StudyResourceInput,
): Promise<void> {
  const clean = normalizeResourceInput(input);
  const path = `users/${uid}/resources/${resourceId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'resources', resourceId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleResourcePin(
  uid: string,
  resourceId: string,
  isPinned: boolean,
): Promise<void> {
  const path = `users/${uid}/resources/${resourceId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'resources', resourceId), {
      isPinned,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteResource(
  uid: string,
  resourceId: string,
): Promise<void> {
  const path = `users/${uid}/resources/${resourceId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'resources', resourceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function buildResourceShareText(params: {
  resource: StudyResource;
  course?: Course;
  typeLabel: string;
  isArabic: boolean;
}): string {
  const { resource, course, typeLabel, isArabic } = params;
  const lines: string[] = [];
  if (isArabic) {
    lines.push(`مصدر دراسي من مصادر (Masader)`);
    lines.push(`العنوان: ${resource.title}`);
    if (course) lines.push(`المقرر: ${course.code} - ${course.title}`);
    lines.push(`النوع: ${typeLabel}`);
    if (resource.url) lines.push(`الرابط: ${resource.url}`);
    if (resource.description) lines.push(`ملاحظات: ${resource.description}`);
  } else {
    lines.push(`Study resource from Masader`);
    lines.push(`Title: ${resource.title}`);
    if (course) lines.push(`Course: ${course.code} - ${course.title}`);
    lines.push(`Type: ${typeLabel}`);
    if (resource.url) lines.push(`Link: ${resource.url}`);
    if (resource.description) lines.push(`Notes: ${resource.description}`);
  }
  return lines.join('\n');
}

export function buildCoursePackText(params: {
  course: Course;
  resources: StudyResource[];
  typeLabels: Record<ResourceType, string>;
  isArabic: boolean;
}): string {
  const { course, resources, typeLabels, isArabic } = params;
  const header = isArabic
    ? [
        `حزمة مقرر: ${course.code} — ${course.title}`,
        course.instructor ? `أستاذ المقرر: ${course.instructor}` : '',
        course.semester ? `الفصل الدراسي: ${course.semester}` : '',
        course.notes ? `ملاحظات المقرر: ${course.notes}` : '',
        '',
        `المصادر الدراسية (${resources.length}):`,
      ]
    : [
        `Course Pack: ${course.code} — ${course.title}`,
        course.instructor ? `Instructor: ${course.instructor}` : '',
        course.semester ? `Semester: ${course.semester}` : '',
        course.notes ? `Course notes: ${course.notes}` : '',
        '',
        `Study Resources (${resources.length}):`,
      ];

  const body = resources.map((r, idx) => {
    const type = typeLabels[r.type] || r.type;
    const parts = [`${idx + 1}. ${r.title} (${type})`];
    if (r.url) parts.push(`   ${r.url}`);
    if (r.description) parts.push(`   ${r.description}`);
    return parts.join('\n');
  });

  return [...header.filter((line, i) => line !== '' || i === 4), ...body].join(
    '\n',
  );
}
