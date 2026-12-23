import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  Globe,
  LayoutGrid,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  buildCoursePackText,
  buildResourceShareText,
  safeOpenHref,
} from '../lib/masaderStore';
import {
  ConfirmDeleteModal,
  CourseModal,
  ImportModal,
  ProfileModal,
  ResourceModal,
  ShareModal,
} from './ResourceModals';
import type {
  Course,
  CourseInput,
  DashboardSection,
  Language,
  ResourceType,
  StudentProfile,
  StudyResource,
  StudyResourceInput,
} from '../types';
import type { TranslationDict } from '../lib/i18n';

const RESOURCE_TYPES: ResourceType[] = [
  'lecture',
  'summary',
  'video',
  'reference',
  'exam',
];

interface DashboardViewProps {
  lang: Language;
  onToggleLang: () => void;
  copy: TranslationDict;
  profile: StudentProfile;
  courses: Course[];
  resources: StudyResource[];
  loading: boolean;
  permissionError: boolean;
  loadError: string;
  onSignOut: () => Promise<void>;
  onUpdateProfile: (updates: {
    displayName: string;
    university: string;
    major: string;
  }) => Promise<void>;
  onCreateCourse: (input: CourseInput) => Promise<void>;
  onUpdateCourse: (courseId: string, input: CourseInput) => Promise<void>;
  onDeleteCourse: (
    courseId: string,
    linkedResourceIds: string[],
  ) => Promise<void>;
  onCreateResource: (input: StudyResourceInput) => Promise<void>;
  onUpdateResource: (
    resourceId: string,
    input: StudyResourceInput,
  ) => Promise<void>;
  onTogglePin: (resourceId: string, nextPinned: boolean) => Promise<void>;
  onDeleteResource: (resourceId: string) => Promise<void>;
  onImportResources: (items: StudyResourceInput[]) => Promise<void>;
}

