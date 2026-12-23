import type { Language, ResourceType } from '../types';

export interface TranslationDict {
  brand: string;
  brandSub: string;
  toggleLang: string;
  authHeroTitle: string;
  authHeroDesc: string;
  authHeroPoint1: string;
  authHeroPoint2: string;
  authHeroPoint3: string;
  loginTitle: string;
  loginSubtitle: string;
  signupTitle: string;
  signupSubtitle: string;
  resetTitle: string;
  resetSubtitle: string;
  verifyTitle: string;
  verifySubtitleAfterSignup: string;
  verifySubtitleBlocked: string;
  verifyInstructions: string;
  fullName: string;
  fullNamePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  passwordPlaceholder: string;
  confirmPassword: string;
  confirmPasswordPlaceholder: string;
  signInBtn: string;
  signUpBtn: string;
  sendResetBtn: string;
  backToLogin: string;
  noAccount: string;
  createAccountLink: string;
  haveAccount: string;
  signInLink: string;
  forgotPassword: string;
  passwordMismatch: string;
  passwordTooShort: string;
  nameRequired: string;
  resetSentMsg: string;
  resendVerificationBtn: string;
  resendCooldown: string;
  verificationResent: string;
  checkVerifiedBtn: string;
  stillNotVerified: string;
  signOutBtn: string;
  loadingAuth: string;

  // Navigation
  navOverview: string;
  navCourses: string;
  navResources: string;
  navPinned: string;
  studentSpace: string;
  profileBtn: string;
  menuLabel: string;
  closeLabel: string;

  // Dashboard Header & Actions
  addCourse: string;
  addResource: string;
  overviewHeading: string;
  overviewSubtitle: string;
  coursesHeading: string;
  coursesSubtitle: string;
  resourcesHeading: string;
  resourcesSubtitle: string;
  pinnedHeading: string;
  pinnedSubtitle: string;

  // Metrics
  metricCourses: string;
  metricResources: string;
  metricCredits: string;
  metricPinned: string;

  // Filters & Search
  searchPlaceholder: string;
  allCourses: string;
  allTypes: string;
  clearFilters: string;
  sortLabel: string;
  sortNewest: string;
  sortTitle: string;

  // Resource types
  resourceTypes: Record<ResourceType, string>;

  // Empty States
  noCoursesTitle: string;
  noCoursesDesc: string;
  noResourcesTitle: string;
  noResourcesDesc: string;
  noPinnedTitle: string;
  noPinnedDesc: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  addFirstCourse: string;
  addFirstResource: string;

  // Course card / modal
  courseCode: string;
  courseCodePlaceholder: string;
  courseTitle: string;
  courseTitlePlaceholder: string;
  instructor: string;
  instructorPlaceholder: string;
  semester: string;
  semesterPlaceholder: string;
  credits: string;
  creditsUnit: string;
  notes: string;
  notesPlaceholder: string;
  resourcesCountLabel: string;
  viewResources: string;
  sharePackBtn: string;
  editBtn: string;
  deleteBtn: string;
  cancelBtn: string;
  saveBtn: string;
  savingBtn: string;
  createCourseModalTitle: string;
  editCourseModalTitle: string;
  confirmDeleteCourseTitle: string;
  confirmDeleteCourseDesc: string;

  // Resource card / modal
  resourceTitle: string;
  resourceTitlePlaceholder: string;
  resourceCourse: string;
  resourceType: string;
  resourceUrl: string;
  resourceUrlPlaceholder: string;
  resourceDesc: string;
  resourceDescPlaceholder: string;
  pinResource: string;
  unpinResource: string;
  openLink: string;
  copyShare: string;
  copied: string;
  createResourceModalTitle: string;
  editResourceModalTitle: string;
  confirmDeleteResourceTitle: string;
  confirmDeleteResourceDesc: string;
  courseRequiredHint: string;
  invalidUrlError: string;
  titleRequiredError: string;
  courseCodeRequiredError: string;

  // Profile modal
  profileModalTitle: string;
  university: string;
  universityPlaceholder: string;
  major: string;
  majorPlaceholder: string;
  profileSaved: string;

  // Share modal
  shareModalTitle: string;
  shareCoursePackTitle: string;
  shareModalDesc: string;
  copyTextBtn: string;
  downloadJsonBtn: string;

