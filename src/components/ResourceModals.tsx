import React, { useEffect, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { sanitizeExternalUrl } from '../lib/masaderStore';
import type {
  Course,
  CourseInput,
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

interface CourseModalProps {
  open: boolean;
  onClose: () => void;
  copy: TranslationDict;
  editingCourse: Course | null;
  onSave: (input: CourseInput) => Promise<void>;
}

export function CourseModal({
  open,
  onClose,
  copy,
  editingCourse,
  onSave,
}: CourseModalProps) {
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [instructor, setInstructor] = useState('');
  const [semester, setSemester] = useState('');
  const [credits, setCredits] = useState(3);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCode(editingCourse?.code || '');
    setTitle(editingCourse?.title || '');
    setInstructor(editingCourse?.instructor || '');
    setSemester(editingCourse?.semester || '');
    setCredits(editingCourse?.credits ?? 3);
    setNotes(editingCourse?.notes || '');
    setError('');
  }, [open, editingCourse]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError(copy.courseCodeRequiredError);
      return;
    }
    if (!title.trim()) {
      setError(copy.titleRequiredError);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ code, title, instructor, semester, credits, notes });
      onClose();
    } catch {
      setError(copy.genericLoadError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeLabel={copy.closeLabel}
      title={
        editingCourse
          ? copy.editCourseModalTitle
          : copy.createCourseModalTitle
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label
              htmlFor="course-code"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.courseCode}
            </label>
            <input
              id="course-code"
              type="text"
              dir="ltr"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={copy.courseCodePlaceholder}
              maxLength={24}
              required
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm font-mono uppercase text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="course-title"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.courseTitle}
            </label>
            <input
              id="course-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={copy.courseTitlePlaceholder}
              maxLength={140}
              required
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label
              htmlFor="course-credits"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.credits}
            </label>
            <input
              id="course-credits"
              type="number"
              min={0}
              max={20}
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm tabular-nums text-[#111827] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            />
          </div>
          <div className="sm:col-span-1">
            <label
              htmlFor="course-semester"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.semester}
            </label>
            <input
              id="course-semester"
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              placeholder={copy.semesterPlaceholder}
              maxLength={60}
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            />
          </div>
          <div className="sm:col-span-1">
            <label
              htmlFor="course-instructor"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.instructor}
            </label>
            <input
              id="course-instructor"
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              placeholder={copy.instructorPlaceholder}
              maxLength={100}
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="course-notes"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.notes}
          </label>
          <textarea
            id="course-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={copy.notesPlaceholder}
            maxLength={1000}
            className="w-full p-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15 resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E3E6EA]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#475467] hover:bg-[#F0F2F4] transition-colors"
          >
            {copy.cancelBtn}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {saving ? copy.savingBtn : copy.saveBtn}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface ResourceModalProps {
  open: boolean;
  onClose: () => void;
  copy: TranslationDict;
  courses: Course[];
  defaultCourseId?: string;
  editingResource: StudyResource | null;
  onSave: (input: StudyResourceInput) => Promise<void>;
}

