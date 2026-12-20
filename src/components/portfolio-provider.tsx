"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
  ADMIN_EMAIL,
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase";
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_CONTENT,
  saveSiteContentSection,
  subscribeCertificates,
  subscribeProjects,
  subscribeSiteContent,
  type CertificateRecord,
  type ProjectRecord,
  type SiteContent,
} from "@/lib/portfolio-data";
import { AdminAuthModal } from "@/components/admin-auth-modal";

interface PortfolioContextValue {
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  firebaseReady: boolean;
  siteContent: SiteContent;
  siteContentIsLive: boolean;
  projects: ProjectRecord[];
  certificates: CertificateRecord[];
  projectsUsingSeed: boolean;
  certsUsingSeed: boolean;
  syncError: string | null;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  logout: () => Promise<void>;
  saveSection: <K extends keyof SiteContent>(
    section: K,
    value: SiteContent[K]
  ) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [siteContentIsLive, setSiteContentIsLive] = useState(false);
  const [projects, setProjects] = useState<ProjectRecord[]>(DEFAULT_PROJECTS);
  const [certificates, setCertificates] = useState<CertificateRecord[]>(DEFAULT_CERTIFICATES);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsubSite = subscribeSiteContent(
      (content, isLive) => {
        setSiteContent(content);
        setSiteContentIsLive(isLive);
      },
      (err) => setSyncError(err.message)
    );
    const unsubProjects = subscribeProjects(
      (items) => {
        setProjects(items);
        setSyncError(null);
      },
      (err) => setSyncError(err.message)
    );
    const unsubCerts = subscribeCertificates(
      (items) => {
        setCertificates(items);
        setSyncError(null);
      },
      (err) => setSyncError(err.message)
    );
    return () => {
      unsubSite();
      unsubProjects();
      unsubCerts();
    };
  }, []);

  const isAdmin = useMemo(
    () =>
      Boolean(
        user &&
          user.email &&
          user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
      ),
    [user]
  );

  const projectsUsingSeed = useMemo(
    () => projects.every((p) => p.id.startsWith("seed-")),
    [projects]
  );

  const certsUsingSeed = useMemo(
    () => certificates.every((c) => c.id.startsWith("seed-")),
    [certificates]
  );

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const logout = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  }, []);

  const saveSection = useCallback(
    async <K extends keyof SiteContent>(section: K, value: SiteContent[K]) => {
      await saveSiteContentSection(section, value);
    },
    []
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      user,
      isAdmin,
      authLoading,
      firebaseReady: isFirebaseConfigured,
      siteContent,
      siteContentIsLive,
      projects,
      certificates,
      projectsUsingSeed,
      certsUsingSeed,
      syncError,
      openAuthModal,
      closeAuthModal,
      logout,
      saveSection,
    }),
    [
      user,
      isAdmin,
      authLoading,
      siteContent,
      siteContentIsLive,
      projects,
      certificates,
      projectsUsingSeed,
      certsUsingSeed,
      syncError,
      openAuthModal,
      closeAuthModal,
      logout,
      saveSection,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
      <AdminAuthModal open={authModalOpen} onClose={closeAuthModal} />
    </PortfolioContext.Provider>
  );
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolioData must be used inside <PortfolioProvider>");
  }
  return ctx;
}