export function DashboardView({
  lang,
  onToggleLang,
  copy,
  profile,
  courses,
  resources,
  loading,
  permissionError,
  loadError,
  onSignOut,
  onUpdateProfile,
  onCreateCourse,
  onUpdateCourse,
  onDeleteCourse,
  onCreateResource,
  onUpdateResource,
  onTogglePin,
  onDeleteResource,
  onImportResources,
}: DashboardViewProps) {
  const isArabic = lang === 'ar';
  const [section, setSection] = useState<DashboardSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<ResourceType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'title'>('newest');

  // Modals
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<StudyResource | null>(
    null,
  );
  const [defaultModalCourseId, setDefaultModalCourseId] = useState<
    string | undefined
  >(undefined);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Share modal
  const [shareData, setShareData] = useState<{
    title: string;
    formattedText: string;
    jsonPayload: string;
    fileName: string;
  } | null>(null);

  // Delete confirmations
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
  const [deletingResource, setDeletingResource] =
    useState<StudyResource | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Lightweight inline copy confirmation + toast
  const [copiedResourceId, setCopiedResourceId] = useState<string | null>(null);
  const [toast, setToast] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const courseMap = useMemo(() => {
    const map = new Map<string, Course>();
    for (const c of courses) map.set(c.id, c);
    return map;
  }, [courses]);

  const resourceCountByCourse = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of resources) {
      counts.set(r.courseId, (counts.get(r.courseId) || 0) + 1);
    }
    return counts;
  }, [resources]);

  const totalCredits = useMemo(
    () => courses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0),
    [courses],
  );
  const pinnedResources = useMemo(
    () => resources.filter((r) => r.isPinned),
    [resources],
  );

  const filteredResources = useMemo(() => {
    const base = section === 'pinned' ? pinnedResources : resources;
    const q = searchQuery.trim().toLowerCase();
    const list = base.filter((r) => {
      if (selectedCourseId !== 'all' && r.courseId !== selectedCourseId) {
        return false;
      }
      if (selectedType !== 'all' && r.type !== selectedType) {
        return false;
      }
      if (!q) return true;
      const course = courseMap.get(r.courseId);
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.url.toLowerCase().includes(q) ||
        (course &&
          (course.code.toLowerCase().includes(q) ||
            course.title.toLowerCase().includes(q)))
      );
    });

    return [...list].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, isArabic ? 'ar' : 'en');
      }
      return b.updatedAtMs - a.updatedAtMs;
    });
  }, [
    section,
    pinnedResources,
    resources,
    searchQuery,
    selectedCourseId,
    selectedType,
    sortBy,
    courseMap,
    isArabic,
  ]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.semester.toLowerCase().includes(q),
    );
  }, [courses, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCourseId !== 'all' ||
    selectedType !== 'all';

  const openAddCourse = () => {
    setEditingCourse(null);
    setCourseModalOpen(true);
  };

  const openAddResource = (courseId?: string) => {
    setEditingResource(null);
    setDefaultModalCourseId(
      courseId || (selectedCourseId !== 'all' ? selectedCourseId : undefined),
    );
    setResourceModalOpen(true);
  };

  const openCourseResources = (courseId: string) => {
    setSelectedCourseId(courseId);
    setSelectedType('all');
    setSearchQuery('');
    setSection('resources');
  };

  const handleQuickCopyResource = async (resource: StudyResource) => {
    const course = courseMap.get(resource.courseId);
    const text = buildResourceShareText({
      resource,
      course,
      typeLabel: copy.resourceTypes[resource.type],
      isArabic,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResourceId(resource.id);
      showToast(copy.copied);
      window.setTimeout(() => {
        setCopiedResourceId((prev) => (prev === resource.id ? null : prev));
      }, 1800);
    } catch {
      handleOpenShareResource(resource);
    }
  };

  const handleOpenShareResource = (resource: StudyResource) => {
    const course = courseMap.get(resource.courseId);
    const formattedText = buildResourceShareText({
      resource,
      course,
      typeLabel: copy.resourceTypes[resource.type],
      isArabic,
    });
    const jsonPayload = JSON.stringify(
      {
        title: resource.title,
        url: resource.url,
        type: resource.type,
        description: resource.description,
      },
      null,
      2,
    );
    setShareData({
      title: copy.shareModalTitle,
      formattedText,
      jsonPayload,
      fileName: `masader-resource-${resource.id.slice(0, 8)}.json`,
    });
  };

  const handleOpenShareCoursePack = (course: Course) => {
    const linked = resources.filter((r) => r.courseId === course.id);
    const formattedText = buildCoursePackText({
      course,
      resources: linked,
      typeLabels: copy.resourceTypes,
      isArabic,
    });
    const jsonPayload = JSON.stringify(
      {
        course: {
          code: course.code,
          title: course.title,
          semester: course.semester,
        },
        resources: linked.map((r) => ({
          title: r.title,
          url: r.url,
          type: r.type,
          description: r.description,
        })),
      },
      null,
      2,
    );
    setShareData({
      title: `${copy.shareCoursePackTitle} · ${course.code}`,
      formattedText,
      jsonPayload,
      fileName: `masader-${course.code.toLowerCase()}.json`,
    });
  };

  const handleConfirmDeleteCourse = async () => {
    if (!deletingCourse) return;
    setDeleteBusy(true);
    try {
      const linkedIds = resources
        .filter((r) => r.courseId === deletingCourse.id)
        .map((r) => r.id);
      await onDeleteCourse(deletingCourse.id, linkedIds);
      if (selectedCourseId === deletingCourse.id) {
        setSelectedCourseId('all');
      }
      setDeletingCourse(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleConfirmDeleteResource = async () => {
    if (!deletingResource) return;
    setDeleteBusy(true);
    try {
      await onDeleteResource(deletingResource.id);
      setDeletingResource(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  const formatDate = (ms: number) => {
    try {
      return new Intl.DateTimeFormat(isArabic ? 'ar-SA' : 'en-US', {
        month: 'short',
        day: 'numeric',
      }).format(new Date(ms));
    } catch {
      return '';
    }
  };

  const navItems: {
    id: DashboardSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'overview',
      label: copy.navOverview,
      icon: <LayoutGrid className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'courses',
      label: copy.navCourses,
      icon: <FolderOpen className="w-4 h-4 shrink-0" />,
      count: courses.length,
    },
    {
      id: 'resources',
      label: copy.navResources,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
      count: resources.length,
    },
    {
      id: 'pinned',
      label: copy.navPinned,
      icon: <Bookmark className="w-4 h-4 shrink-0" />,
      count: pinnedResources.length,
    },
  ];

  const headerMeta: Record<
    DashboardSection,
    { title: string; subtitle: string; primaryAction: () => void; primaryLabel: string }
  > = {
    overview: {
      title: copy.overviewHeading,
      subtitle: copy.overviewSubtitle,
      primaryAction: () => openAddResource(),
      primaryLabel: copy.addResource,
    },
    courses: {
      title: copy.coursesHeading,
      subtitle: copy.coursesSubtitle,
      primaryAction: openAddCourse,
      primaryLabel: copy.addCourse,
    },
    resources: {
      title: copy.resourcesHeading,
      subtitle: copy.resourcesSubtitle,
      primaryAction: () => openAddResource(),
      primaryLabel: copy.addResource,
    },
    pinned: {
      title: copy.pinnedHeading,
      subtitle: copy.pinnedSubtitle,
      primaryAction: () => openAddResource(),
      primaryLabel: copy.addResource,
    },
  };

  const currentHeader = headerMeta[section];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E3E6EA]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#0F5132] text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap">
            {copy.brand}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label={copy.closeLabel}
          className="lg:hidden p-1.5 rounded-lg text-[#667085] hover:bg-[#F0F2F4]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {navItems.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#ECF6F0] text-[#0F5132]'
                  : 'text-[#475467] hover:bg-[#F0F2F4] hover:text-[#111827]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    active ? 'text-[#0F5132]' : 'text-[#667085]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E3E6EA] space-y-3">
        <p className="text-xs text-[#667085] leading-relaxed px-1">
          {copy.privateNotice}
        </p>
        <div className="flex items-center gap-2.5 px-1">
          <UserCircle2 className="w-8 h-8 text-[#667085] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#111827] truncate">
              {profile.displayName || profile.email}
            </p>
            <p className="text-xs text-[#667085] truncate" dir="ltr">
              {profile.major || profile.email}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setProfileModalOpen(true);
            }}
            className="px-2.5 py-2 rounded-lg text-xs font-medium text-[#344054] bg-[#F6F7F8] hover:bg-[#ECEEF1] transition-colors whitespace-nowrap"
          >
            {copy.profileBtn}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-[#475467] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{copy.signOutBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderResourceRow = (resource: StudyResource) => {
    const course = courseMap.get(resource.courseId);
    const href = safeOpenHref(resource.url);
    const isCopied = copiedResourceId === resource.id;

    return (
      <article
        key={resource.id}
        className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 px-5 py-4 border-b border-[#E3E6EA] last:border-b-0 hover:bg-[#FAFBFB] transition-colors"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#667085] mb-1">
            {course && (
              <>
                <button
                  type="button"
                  onClick={() => openCourseResources(course.id)}
                  className="font-mono font-medium text-[#0F5132] hover:underline tabular-nums"
                >
                  {course.code}
                </button>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{copy.resourceTypes[resource.type]}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatDate(resource.updatedAtMs)}
            </span>
            {resource.isPinned && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#0F5132]">
                  {copy.navPinned}
                </span>
              </>
            )}
          </div>

          <h3 className="text-[15px] font-semibold text-[#111827] leading-snug">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0F5132] transition-colors inline-flex items-center gap-1.5"
              >
                <span>{resource.title}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#98A2B3] shrink-0" />
              </a>
            ) : (
              resource.title
            )}
          </h3>

          {resource.description && (
            <p className="mt-1 text-sm text-[#475467] leading-relaxed max-w-3xl">
              {resource.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={() => onTogglePin(resource.id, !resource.isPinned)}
            title={resource.isPinned ? copy.unpinResource : copy.pinResource}
            aria-label={
              resource.isPinned ? copy.unpinResource : copy.pinResource
            }
            className={`p-2 rounded-lg transition-colors ${
              resource.isPinned
                ? 'text-[#0F5132] bg-[#ECF6F0] hover:bg-[#DDF0E4]'
                : 'text-[#667085] hover:text-[#111827] hover:bg-[#F0F2F4]'
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={resource.isPinned ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => handleQuickCopyResource(resource)}
            title={copy.copyShare}
            aria-label={copy.copyShare}
            className="p-2 rounded-lg text-[#667085] hover:text-[#111827] hover:bg-[#F0F2F4] transition-colors"
          >
            {isCopied ? (
              <Check className="w-4 h-4 text-[#0F5132]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleOpenShareResource(resource)}
            title={copy.shareModalTitle}
            aria-label={copy.shareModalTitle}
            className="p-2 rounded-lg text-[#667085] hover:text-[#111827] hover:bg-[#F0F2F4] transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingResource(resource);
              setResourceModalOpen(true);
            }}
            title={copy.editBtn}
            aria-label={copy.editBtn}
            className="p-2 rounded-lg text-[#667085] hover:text-[#111827] hover:bg-[#F0F2F4] transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setDeletingResource(resource)}
            title={copy.deleteBtn}
            aria-label={copy.deleteBtn}
            className="p-2 rounded-lg text-[#667085] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </article>
    );
  };

  const renderCourseCard = (course: Course) => {
    const count = resourceCountByCourse.get(course.id) || 0;
    return (
      <div
        key={course.id}
        className="bg-white border border-[#E3E6EA] rounded-xl p-5 flex flex-col h-full hover:border-[#CBD1D8] transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#667085] mb-1">
              <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
                {course.code}
              </span>
              {course.semester && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{course.semester}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {course.credits} {copy.creditsUnit}
              </span>
            </div>
            <h3 className="font-display text-[17px] font-bold text-[#111827] leading-snug">
              {course.title}
            </h3>
          </div>
        </div>

        {(course.instructor || course.notes) && (
          <div className="mt-2.5 text-sm text-[#475467] space-y-1">
            {course.instructor && (
              <p className="text-xs text-[#667085]">{course.instructor}</p>
            )}
            {course.notes && (
              <p className="line-clamp-2 leading-relaxed">{course.notes}</p>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#E3E6EA]">
          <button
            type="button"
            onClick={() => openCourseResources(course.id)}
            className="text-sm font-medium text-[#0F5132] hover:underline whitespace-nowrap tabular-nums"
          >
            {copy.viewResources} ({count})
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenShareCoursePack(course)}
              title={copy.sharePackBtn}
              aria-label={copy.sharePackBtn}
              className="p-1.5 rounded-lg text-[#667085] hover:text-[#111827] hover:bg-[#F0F2F4] transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingCourse(course);
                setCourseModalOpen(true);
              }}
              title={copy.editBtn}
              aria-label={copy.editBtn}
              className="p-1.5 rounded-lg text-[#667085] hover:text-[#111827] hover:bg-[#F0F2F4] transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingCourse(course)}
              title={copy.deleteBtn}
              aria-label={copy.deleteBtn}
              className="p-1.5 rounded-lg text-[#667085] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderEmptyState = (
    title: string,
    desc: string,
    actionLabel?: string,
    onAction?: () => void,
  ) => (
    <div className="bg-white border border-[#E3E6EA] rounded-xl px-6 py-14 text-center">
      <h3 className="font-display text-lg font-bold text-[#111827]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#667085] max-w-md mx-auto leading-relaxed">
        {desc}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );

  const renderSkeletonRows = () => (
    <div className="bg-white border border-[#E3E6EA] rounded-xl overflow-hidden divide-y divide-[#E3E6EA]">
      {[0, 1, 2].map((i) => (
        <div key={i} className="px-5 py-4 space-y-2.5 animate-pulse">
          <div className="h-3 w-40 bg-[#ECEEF1] rounded" />
          <div className="h-4 w-72 bg-[#E3E6EA] rounded" />
          <div className="h-3 w-96 max-w-full bg-[#F0F2F4] rounded" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-e border-[#E3E6EA] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#111827]/40 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="w-72 max-w-[85vw] bg-white h-full border-e border-[#E3E6EA] shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract (single row, 1 primary CTA) */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E3E6EA] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={copy.menuLabel}
              className="lg:hidden p-2 rounded-lg text-[#475467] hover:bg-[#F0F2F4] shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#111827] truncate">
              {currentHeader.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475467] hover:text-[#111827] border border-[#E3E6EA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{copy.toggleLang}</span>
            </button>
            <button
              type="button"
              onClick={currentHeader.primaryAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{currentHeader.primaryLabel}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
          {/* Actionable Firestore permission / rules banner */}
          {permissionError && (
            <div
              role="alert"
              className="flex items-start gap-3 p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <p className="font-semibold">{copy.permissionBannerTitle}</p>
                <p className="mt-1">{copy.permissionBannerDesc}</p>
              </div>
            </div>
          )}

          {loadError && !permissionError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]"
            >
              {loadError}
            </div>
          )}

          {/* Overview Section */}
          {section === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <p className="text-sm text-[#667085]">
                  {currentHeader.subtitle}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={openAddCourse}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD1D8] hover:bg-[#F6F7F8] text-xs font-medium text-[#111827] transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{copy.addCourse}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD1D8] hover:bg-[#F6F7F8] text-xs font-medium text-[#111827] transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{copy.importResourceBtn}</span>
                  </button>
                </div>
              </div>

              {/* Clean 4-column metric strip */}
              <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E3E6EA] rounded-xl divide-y lg:divide-y-0 lg:divide-x lg:rtl:divide-x-reverse divide-[#E3E6EA]">
                {[
                  { label: copy.metricCourses, value: courses.length },
                  { label: copy.metricResources, value: resources.length },
                  { label: copy.metricCredits, value: totalCredits },
                  { label: copy.metricPinned, value: pinnedResources.length },
                ].map((metric) => (
                  <div key={metric.label} className="px-6 py-5">
                    <p className="text-xs font-medium text-[#667085]">
                      {metric.label}
                    </p>
                    <p className="mt-1.5 font-display text-3xl font-bold text-[#111827] tabular-nums">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </section>

              {/* Courses preview */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-bold text-[#111827]">
                    {copy.yourCourses}
                  </h2>
                  {courses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSection('courses')}
                      className="text-sm font-medium text-[#0F5132] hover:underline whitespace-nowrap"
                    >
                      {copy.viewAll}
                    </button>
                  )}
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-40 bg-white border border-[#E3E6EA] rounded-xl p-5 animate-pulse space-y-3"
                      >
                        <div className="h-3 w-24 bg-[#ECEEF1] rounded" />
                        <div className="h-5 w-48 bg-[#E3E6EA] rounded" />
                        <div className="h-3 w-32 bg-[#F0F2F4] rounded" />
                      </div>
                    ))}
                  </div>
                ) : courses.length === 0 ? (
                  renderEmptyState(
                    copy.noCoursesTitle,
                    copy.noCoursesDesc,
                    copy.addFirstCourse,
                    openAddCourse,
                  )
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courses.slice(0, 6).map(renderCourseCard)}
                  </div>
                )}
              </section>

              {/* Recent resources preview */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-bold text-[#111827]">
                    {copy.recentResources}
                  </h2>
                  {resources.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSection('resources')}
                      className="text-sm font-medium text-[#0F5132] hover:underline whitespace-nowrap"
                    >
                      {copy.viewAll}
                    </button>
                  )}
                </div>

                {loading ? (
                  renderSkeletonRows()
                ) : resources.length === 0 ? (
                  renderEmptyState(
                    copy.noResourcesTitle,
                    copy.noResourcesDesc,
                    copy.addFirstResource,
                    () => openAddResource(),
                  )
                ) : (
                  <div className="bg-white border border-[#E3E6EA] rounded-xl overflow-hidden">
                    {resources.slice(0, 6).map(renderResourceRow)}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Courses Section */}
          {section === 'courses' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-[#667085]">
                  {currentHeader.subtitle}
                </p>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-[#98A2B3] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-full h-10 ps-9 pe-3 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132]"
                  />
                </div>
              </div>

              {loading ? (
                renderSkeletonRows()
              ) : courses.length === 0 ? (
                renderEmptyState(
                  copy.noCoursesTitle,
                  copy.noCoursesDesc,
                  copy.addFirstCourse,
                  openAddCourse,
                )
              ) : filteredCourses.length === 0 ? (
                renderEmptyState(copy.noMatchesTitle, copy.noMatchesDesc)
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCourses.map(renderCourseCard)}
                </div>
              )}
            </div>
          )}

          {/* Resources / Pinned Section */}
          {(section === 'resources' || section === 'pinned') && (
            <div className="space-y-5">
              {/* Filter Toolbar */}
              <div className="space-y-3">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#98A2B3] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={copy.searchPlaceholder}
                      className="w-full h-10 ps-9 pe-3 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={copy.resourceCourse}
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="h-10 px-3 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] focus:outline-none focus:border-[#0F5132]"
                    >
                      <option value="all">{copy.allCourses}</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.title}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label={copy.sortLabel}
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as 'newest' | 'title')
                      }
                      className="h-10 px-3 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] focus:outline-none focus:border-[#0F5132]"
                    >
                      <option value="newest">{copy.sortNewest}</option>
                      <option value="title">{copy.sortTitle}</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setImportModalOpen(true)}
                      className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-white border border-[#CBD1D8] hover:bg-[#F6F7F8] text-sm font-medium text-[#111827] transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{copy.importResourceBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Interactive segmented type filter buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedType('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedType === 'all'
                        ? 'bg-[#111827] text-white'
                        : 'bg-white border border-[#E3E6EA] text-[#475467] hover:text-[#111827]'
                    }`}
                  >
                    {copy.allTypes}
                  </button>
                  {RESOURCE_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedType(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selectedType === t
                          ? 'bg-[#111827] text-white'
                          : 'bg-white border border-[#E3E6EA] text-[#475467] hover:text-[#111827]'
                      }`}
                    >
                      {copy.resourceTypes[t]}
                    </button>
                  ))}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCourseId('all');
                        setSelectedType('all');
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
                    >
                      {copy.clearFilters}
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                renderSkeletonRows()
              ) : (section === 'pinned' ? pinnedResources : resources)
                  .length === 0 ? (
                renderEmptyState(
                  section === 'pinned'
                    ? copy.noPinnedTitle
                    : copy.noResourcesTitle,
                  section === 'pinned'
                    ? copy.noPinnedDesc
                    : copy.noResourcesDesc,
                  section === 'pinned' ? undefined : copy.addFirstResource,
                  section === 'pinned' ? undefined : () => openAddResource(),
                )
              ) : filteredResources.length === 0 ? (
                renderEmptyState(copy.noMatchesTitle, copy.noMatchesDesc)
              ) : (
                <div className="bg-white border border-[#E3E6EA] rounded-xl overflow-hidden">
                  {filteredResources.map(renderResourceRow)}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 end-5 z-40 px-4 py-2.5 rounded-lg bg-[#111827] text-white text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Modals */}
      <CourseModal
        open={courseModalOpen}
        onClose={() => {
          setCourseModalOpen(false);
          setEditingCourse(null);
        }}
        copy={copy}
        editingCourse={editingCourse}
        onSave={async (input) => {
          if (editingCourse) {
            await onUpdateCourse(editingCourse.id, input);
          } else {
            await onCreateCourse(input);
          }
        }}
      />

      <ResourceModal
        open={resourceModalOpen}
        onClose={() => {
          setResourceModalOpen(false);
          setEditingResource(null);
        }}
        copy={copy}
        courses={courses}
        defaultCourseId={defaultModalCourseId}
        editingResource={editingResource}
        onSave={async (input) => {
          if (editingResource) {
            await onUpdateResource(editingResource.id, input);
          } else {
            await onCreateResource(input);
          }
        }}
      />

      <ShareModal
        open={Boolean(shareData)}
        onClose={() => setShareData(null)}
        copy={copy}
        title={shareData?.title || ''}
        formattedText={shareData?.formattedText || ''}
        jsonPayload={shareData?.jsonPayload || ''}
        fileName={shareData?.fileName || 'masader-export.json'}
      />

      <ImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        copy={copy}
        courses={courses}
        onImport={async (items) => {
          await onImportResources(items);
          showToast(copy.importSuccess);
        }}
      />

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        copy={copy}
        profile={profile}
        onSave={async (updates) => {
          await onUpdateProfile(updates);
          showToast(copy.profileSaved);
        }}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingCourse)}
        onClose={() => setDeletingCourse(null)}
        title={copy.confirmDeleteCourseTitle}
        description={copy.confirmDeleteCourseDesc}
        confirmLabel={copy.deleteBtn}
        cancelLabel={copy.cancelBtn}
        closeLabel={copy.closeLabel}
        busy={deleteBusy}
        onConfirm={handleConfirmDeleteCourse}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingResource)}
        onClose={() => setDeletingResource(null)}
        title={copy.confirmDeleteResourceTitle}
        description={copy.confirmDeleteResourceDesc}
        confirmLabel={copy.deleteBtn}
        cancelLabel={copy.cancelBtn}
        closeLabel={copy.closeLabel}
        busy={deleteBusy}
        onConfirm={handleConfirmDeleteResource}
      />
    </div>
  );
}
