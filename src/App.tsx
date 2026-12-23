import { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, isPermissionDeniedError } from './lib/firebase';
import { formatAuthError } from './lib/authErrors';
import { getCopy } from './lib/i18n';
import {
  createCourse,
  createResource,
  deleteCourse,
  deleteResource,
  ensureStudentProfile,
  subscribeToCourses,
  subscribeToResources,
  toggleResourcePin,
  updateCourse,
  updateResource,
  updateStudentProfile,
} from './lib/masaderStore';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import type {
  AuthScreenMode,
  Course,
  CourseInput,
  Language,
  StudentProfile,
  StudyResource,
  StudyResourceInput,
} from './types';

function readInitialLang(): Language {
  try {
    const saved = localStorage.getItem('masader_lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'ar';
}

function MasaderApp() {
  const [lang, setLang] = useState<Language>(readInitialLang);
  const copy = getCopy(lang);

  // Sync HTML dir/lang attribute for true RTL/LTR support
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('masader_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [authMode, setAuthMode] = useState<AuthScreenMode>('login');
  const [pendingEmail, setPendingEmail] = useState('');
  const [signedUpJustNow, setSignedUpJustNow] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');

  // Flag to prevent the brief signed-in state during sign-up from flashing or redirecting
  const signingUpRef = useRef(false);

  // User data state
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<StudyResource[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (signingUpRef.current) {
        return;
      }

      setCurrentUser(user);
      setIsEmailVerified(Boolean(user?.emailVerified));
      setAuthReady(true);

      if (!user) {
        setProfile(null);
        setCourses([]);
        setResources([]);
        setPermissionError(false);
        setLoadError('');
        return;
      }

      // Strictly block dashboard access until email is verified
      if (!user.emailVerified) {
        setPendingEmail(user.email || '');
        setAuthMode('verify');
        setProfile(null);
        setCourses([]);
        setResources([]);
      }
    });
    return unsub;
  }, []);

  const isVerifiedUser = Boolean(currentUser && isEmailVerified);
  const activeUid = isVerifiedUser && currentUser ? currentUser.uid : null;

  // Subscribe strictly to users/{uid} data once authenticated AND verified
  useEffect(() => {
    if (!activeUid || !currentUser) return;

    let cancelled = false;
    setDataLoading(true);
    setPermissionError(false);
    setLoadError('');

    const fallbackProfile: StudentProfile = {
      uid: activeUid,
      displayName: currentUser.displayName || '',
      email: currentUser.email || '',
      university: '',
      major: '',
    };
    setProfile(fallbackProfile);

    ensureStudentProfile({
      uid: activeUid,
      email: currentUser.email || '',
      displayName: currentUser.displayName || '',
    })
      .then((loaded) => {
        if (!cancelled) setProfile(loaded);
      })
      .catch((err) => {
        if (cancelled) return;
        if (isPermissionDeniedError(err)) {
          setPermissionError(true);
        } else {
          setLoadError(copy.genericLoadError);
        }
      });

    let coursesReady = false;
    let resourcesReady = false;
    const finishIfBoth = () => {
      if (!cancelled && coursesReady && resourcesReady) {
        setDataLoading(false);
      }
    };

    const unsubCourses = subscribeToCourses(
      activeUid,
      (items) => {
        if (cancelled) return;
        setCourses(items);
        coursesReady = true;
        finishIfBoth();
      },
      (err) => {
        if (cancelled) return;
        if (isPermissionDeniedError(err)) {
          setPermissionError(true);
        } else {
          setLoadError(copy.genericLoadError);
        }
        coursesReady = true;
        finishIfBoth();
      },
    );

    const unsubResources = subscribeToResources(
      activeUid,
      (items) => {
        if (cancelled) return;
        setResources(items);
        resourcesReady = true;
        finishIfBoth();
      },
      (err) => {
        if (cancelled) return;
        if (isPermissionDeniedError(err)) {
          setPermissionError(true);
        } else {
          setLoadError(copy.genericLoadError);
        }
        resourcesReady = true;
        finishIfBoth();
      },
    );

    return () => {
      cancelled = true;
      unsubCourses();
      unsubResources();
    };
  }, [activeUid, currentUser, copy.genericLoadError]);

  const clearAuthMessages = () => {
    setAuthError('');
    setAuthInfo('');
  };

  const handleLogin = async (email: string, password: string) => {
    setAuthBusy(true);
    clearAuthMessages();
    setSignedUpJustNow(false);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await reload(cred.user);
      setCurrentUser(cred.user);
      if (!cred.user.emailVerified) {
        setIsEmailVerified(false);
        setPendingEmail(cred.user.email || email);
        setAuthMode('verify');
        return;
      }
      await cred.user.getIdToken(true);
      setIsEmailVerified(true);
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignup = async (
    displayName: string,
    email: string,
    password: string,
  ) => {
    setAuthBusy(true);
    clearAuthMessages();
    signingUpRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(cred.user, { displayName });
      }
      await sendEmailVerification(cred.user);
      // Do NOT log them in automatically after sign-up
      await signOut(auth);
      setCurrentUser(null);
      setIsEmailVerified(false);
      setPendingEmail(email);
      setSignedUpJustNow(true);
      setAuthMode('verify');
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      signingUpRef.current = false;
      setAuthReady(true);
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setAuthBusy(true);
    clearAuthMessages();
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthInfo(copy.resetSentMsg);
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthBusy(true);
    clearAuthMessages();
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthInfo(copy.verificationResent);
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!auth.currentUser) return;
    setAuthBusy(true);
    clearAuthMessages();
    try {
      await reload(auth.currentUser);
      const refreshed = auth.currentUser;
      if (refreshed.emailVerified) {
        // Force fresh ID token so Firestore rules see email_verified == true immediately
        await refreshed.getIdToken(true);
        setCurrentUser(refreshed);
        setIsEmailVerified(true);
        setSignedUpJustNow(false);
      } else {
        setAuthError(copy.stillNotVerified);
      }
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    clearAuthMessages();
    setSignedUpJustNow(false);
    try {
      await signOut(auth);
      setCurrentUser(null);
      setIsEmailVerified(false);
      setProfile(null);
      setCourses([]);
      setResources([]);
      setAuthMode('login');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleMutationError = (err: unknown) => {
    if (isPermissionDeniedError(err)) {
      setPermissionError(true);
    }
    throw err;
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#E3E6EA] border-t-[#0F5132] animate-spin mx-auto" />
          <p className="text-sm text-[#667085]">{copy.loadingAuth}</p>
        </div>
      </div>
    );
  }

  if (!isVerifiedUser || !activeUid) {
    return (
      <AuthView
        mode={authMode}
        onModeChange={setAuthMode}
        lang={lang}
        onToggleLang={toggleLang}
        copy={copy}
        pendingEmail={pendingEmail}
        signedUpJustNow={signedUpJustNow}
        hasUnverifiedSession={Boolean(currentUser && !currentUser.emailVerified)}
        busy={authBusy}
        errorMessage={authError}
        infoMessage={authInfo}
        onClearMessages={clearAuthMessages}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onResetPassword={handleResetPassword}
        onResendVerification={handleResendVerification}
        onCheckVerified={handleCheckVerified}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <DashboardView
      lang={lang}
      onToggleLang={toggleLang}
      copy={copy}
      profile={
        profile || {
          uid: activeUid,
          displayName: currentUser?.displayName || '',
          email: currentUser?.email || '',
          university: '',
          major: '',
        }
      }
      courses={courses}
      resources={resources}
      loading={dataLoading}
      permissionError={permissionError}
      loadError={loadError}
      onSignOut={handleSignOut}
      onUpdateProfile={async (updates) => {
        try {
          await updateStudentProfile(activeUid, updates);
          if (auth.currentUser && updates.displayName.trim()) {
            await updateProfile(auth.currentUser, {
              displayName: updates.displayName.trim(),
            });
          }
          setProfile((prev) =>
            prev
              ? { ...prev, ...updates }
              : {
                  uid: activeUid,
                  email: currentUser?.email || '',
                  ...updates,
                },
          );
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onCreateCourse={async (input: CourseInput) => {
        try {
          await createCourse(activeUid, input);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onUpdateCourse={async (courseId: string, input: CourseInput) => {
        try {
          await updateCourse(activeUid, courseId, input);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onDeleteCourse={async (courseId: string, linkedResourceIds: string[]) => {
        try {
          await deleteCourse(activeUid, courseId, linkedResourceIds);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onCreateResource={async (input: StudyResourceInput) => {
        try {
          await createResource(activeUid, input);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onUpdateResource={async (
        resourceId: string,
        input: StudyResourceInput,
      ) => {
        try {
          await updateResource(activeUid, resourceId, input);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onTogglePin={async (resourceId: string, nextPinned: boolean) => {
        try {
          await toggleResourcePin(activeUid, resourceId, nextPinned);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onDeleteResource={async (resourceId: string) => {
        try {
          await deleteResource(activeUid, resourceId);
        } catch (err) {
          handleMutationError(err);
        }
      }}
      onImportResources={async (items: StudyResourceInput[]) => {
        try {
          for (const item of items) {
            await createResource(activeUid, item);
          }
        } catch (err) {
          handleMutationError(err);
        }
      }}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MasaderApp />
    </ErrorBoundary>
  );
}
