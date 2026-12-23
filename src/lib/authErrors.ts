import { extractFirebaseErrorCode } from './firebase';
import type { Language } from '../types';

export function formatAuthError(error: unknown, lang: Language): string {
  const code = extractFirebaseErrorCode(error);

  const ar: Record<string, string> = {
    'auth/email-already-in-use':
      'هذا البريد الإلكتروني مسجل مسبقاً. جرّب تسجيل الدخول أو استخدم بريداً آخر.',
    'auth/invalid-email': 'صيغة البريد الإلكتروني غير صحيحة.',
    'auth/weak-password':
      'كلمة المرور ضعيفة. يرجى اختيار كلمة مرور من 6 أحرف على الأقل.',
    'auth/user-not-found': 'لا يوجد حساب مرتبط بهذا البريد الإلكتروني.',
    'auth/wrong-password': 'كلمة المرور غير صحيحة. حاول مرة أخرى.',
    'auth/invalid-credential':
      'البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق من البيانات وحاول مجدداً.',
    'auth/too-many-requests':
      'تم إرسال طلبات كثيرة خلال وقت قصير. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
    'auth/network-request-failed':
      'تعذّر الاتصال بالشبكة. تحقق من اتصال الإنترنت وحاول مجدداً.',
    'auth/operation-not-allowed':
      'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل في مشروع Firebase. يرجى تفعيله من لوحة تحكم Firebase Auth.',
    'auth/user-disabled': 'تم تعطيل هذا الحساب. تواصل مع الدعم الفني.',
    'auth/requires-recent-login':
      'يرجى تسجيل الدخول مجدداً لإتمام هذه العملية.',
  };

  const en: Record<string, string> = {
    'auth/email-already-in-use':
      'This email is already registered. Try signing in or use another email.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password':
      'Password is too weak. Please choose at least 6 characters.',
    'auth/user-not-found': 'No account was found with this email address.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential':
      'Invalid email or password. Please check your credentials and try again.',
    'auth/too-many-requests':
      'Too many attempts in a short time. Please wait a moment and try again.',
    'auth/network-request-failed':
      'Network error. Please check your internet connection and retry.',
    'auth/operation-not-allowed':
      'Email/Password sign-in is disabled in Firebase Console. Please enable it under Authentication > Sign-in method.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/requires-recent-login':
      'Please sign in again to complete this action.',
  };

  const map = lang === 'ar' ? ar : en;
  if (code && map[code]) {
    return map[code];
  }

  return lang === 'ar'
    ? 'حدث خطأ أثناء تنفيذ العملية. يرجى المحاولة مرة أخرى.'
    : 'Something went wrong. Please try again.';
}