export function ResourceModal({
  open,
  onClose,
  copy,
  courses,
  defaultCourseId,
  editingResource,
  onSave,
}: ResourceModalProps) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [type, setType] = useState<ResourceType>('lecture');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(editingResource?.title || '');
    setCourseId(
      editingResource?.courseId ||
        defaultCourseId ||
        courses[0]?.id ||
        '',
    );
    setType(editingResource?.type || 'lecture');
    setUrl(editingResource?.url || '');
    setDescription(editingResource?.description || '');
    setIsPinned(editingResource?.isPinned || false);
    setError('');
  }, [open, editingResource, defaultCourseId, courses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(copy.titleRequiredError);
      return;
    }
    if (!courseId && courses.length > 0) {
      setError(copy.titleRequiredError);
      return;
    }
    if (url.trim() && !sanitizeExternalUrl(url)) {
      setError(copy.invalidUrlError);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        courseId: courseId || 'general',
        title,
        url,
        type,
        description,
        isPinned,
      });
      onClose();
    } catch {
      setError(copy.genericLoadError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeLabel={copy.closeLabel}
      title={
        editingResource
          ? copy.editResourceModalTitle
          : copy.createResourceModalTitle
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]">
            {error}
          </p>
        )}

        <div>
          <label
            htmlFor="res-title"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.resourceTitle}
          </label>
          <input
            id="res-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={copy.resourceTitlePlaceholder}
            maxLength={180}
            required
            className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="res-course"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.resourceCourse}
            </label>
            <select
              id="res-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] bg-white text-sm text-[#111827] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            >
              {courses.length === 0 && (
                <option value="general">{copy.noCourseYetOption}</option>
              )}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="res-type"
              className="block text-sm font-medium text-[#344054] mb-1.5"
            >
              {copy.resourceType}
            </label>
            <select
              id="res-type"
              value={type}
              onChange={(e) => setType(e.target.value as ResourceType)}
              className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] bg-white text-sm text-[#111827] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {copy.resourceTypes[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="res-url"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.resourceUrl}
          </label>
          <input
            id="res-url"
            type="text"
            dir="ltr"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={copy.resourceUrlPlaceholder}
            maxLength={2048}
            className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm font-mono text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
          />
        </div>

        <div>
          <label
            htmlFor="res-desc"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.resourceDesc}
          </label>
          <textarea
            id="res-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={copy.resourceDescPlaceholder}
            maxLength={1200}
            className="w-full p-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15 resize-none"
          />
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm text-[#344054] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isPinned}
            onChange={(e) => setIsPinned(e.target.checked)}
            className="w-4 h-4 rounded border-[#CBD1D8] text-[#0F5132] focus:ring-[#0F5132]"
          />
          <span>{copy.pinResource}</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E3E6EA]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#475467] hover:bg-[#F0F2F4] transition-colors"
          >
            {copy.cancelBtn}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {saving ? copy.savingBtn : copy.saveBtn}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  copy: TranslationDict;
  title: string;
  formattedText: string;
  jsonPayload: string;
  fileName: string;
}

export function ShareModal({
  open,
  onClose,
  copy,
  title,
  formattedText,
  jsonPayload,
  fileName,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonPayload], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeLabel={copy.closeLabel}
      title={title}
      description={copy.shareModalDesc}
    >
      <pre className="p-4 rounded-lg bg-[#F6F7F8] border border-[#E3E6EA] text-sm text-[#111827] whitespace-pre-wrap leading-relaxed font-sans max-h-64 overflow-y-auto">
        {formattedText}
      </pre>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#CBD1D8] hover:bg-[#F6F7F8] text-sm font-medium text-[#111827] transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>{copy.downloadJsonBtn}</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors"
        >
          {copied ? (
            <Check className="w-4 h-4" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
          <span>{copied ? copy.copied : copy.copyTextBtn}</span>
        </button>
      </div>
    </ModalShell>
  );
}

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  copy: TranslationDict;
  courses: Course[];
  onImport: (items: StudyResourceInput[]) => Promise<void>;
}