  // Firestore rules / errors banner
  permissionBannerTitle: string;
  permissionBannerDesc: string;
  genericLoadError: string;
  recentResources: string;
  yourCourses: string;
  viewAll: string;
  privateNotice: string;
  importResourceBtn: string;
  importModalTitle: string;
  importModalDesc: string;
  importJsonPlaceholder: string;
  importConfirmBtn: string;
  importSuccess: string;
  importInvalidError: string;
  noCourseYetOption: string;
}

const AR: TranslationDict = {
  brand: 'مصادر',
  brandSub: 'Masader',
  toggleLang: 'EN',
  authHeroTitle: 'مساحة واحدة لمقرراتك ومصادرك الجامعية',
  authHeroDesc:
    'نظّم موادك الدراسية، احفظ روابط المحاضرات والملخصات في مكان آمن خاص بك، وشارك قوائم المذاكرة مع زملائك بسهولة.',
  authHeroPoint1: 'حساب خاص محمي بالتحقق عبر البريد الإلكتروني',
  authHeroPoint2: 'فصل كامل لبيانات كل طالب داخل قاعدة البيانات السحابية',
  authHeroPoint3: 'نسخ ومشاركة حزم المصادر لمجموعات الدراسة بنقرة واحدة',
  loginTitle: 'تسجيل الدخول',
  loginSubtitle: 'أدخل بريدك الجامعي أو الشخصي للوصول إلى مقرراتك ومصادرك.',
  signupTitle: 'إنشاء حساب طالب جديد',
  signupSubtitle:
    'سنرسل رابط تفعيل إلى بريدك الإلكتروني قبل السماح بالدخول إلى لوحة التحكم.',
  resetTitle: 'استعادة كلمة المرور',
  resetSubtitle: 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.',
  verifyTitle: 'تحقق من بريدك الإلكتروني',
  verifySubtitleAfterSignup:
    'تم إنشاء حسابك بنجاح وإرسال رسالة التفعيل. لم يتم تسجيل دخولك تلقائياً لحماية حسابك.',
  verifySubtitleBlocked:
    'لا يمكنك الدخول إلى لوحة التحكم قبل تأكيد عنوان بريدك الإلكتروني.',
  verifyInstructions:
    'افتح صندوق الوارد (ومجلد الرسائل غير المرغوب فيها إن لم تجدها)، ثم اضغط على رابط التفعيل وعد إلى هنا.',
  fullName: 'الاسم الكامل',
  fullNamePlaceholder: 'مثال: سارة العتيبي',
  email: 'البريد الإلكتروني',
  emailPlaceholder: 'student@university.edu',
  password: 'كلمة المرور',
  passwordPlaceholder: '6 أحرف على الأقل',
  confirmPassword: 'تأكيد كلمة المرور',
  confirmPasswordPlaceholder: 'أعد إدخال كلمة المرور',
  signInBtn: 'دخول إلى الحساب',
  signUpBtn: 'إنشاء الحساب وإرسال التفعيل',
  sendResetBtn: 'إرسال رابط الاستعادة',
  backToLogin: 'العودة لتسجيل الدخول',
  noAccount: 'ليس لديك حساب؟',
  createAccountLink: 'إنشاء حساب جديد',
  haveAccount: 'لديك حساب بالفعل؟',
  signInLink: 'تسجيل الدخول',
  forgotPassword: 'نسيت كلمة المرور؟',
  passwordMismatch: 'كلمتا المرور غير متطابقتين.',
  passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
  nameRequired: 'يرجى إدخال اسمك الكامل.',
  resetSentMsg:
    'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني إن كان الحساب موجوداً.',
  resendVerificationBtn: 'إعادة إرسال رابط التفعيل',
  resendCooldown: 'يمكنك الإعادة بعد',
  verificationResent: 'تم إرسال رسالة تفعيل جديدة إلى بريدك الإلكتروني.',
  checkVerifiedBtn: 'لقد فعّلت بريدي، تحقّق الآن',
  stillNotVerified:
    'لم يتم تأكيد البريد الإلكتروني بعد. افتح الرابط المرسل في بريدك ثم أعد المحاولة.',
  signOutBtn: 'تسجيل الخروج',
  loadingAuth: 'جاري التحقق من حالة الحساب...',

  navOverview: 'نظرة عامة',
  navCourses: 'المقررات الدراسية',
  navResources: 'المصادر والروابط',
  navPinned: 'المصادر المثبّتة',
  studentSpace: 'مساحة الطالب',
  profileBtn: 'بيانات الحساب',
  menuLabel: 'القائمة',
  closeLabel: 'إغلاق',

  addCourse: 'إضافة مقرر',
  addResource: 'إضافة مصدر',
  overviewHeading: 'لوحة المقررات والمصادر',
  overviewSubtitle: 'ملخص فصلك الدراسي وآخر الملفات والروابط التي حفظتها.',
  coursesHeading: 'المقررات الدراسية',
  coursesSubtitle: 'نظّم موادك الدراسية حسب الفصل والساعات المعتمدة.',
  resourcesHeading: 'المصادر الدراسية',
  resourcesSubtitle: 'ابحث ورتّب المحاضرات، الملخصات، المراجع والاختبارات السابقة.',
  pinnedHeading: 'المصادر المثبّتة',
  pinnedSubtitle: 'أهم الروابط والملخصات التي تحتاج الوصول إليها بسرعة.',

  metricCourses: 'المقررات المسجّلة',
  metricResources: 'إجمالي المصادر',
  metricCredits: 'الساعات المعتمدة',
  metricPinned: 'المصادر المثبّتة',

  searchPlaceholder: 'ابحث في العناوين أو الروابط أو الملاحظات...',
  allCourses: 'جميع المقررات',
  allTypes: 'الكل',
  clearFilters: 'مسح التصفية',
  sortLabel: 'الترتيب',
  sortNewest: 'الأحدث أولاً',
  sortTitle: 'حسب العنوان',

  resourceTypes: {
    lecture: 'محاضرة',
    summary: 'ملخص',
    video: 'فيديو شرح',
    reference: 'مرجع / كتاب',
    exam: 'اختبار سابق',
  },

  noCoursesTitle: 'لا توجد مقررات دراسية بعد',
  noCoursesDesc:
    'ابدأ بإضافة أول مقرر دراسي لتجميع محاضراته ومراجعه ومشاركتها بسهولة.',
  noResourcesTitle: 'لا توجد مصادر محفوظة بعد',
  noResourcesDesc:
    'أضف روابط المحاضرات، ملفات PDF، شروحات الفيديو أو الملخصات المرتبطة بمقرراتك.',
  noPinnedTitle: 'لا توجد مصادر مثبّتة',
  noPinnedDesc:
    'ثبّت أهم المراجع أو ملخصات الاختبارات لتظهر هنا مباشرة قبل موعد المذاكرة.',
  noMatchesTitle: 'لا توجد نتائج مطابقة',
  noMatchesDesc: 'جرّب تعديل كلمات البحث أو اختيار تصنيف آخر.',
  addFirstCourse: 'إضافة أول مقرر',
  addFirstResource: 'إضافة أول مصدر',

  courseCode: 'رمز المقرر',
  courseCodePlaceholder: 'مثال: CS201',
  courseTitle: 'اسم المقرر',
  courseTitlePlaceholder: 'مثال: هياكل البيانات والخوارزميات',
  instructor: 'أستاذ المقرر',
  instructorPlaceholder: 'اختياري',
  semester: 'الفصل الدراسي',
  semesterPlaceholder: 'مثال: خريف 2026',
  credits: 'الساعات المعتمدة',
  creditsUnit: 'ساعات',
  notes: 'ملاحظات المقرر',
  notesPlaceholder: 'مواعيد الاختبارات، متطلبات المشروع، أو ملاحظات عامة...',
  resourcesCountLabel: 'مصادر',
  viewResources: 'عرض المصادر',
  sharePackBtn: 'مشاركة الحزمة',
  editBtn: 'تعديل',
  deleteBtn: 'حذف',
  cancelBtn: 'إلغاء',
  saveBtn: 'حفظ',
  savingBtn: 'جاري الحفظ...',
  createCourseModalTitle: 'إضافة مقرر جديد',
  editCourseModalTitle: 'تعديل بيانات المقرر',
  confirmDeleteCourseTitle: 'حذف المقرر الدراسي؟',
  confirmDeleteCourseDesc:
    'سيتم حذف هذا المقرر وجميع المصادر المرتبطة به من حسابك نهائياً.',

  resourceTitle: 'عنوان المصدر',
  resourceTitlePlaceholder: 'مثال: ملخص الفصل الثالث - الأشجار الثنائية',
  resourceCourse: 'المقرر التابع له',
  resourceType: 'نوع المصدر',
  resourceUrl: 'رابط المصدر (URL)',
  resourceUrlPlaceholder: 'https://drive.google.com/...',
  resourceDesc: 'وصف أو ملاحظات للمذاكرة',
  resourceDescPlaceholder: 'أهم الصفحات أو النقاط التي يغطيها هذا المصدر...',
  pinResource: 'تثبيت',
  unpinResource: 'إلغاء التثبيت',
  openLink: 'فتح الرابط',
  copyShare: 'نسخ للمشاركة',
  copied: 'تم النسخ',
  createResourceModalTitle: 'إضافة مصدر دراسي',
  editResourceModalTitle: 'تعديل المصدر الدراسي',
  confirmDeleteResourceTitle: 'حذف المصدر؟',
  confirmDeleteResourceDesc: 'هل أنت متأكد من حذف هذا المصدر من مكتبتك؟',
  courseRequiredHint: 'أضف مقرراً واحداً على الأقل قبل إضافة المصادر.',
  invalidUrlError: 'يرجى إدخال رابط صحيح يبدأ بـ http أو https.',
  titleRequiredError: 'هذا الحقل مطلوب.',
  courseCodeRequiredError: 'يرجى إدخال رمز المقرر.',

  profileModalTitle: 'تحديث بيانات الطالب',
  university: 'الجامعة',
  universityPlaceholder: 'مثال: جامعة الملك سعود',
  major: 'التخصص',
  majorPlaceholder: 'مثال: علوم الحاسب',
  profileSaved: 'تم تحديث بيانات حسابك.',

  shareModalTitle: 'مشاركة المصدر الدراسي',
  shareCoursePackTitle: 'مشاركة حزمة مصادر المقرر',
  shareModalDesc:
    'انسخ النص المنسّق لإرساله إلى زملائك أو لمجموعة الدراسة، أو نزّل نسخة JSON للاستيراد.',
  copyTextBtn: 'نسخ النص',
  downloadJsonBtn: 'تحميل JSON',

  permissionBannerTitle: 'تحتاج قاعدة بيانات Firestore إلى تفعيل القواعد الأمنية',
  permissionBannerDesc:
    'رفض الخادم الوصول إلى المسار الخاص بك. تأكد من نشر القواعد الموجودة في ملف firestore.rules داخل مشروع Firebase (masader-a1941) وتفعيل البريد الإلكتروني وكلمة المرور.',
  genericLoadError: 'تعذّر تحميل بياناتك حالياً. يرجى المحاولة لاحقاً.',
  recentResources: 'أحدث المصادر المضافة',
  yourCourses: 'مقرراتك الحالية',
  viewAll: 'عرض الكل',
  privateNotice: 'بياناتك محفوظة بشكل خاص تحت حسابك ولا يطّلع عليها مستخدم آخر.',
  importResourceBtn: 'استيراد مصدر',
  importModalTitle: 'استيراد مصدر مشترك (JSON)',
  importModalDesc:
    'الصق بيانات المصدر أو حزمة المقرر بصيغة JSON لحفظها مباشرة ضمن مقرراتك الخاصة.',
  importJsonPlaceholder: '{"title": "...", "url": "https://...", "type": "summary", "description": "..."}',
  importConfirmBtn: 'استيراد وحفظ',
  importSuccess: 'تم استيراد المصادر بنجاح.',
  importInvalidError: 'صيغة JSON غير صحيحة أو تفتقد العنوان.',
  noCourseYetOption: 'بدون مقرر محدد',
};