export function ImportModal({
  open,
  onClose,
  copy,
  courses,
  onImport,
}: ImportModalProps) {
  const [raw, setRaw] = useState('');
  const [courseId, setCourseId] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRaw('');
    setError('');
    setCourseId(courses[0]?.id || 'general');
  }, [open, courses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      setError(copy.importInvalidError);
      return;
    }

    const candidates: unknown[] = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' &&
          parsed !== null &&
          Array.isArray((parsed as { resources?: unknown[] }).resources)
        ? (parsed as { resources: unknown[] }).resources
        : [parsed];

    const validItems: StudyResourceInput[] = [];
    for (const entry of candidates) {
      if (typeof entry !== 'object' || entry === null) continue;
      const obj = entry as Record<string, unknown>;
      const itemTitle = typeof obj.title === 'string' ? obj.title.trim() : '';
      if (!itemTitle) continue;
      const itemType = obj.type as ResourceType;
      validItems.push({
        courseId: courseId || 'general',
        title: itemTitle,
        url: typeof obj.url === 'string' ? obj.url : '',
        type: RESOURCE_TYPES.includes(itemType) ? itemType : 'reference',
        description:
          typeof obj.description === 'string' ? obj.description : '',
        isPinned: false,
      });
    }

    if (validItems.length === 0) {
      setError(copy.importInvalidError);
      return;
    }

    setSaving(true);
    try {
      await onImport(validItems);
      onClose();
    } catch {
      setError(copy.genericLoadError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeLabel={copy.closeLabel}
      title={copy.importModalTitle}
      description={copy.importModalDesc}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]">
            {error}
          </p>
        )}
        <div>
          <label
            htmlFor="import-course"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.resourceCourse}
          </label>
          <select
            id="import-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] bg-white text-sm text-[#111827] focus:outline-none focus:border-[#0F5132]"
          >
            {courses.length === 0 && (
              <option value="general">{copy.noCourseYetOption}</option>
            )}
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <textarea
            rows={6}
            dir="ltr"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={copy.importJsonPlaceholder}
            required
            className="w-full p-3 rounded-lg border border-[#CBD1D8] text-xs font-mono text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] resize-none"
          />
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E3E6EA]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#475467] hover:bg-[#F0F2F4]"
          >
            {copy.cancelBtn}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? copy.savingBtn : copy.importConfirmBtn}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  copy: TranslationDict;
  profile: StudentProfile;
  onSave: (updates: {
    displayName: string;
    university: string;
    major: string;
  }) => Promise<void>;
}

export function ProfileModal({
  open,
  onClose,
  copy,
  profile,
  onSave,
}: ProfileModalProps) {
  const [displayName, setDisplayName] = useState('');
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setDisplayName(profile.displayName || '');
    setUniversity(profile.university || '');
    setMajor(profile.major || '');
    setError('');
  }, [open, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError(copy.nameRequired);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ displayName, university, major });
      onClose();
    } catch {
      setError(copy.genericLoadError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeLabel={copy.closeLabel}
      title={copy.profileModalTitle}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]">
            {error}
          </p>
        )}
        <div>
          <label
            htmlFor="prof-email"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.email}
          </label>
          <input
            id="prof-email"
            type="text"
            dir="ltr"
            value={profile.email}
            disabled
            className="w-full h-10 px-3 rounded-lg border border-[#E3E6EA] bg-[#F6F7F8] text-sm font-mono text-[#667085]"
          />
        </div>
        <div>
          <label
            htmlFor="prof-name"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.fullName}
          </label>
          <input
            id="prof-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] focus:outline-none focus:border-[#0F5132]"
          />
        </div>
        <div>
          <label
            htmlFor="prof-uni"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.university}
          </label>
          <input
            id="prof-uni"
            type="text"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            placeholder={copy.universityPlaceholder}
            className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132]"
          />
        </div>
        <div>
          <label
            htmlFor="prof-major"
            className="block text-sm font-medium text-[#344054] mb-1.5"
          >
            {copy.major}
          </label>
          <input
            id="prof-major"
            type="text"
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            placeholder={copy.majorPlaceholder}
            className="w-full h-10 px-3 rounded-lg border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132]"
          />
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E3E6EA]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#475467] hover:bg-[#F0F2F4]"
          >
            {copy.cancelBtn}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? copy.savingBtn : copy.saveBtn}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  closeLabel: string;
  busy: boolean;
  onConfirm: () => Promise<void>;
}

export function ConfirmDeleteModal({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  cancelLabel,
  closeLabel,
  busy,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeLabel={closeLabel}
      title={title}
      description={description}
      maxWidthClass="max-w-md"
    >
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="px-4 py-2 rounded-lg text-sm font-medium text-[#475467] hover:bg-[#F0F2F4]"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="px-5 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold disabled:opacity-60"
        >
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