const EN: TranslationDict = {
  brand: 'Masader',
  brandSub: 'مصادر',
  toggleLang: 'عربي',
  authHeroTitle: 'One calm desk for your university courses and study sources',
  authHeroDesc:
    'Organize every semester, keep lecture links, summaries, and past exams in your private library, and share curated packs with classmates.',
  authHeroPoint1: 'Protected with mandatory email verification before access',
  authHeroPoint2: 'Strictly scoped per student inside Cloud Firestore',
  authHeroPoint3: 'Copy or export course packs for study groups in one click',
  loginTitle: 'Sign in',
  loginSubtitle: 'Use your email and password to access your courses and sources.',
  signupTitle: 'Create student account',
  signupSubtitle:
    'We will send a verification link to your inbox before granting dashboard access.',
  resetTitle: 'Reset password',
  resetSubtitle: 'Enter your email address to receive a password reset link.',
  verifyTitle: 'Verify your email address',
  verifySubtitleAfterSignup:
    'Your account was created and a verification email has been sent. You were not signed in automatically.',
  verifySubtitleBlocked:
    'Dashboard access is blocked until you confirm your email address.',
  verifyInstructions:
    'Open your inbox (and check your spam folder), click the verification link, then return here to continue.',
  fullName: 'Full name',
  fullNamePlaceholder: 'e.g. Sara Al-Otaibi',
  email: 'Email address',
  emailPlaceholder: 'student@university.edu',
  password: 'Password',
  passwordPlaceholder: 'At least 6 characters',
  confirmPassword: 'Confirm password',
  confirmPasswordPlaceholder: 'Re-enter your password',
  signInBtn: 'Sign in',
  signUpBtn: 'Sign up & send verification',
  sendResetBtn: 'Send reset link',
  backToLogin: 'Back to sign in',
  noAccount: 'Need an account?',
  createAccountLink: 'Create account',
  haveAccount: 'Already registered?',
  signInLink: 'Sign in',
  forgotPassword: 'Forgot password?',
  passwordMismatch: 'Passwords do not match.',
  passwordTooShort: 'Password must be at least 6 characters long.',
  nameRequired: 'Please enter your full name.',
  resetSentMsg:
    'If an account matches this email, a password reset link has been sent.',
  resendVerificationBtn: 'Resend verification email',
  resendCooldown: 'Resend available in',
  verificationResent: 'A fresh verification link has been sent to your email.',
  checkVerifiedBtn: 'I verified my email, check now',
  stillNotVerified:
    'Your email is still not verified. Please click the link in your inbox and try again.',
  signOutBtn: 'Sign out',
  loadingAuth: 'Checking account session...',

  navOverview: 'Overview',
  navCourses: 'Courses',
  navResources: 'Resources',
  navPinned: 'Pinned',
  studentSpace: 'Student Space',
  profileBtn: 'Account',
  menuLabel: 'Menu',
  closeLabel: 'Close',

  addCourse: 'Add course',
  addResource: 'Add resource',
  overviewHeading: 'Study Overview',
  overviewSubtitle: 'Your current term courses and latest saved study sources.',
  coursesHeading: 'Courses',
  coursesSubtitle: 'Organize classes by semester, instructor, and credit hours.',
  resourcesHeading: 'Study Resources',
  resourcesSubtitle: 'Search and filter lectures, summaries, videos, references, and exams.',
  pinnedHeading: 'Pinned Resources',
  pinnedSubtitle: 'Quick access to the references you revisit most before exams.',

  metricCourses: 'Active courses',
  metricResources: 'Total resources',
  metricCredits: 'Credit hours',
  metricPinned: 'Pinned items',

  searchPlaceholder: 'Search titles, links, or notes...',
  allCourses: 'All courses',
  allTypes: 'All',
  clearFilters: 'Clear filters',
  sortLabel: 'Sort',
  sortNewest: 'Newest first',
  sortTitle: 'By title',

  resourceTypes: {
    lecture: 'Lecture',
    summary: 'Summary',
    video: 'Video',
    reference: 'Reference',
    exam: 'Past exam',
  },

  noCoursesTitle: 'No courses yet',
  noCoursesDesc:
    'Add your first university course to organize lecture links and study guides.',
  noResourcesTitle: 'No resources saved yet',
  noResourcesDesc:
    'Save lecture slides, PDF summaries, videos, references, or past exam links.',
  noPinnedTitle: 'Nothing pinned yet',
  noPinnedDesc:
    'Pin key summaries or exam sheets so they stay right at the top when studying.',
  noMatchesTitle: 'No matching results',
  noMatchesDesc: 'Try changing your search query or selecting another filter.',
  addFirstCourse: 'Add first course',
  addFirstResource: 'Add first resource',

  courseCode: 'Course code',
  courseCodePlaceholder: 'e.g. CS201',
  courseTitle: 'Course title',
  courseTitlePlaceholder: 'e.g. Data Structures & Algorithms',
  instructor: 'Instructor',
  instructorPlaceholder: 'Optional',
  semester: 'Semester',
  semesterPlaceholder: 'e.g. Fall 2026',
  credits: 'Credit hours',
  creditsUnit: 'credits',
  notes: 'Course notes',
  notesPlaceholder: 'Exam dates, project deadlines, or syllabus notes...',
  resourcesCountLabel: 'resources',
  viewResources: 'View resources',
  sharePackBtn: 'Share pack',
  editBtn: 'Edit',
  deleteBtn: 'Delete',
  cancelBtn: 'Cancel',
  saveBtn: 'Save',
  savingBtn: 'Saving...',
  createCourseModalTitle: 'Add new course',
  editCourseModalTitle: 'Edit course',
  confirmDeleteCourseTitle: 'Delete this course?',
  confirmDeleteCourseDesc:
    'This permanently removes the course and every resource linked to it from your account.',

  resourceTitle: 'Resource title',
  resourceTitlePlaceholder: 'e.g. Chapter 3 Summary — Binary Trees',
  resourceCourse: 'Course',
  resourceType: 'Resource type',
  resourceUrl: 'URL',
  resourceUrlPlaceholder: 'https://drive.google.com/...',
  resourceDesc: 'Notes or description',
  resourceDescPlaceholder: 'Key pages, timestamps, or study tips...',
  pinResource: 'Pin',
  unpinResource: 'Unpin',
  openLink: 'Open link',
  copyShare: 'Copy to share',
  copied: 'Copied',
  createResourceModalTitle: 'Add study resource',
  editResourceModalTitle: 'Edit study resource',
  confirmDeleteResourceTitle: 'Delete resource?',
  confirmDeleteResourceDesc: 'Remove this resource from your private library?',
  courseRequiredHint: 'Create at least one course before adding resources.',
  invalidUrlError: 'Please enter a valid URL starting with http or https.',
  titleRequiredError: 'This field is required.',
  courseCodeRequiredError: 'Please enter a course code.',

  profileModalTitle: 'Update student profile',
  university: 'University',
  universityPlaceholder: 'e.g. King Saud University',
  major: 'Major',
  majorPlaceholder: 'e.g. Computer Science',
  profileSaved: 'Profile updated.',

  shareModalTitle: 'Share study resource',
  shareCoursePackTitle: 'Share course pack',
  shareModalDesc:
    'Copy formatted text to paste in study groups, or download JSON for classmates to import.',
  copyTextBtn: 'Copy text',
  downloadJsonBtn: 'Download JSON',

  permissionBannerTitle: 'Firestore security rules need to be published',
  permissionBannerDesc:
    'Access to your private user path was denied. Please publish the rules from firestore.rules to your Firebase project (masader-a1941) and ensure Email/Password auth is enabled.',
  genericLoadError: 'Unable to load your data right now. Please try again.',
  recentResources: 'Recently added resources',
  yourCourses: 'Your courses',
  viewAll: 'View all',
  privateNotice: 'Stored privately under your account — invisible to other students.',
  importResourceBtn: 'Import resource',
  importModalTitle: 'Import shared resource (JSON)',
  importModalDesc:
    'Paste a shared JSON resource or course pack to save it directly into your private library.',
  importJsonPlaceholder: '{"title": "...", "url": "https://...", "type": "summary", "description": "..."}',
  importConfirmBtn: 'Import & save',
  importSuccess: 'Resources imported successfully.',
  importInvalidError: 'Invalid JSON format or missing resource title.',
  noCourseYetOption: 'Unassigned',
};

export function getCopy(lang: Language): TranslationDict {
  return lang === 'ar' ? AR : EN;
}
