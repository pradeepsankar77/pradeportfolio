"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  FileText,
  FolderGit2,
  Image as ImageIcon,
  Layers,
  ListChecks,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User as UserIcon,
  X,
} from "lucide-react";
import {
  createCertificate,
  createProject,
  deleteCertificate,
  deleteProject,
  PROJECT_TINTS,
  updateProject,
  uploadCertificateFile,
  type CertificateRecord,
  type ProjectCategory,
  type ProjectRecord,
  type ProjectStatus,
  type ServiceEntry,
  type StackGroupEntry,
} from "@/lib/portfolio-data";
import { usePortfolioData } from "@/components/portfolio-provider";

export type StudioTab =
  | "hero"
  | "projects"
  | "services"
  | "about"
  | "stack"
  | "certificates"
  | "contact";

interface AdminStudioPanelProps {
  open: boolean;
  initialTab?: StudioTab;
  onClose: () => void;
}

const TABS: Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "services", label: "Services", icon: ListChecks },
  { id: "about", label: "About", icon: UserIcon },
  { id: "stack", label: "Stack", icon: Layers },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "contact", label: "Contact", icon: Mail },
];

const EMPTY_PROJECT = {
  title: "",
  subtitle: "",
  category: "AI & Vision" as ProjectCategory,
  year: String(new Date().getFullYear()),
  status: "idea" as ProjectStatus,
  summary: "",
  challenge: "",
  outcome: "",
  stackText: "",
  link: "",
  tint: PROJECT_TINTS[0].value,
  featured: false,
};

const EMPTY_CERT = {
  title: "",
  issuer: "",
  year: String(new Date().getFullYear()),
  credentialId: "",
  description: "",
  skillsText: "",
};

const inputCls =
  "min-h-[42px] w-full rounded-xl border border-[#171412]/16 bg-[#f6f4f0] px-3.5 text-sm text-[#171412] focus:border-[#ff4829] focus:outline-none focus:ring-2 focus:ring-[#ff4829]/20";
const areaCls =
  "w-full rounded-xl border border-[#171412]/16 bg-[#f6f4f0] p-3 text-sm text-[#171412] focus:border-[#ff4829] focus:outline-none focus:ring-2 focus:ring-[#ff4829]/20";
const labelCls =
  "mb-1 block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#5f5956]";

export function AdminStudioPanel({
  open,
  initialTab = "hero",
  onClose,
}: AdminStudioPanelProps) {
  const reduceMotion = useReducedMotion();
  const {
    user,
    isAdmin,
    firebaseReady,
    siteContent,
    projects,
    certificates,
    openAuthModal,
    logout,
    saveSection,
  } = usePortfolioData();

  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Local editable drafts synced when panel opens or remote updates arrive
  const [heroDraft, setHeroDraft] = useState(siteContent.hero);
  const [heroRolesText, setHeroRolesText] = useState(siteContent.hero.roles.join(", "));
  const [heroLettersText, setHeroLettersText] = useState(
    siteContent.hero.letterMessages.join("\n")
  );

  const [aboutDraft, setAboutDraft] = useState(siteContent.about);
  const [aboutExpText, setAboutExpText] = useState(
    siteContent.about.experience.join("\n")
  );

  const [servicesDraft, setServicesDraft] = useState(siteContent.services);
  const [stackDraft, setStackDraft] = useState(siteContent.stack);
  const [contactDraft, setContactDraft] = useState(siteContent.contact);
  const [certsPageDraft, setCertsPageDraft] = useState(siteContent.certificatesPage);

  // Project form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);

  // Certificate form state
  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setStatusMsg(null);
    setHeroDraft(siteContent.hero);
    setHeroRolesText(siteContent.hero.roles.join(", "));
    setHeroLettersText(siteContent.hero.letterMessages.join("\n"));
    setAboutDraft(siteContent.about);
    setAboutExpText(siteContent.about.experience.join("\n"));
    setServicesDraft(siteContent.services);
    setStackDraft(siteContent.stack);
    setContactDraft(siteContent.contact);
    setCertsPageDraft(siteContent.certificatesPage);
  }, [open, initialTab, siteContent]);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const requireAdmin = () => {
    if (!isAdmin) {
      openAuthModal();
      return false;
    }
    return true;
  };

  const runSave = async (label: string, fn: () => Promise<void>) => {
    if (!requireAdmin()) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      setStatusMsg({ type: "ok", text: `${label} saved live to Firestore.` });
    } catch (err) {
      setStatusMsg({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : `Failed to save ${label}. Check Firestore rules & email verification.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    const roles = heroRolesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const letterMessages = heroLettersText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    void runSave("Hero section", () =>
      saveSection("hero", {
        ...heroDraft,
        roles: roles.length > 0 ? roles : ["Developer"],
        letterMessages,
      })
    );
  };

  const handleSaveAbout = (e: React.FormEvent) => {
    e.preventDefault();
    const experience = aboutExpText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    void runSave("About section", () =>
      saveSection("about", {
        ...aboutDraft,
        experience,
      })
    );
  };

  const handleSaveServices = (e: React.FormEvent) => {
    e.preventDefault();
    void runSave("Services section", () => saveSection("services", servicesDraft));
  };

  const handleSaveStack = (e: React.FormEvent) => {
    e.preventDefault();
    void runSave("Tech stack section", () => saveSection("stack", stackDraft));
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    void runSave("Contact & footer", () => saveSection("contact", contactDraft));
  };

  const handleSaveCertsHeader = (e: React.FormEvent) => {
    e.preventDefault();
    void runSave("Certificates page header", () =>
      saveSection("certificatesPage", certsPageDraft)
    );
  };

  const handleEditProject = (p: ProjectRecord) => {
    setEditingId(p.id.startsWith("seed-") ? null : p.id);
    setProjectForm({
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      year: p.year,
      status: p.status,
      summary: p.summary,
      challenge: p.challenge,
      outcome: p.outcome,
      stackText: p.stack.join(", "),
      link: p.link,
      tint: p.tint,
      featured: p.featured,
    });
    setTab("projects");
    setStatusMsg(null);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAdmin()) return;
    const stack = projectForm.stackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);

    await runSave(editingId ? "Project update" : "New project", async () => {
      const payload = {
        title: projectForm.title.trim(),
        subtitle: projectForm.subtitle.trim(),
        category: projectForm.category,
        year: projectForm.year.trim() || String(new Date().getFullYear()),
        status: projectForm.status,
        summary: projectForm.summary.trim(),
        challenge: projectForm.challenge.trim(),
        outcome: projectForm.outcome.trim(),
        stack,
        link: projectForm.link.trim(),
        tint: projectForm.tint,
        featured: projectForm.featured,
      };
      if (editingId) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload);
      }
      setEditingId(null);
      setProjectForm(EMPTY_PROJECT);
    });
  };

  const handleDeleteProject = async (p: ProjectRecord) => {
    if (p.id.startsWith("seed-")) {
      setStatusMsg({
        type: "err",
        text: "Sample items disappear automatically once you save your first live Firestore project.",
      });
      return;
    }
    await runSave(`Delete "${p.title}"`, () => deleteProject(p.id));
  };

  const handleSaveCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAdmin()) return;
    if (!certFile) {
      setStatusMsg({
        type: "err",
        text: "Please select an image (PNG/JPG/WebP) or PDF file to upload.",
      });
      return;
    }
    await runSave("Certificate upload", async () => {
      setUploadPct(0);
      const uploaded = await uploadCertificateFile(certFile, (pct) =>
        setUploadPct(pct)
      );
      const skills = certForm.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);

      await createCertificate({
        title: certForm.title.trim(),
        issuer: certForm.issuer.trim(),
        year: certForm.year.trim() || String(new Date().getFullYear()),
        credentialId: certForm.credentialId.trim(),
        description: certForm.description.trim(),
        skills,
        fileUrl: uploaded.fileUrl,
        fileType: uploaded.fileType,
        fileName: uploaded.fileName,
        storagePath: uploaded.storagePath,
      });
      setCertForm(EMPTY_CERT);
      setCertFile(null);
      setUploadPct(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
  };

  const handleDeleteCertificate = async (cert: CertificateRecord) => {
    if (cert.id.startsWith("seed-")) {
      setStatusMsg({
        type: "err",
        text: "Sample certificates disappear automatically once you upload your first live certificate.",
      });
      return;
    }
    await runSave(`Delete "${cert.title}"`, () => deleteCertificate(cert));
  };

  const updateServiceItem = (idx: number, patch: Partial<ServiceEntry>) => {
    setServicesDraft((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const updateStackGroup = (idx: number, patch: Partial<StackGroupEntry>) => {
    setStackDraft((prev) => ({
      ...prev,
      groups: prev.groups.map((g, i) => (i === idx ? { ...g, ...patch } : g)),
    }));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-panel-title"
          className="fixed inset-0 z-[105] flex justify-end bg-[#171412]/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            className="flex h-full w-full max-w-3xl flex-col overflow-hidden border-l border-[#171412]/15 bg-[#f6f4f0] text-[#171412] shadow-2xl"
            initial={reduceMotion ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduceMotion ? undefined : { x: "100%" }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#171412]/12 bg-[#fbf9f5] px-5 py-4 sm:px-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#171412] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#f6f4f0]">
                    <ShieldCheck className="h-3 w-3 text-[#ff4829]" />
                    Admin Studio CMS
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      firebaseReady
                        ? "bg-emerald-600/12 text-emerald-800"
                        : "bg-amber-500/15 text-amber-900"
                    }`}
                  >
                    {firebaseReady ? "Live Firestore" : "Setup Needed"}
                  </span>
                </div>
                <h2
                  id="studio-panel-title"
                  className="mt-1 font-display text-xl font-bold tracking-[-0.025em] sm:text-2xl"
                >
                  Edit Every Page &amp; Section
                </h2>
                {user?.email && (
                  <p className="font-mono text-[11px] text-[#5f5956]">{user.email}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Sign out"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#171412]/18 px-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#171412] transition hover:border-[#ff4829] hover:text-[#ff4829]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Admin Studio"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#171412]/18 transition hover:bg-[#171412] hover:text-[#f6f4f0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Tabs */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-[#171412]/12 bg-[#fbf9f5] px-5 py-3 sm:px-7">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setStatusMsg(null);
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
                    tab === id
                      ? "bg-[#171412] text-[#f6f4f0]"
                      : "border border-[#171412]/15 text-[#171412] hover:border-[#171412]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              {statusMsg && (
                <div
                  role={statusMsg.type === "err" ? "alert" : "status"}
                  className={`mb-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                    statusMsg.type === "ok"
                      ? "border-emerald-700/25 bg-emerald-600/10 text-emerald-950"
                      : "border-red-600/25 bg-red-600/8 text-red-900"
                  }`}
                >
                  {statusMsg.type === "ok" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {!isAdmin && (
                <div className="mb-6 rounded-2xl border border-[#ff4829]/30 bg-[#fbf9f5] p-5 text-center">
                  <p className="font-display text-lg font-bold text-[#171412]">
                    Admin sign-in required
                  </p>
                  <p className="mt-1 text-sm text-[#5f5956]">
                    Sign in with Firebase Authentication to edit live site content.
                  </p>
                  <button
                    type="button"
                    onClick={openAuthModal}
                    className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#ff4829] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#e53d21]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Login
                  </button>
                </div>
              )}

              {/* HERO TAB */}
              {tab === "hero" && (
                <form
                  onSubmit={handleSaveHero}
                  className="space-y-4 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                >
                  <h3 className="font-display text-lg font-bold">
                    Hero &amp; Self-Writing Note
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Navbar Brand</label>
                      <input
                        value={heroDraft.brandName}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, brandName: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>First Name</label>
                      <input
                        value={heroDraft.firstName}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, firstName: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Last Name</label>
                      <input
                        value={heroDraft.lastName}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, lastName: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Status Label</label>
                      <input
                        value={heroDraft.statusLabel}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, statusLabel: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Status Detail</label>
                      <input
                        value={heroDraft.statusDetail}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, statusDetail: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Roles (comma separated)</label>
                    <input
                      value={heroRolesText}
                      onChange={(e) => setHeroRolesText(e.target.value)}
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Headline Line 1</label>
                      <input
                        value={heroDraft.headlineLine1}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, headlineLine1: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Headline Line 2</label>
                      <input
                        value={heroDraft.headlineLine2}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, headlineLine2: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Intro Description</label>
                    <textarea
                      rows={2}
                      value={heroDraft.description}
                      onChange={(e) =>
                        setHeroDraft({ ...heroDraft, description: e.target.value })
                      }
                      className={areaCls}
                    />
                  </div>

                  <div className="border-t border-[#171412]/10 pt-4">
                    <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4829]">
                      Self-Writing Letter Card
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Eyebrow</label>
                        <input
                          value={heroDraft.letterEyebrow}
                          onChange={(e) =>
                            setHeroDraft({
                              ...heroDraft,
                              letterEyebrow: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Greeting</label>
                        <input
                          value={heroDraft.letterGreeting}
                          onChange={(e) =>
                            setHeroDraft({
                              ...heroDraft,
                              letterGreeting: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>Wax Seal (2 chars)</label>
                        <input
                          maxLength={3}
                          value={heroDraft.letterSeal}
                          onChange={(e) =>
                            setHeroDraft({ ...heroDraft, letterSeal: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Postmark City</label>
                        <input
                          value={heroDraft.letterPostmark}
                          onChange={(e) =>
                            setHeroDraft({
                              ...heroDraft,
                              letterPostmark: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Stamp Text</label>
                        <input
                          value={heroDraft.letterStamp.replace("\n", " ")}
                          onChange={(e) =>
                            setHeroDraft({ ...heroDraft, letterStamp: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="mt-3">
                      <label className={labelCls}>
                        Typed Messages (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={heroLettersText}
                        onChange={(e) => setHeroLettersText(e.target.value)}
                        className={`${areaCls} font-mono text-xs`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy || !isAdmin}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {busy ? "Saving..." : "Save Hero Changes"}
                  </button>
                </form>
              )}

              {/* PROJECTS TAB */}
              {tab === "projects" && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleSaveProject}
                    className="space-y-4 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold">
                        {editingId ? "Edit Project / Idea" : "Add Project or Idea"}
                      </h3>
                      {editingId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setProjectForm(EMPTY_PROJECT);
                          }}
                          className="cursor-pointer font-mono text-[11px] text-[#ff4829] hover:underline"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Title *</label>
                        <input
                          required
                          maxLength={120}
                          value={projectForm.title}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, title: e.target.value })
                          }
                          placeholder="e.g. Smart Traffic AI"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Subtitle</label>
                        <input
                          maxLength={180}
                          value={projectForm.subtitle}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, subtitle: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>Category</label>
                        <select
                          value={projectForm.category}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              category: e.target.value as ProjectCategory,
                            })
                          }
                          className={inputCls}
                        >
                          <option value="AI & Vision">AI &amp; Vision</option>
                          <option value="Full Stack">Full Stack</option>
                          <option value="Tooling">Tooling</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Status</label>
                        <select
                          value={projectForm.status}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              status: e.target.value as ProjectStatus,
                            })
                          }
                          className={inputCls}
                        >
                          <option value="idea">Idea</option>
                          <option value="in-progress">In Progress</option>
                          <option value="shipped">Shipped</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Year</label>
                        <input
                          maxLength={20}
                          value={projectForm.year}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, year: e.target.value })
                          }
                          className={`${inputCls} font-mono`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Summary *</label>
                      <textarea
                        required
                        rows={2}
                        maxLength={1000}
                        value={projectForm.summary}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, summary: e.target.value })
                        }
                        className={areaCls}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Challenge</label>
                        <textarea
                          rows={2}
                          maxLength={2000}
                          value={projectForm.challenge}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, challenge: e.target.value })
                          }
                          className={areaCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Outcome / Plan</label>
                        <textarea
                          rows={2}
                          maxLength={2000}
                          value={projectForm.outcome}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, outcome: e.target.value })
                          }
                          className={areaCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Stack (comma separated)</label>
                        <input
                          value={projectForm.stackText}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, stackText: e.target.value })
                          }
                          className={`${inputCls} font-mono text-xs`}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Repo / Demo URL</label>
                        <input
                          type="url"
                          value={projectForm.link}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, link: e.target.value })
                          }
                          placeholder="https://github.com/..."
                          className={`${inputCls} font-mono text-xs`}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f5956]">
                          Tint:
                        </span>
                        {PROJECT_TINTS.map((t) => (
                          <button
                            key={t.value}
                            type="button"
                            aria-label={t.label}
                            onClick={() =>
                              setProjectForm({ ...projectForm, tint: t.value })
                            }
                            className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                              projectForm.tint === t.value
                                ? "scale-110 border-[#171412]"
                                : "border-transparent"
                            }`}
                            style={{ backgroundColor: t.value }}
                          />
                        ))}
                      </div>
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={projectForm.featured}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, featured: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#ff4829]"
                        />
                        Wide featured card
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={busy || !isAdmin}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      {busy
                        ? "Saving..."
                        : editingId
                        ? "Update Project"
                        : "Save to Firebase"}
                    </button>
                  </form>

                  <div className="space-y-3">
                    <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5f5956]">
                      Current Items ({projects.length})
                    </h3>
                    {projects.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#171412]/12 bg-[#fbf9f5] p-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: p.tint }}
                            />
                            <p className="truncate font-display text-sm font-bold">
                              {p.title}
                            </p>
                            <span className="rounded-full bg-[#efe9df] px-2 py-0.5 font-mono text-[10px] uppercase">
                              {p.status}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#5f5956]">
                            {p.category} · {p.year}
                            {p.id.startsWith("seed-") ? " · sample" : " · live"}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditProject(p)}
                            aria-label={`Edit ${p.title}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 hover:bg-[#171412] hover:text-[#f6f4f0]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busy || !isAdmin}
                            onClick={() => handleDeleteProject(p)}
                            aria-label={`Delete ${p.title}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SERVICES TAB */}
              {tab === "services" && (
                <form
                  onSubmit={handleSaveServices}
                  className="space-y-5 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                >
                  <h3 className="font-display text-lg font-bold">
                    Capabilities Accordion
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Kicker</label>
                      <input
                        value={servicesDraft.kicker}
                        onChange={(e) =>
                          setServicesDraft({ ...servicesDraft, kicker: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Heading</label>
                      <input
                        value={servicesDraft.title.replace("\n", " ")}
                        onChange={(e) =>
                          setServicesDraft({ ...servicesDraft, title: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Subtitle</label>
                    <textarea
                      rows={2}
                      value={servicesDraft.subtitle}
                      onChange={(e) =>
                        setServicesDraft({ ...servicesDraft, subtitle: e.target.value })
                      }
                      className={areaCls}
                    />
                  </div>

                  <div className="space-y-4">
                    {servicesDraft.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="space-y-3 rounded-xl border border-[#171412]/12 bg-[#f6f4f0] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff4829]">
                            Service 0{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setServicesDraft((prev) => ({
                                ...prev,
                                items: prev.items.filter((_, i) => i !== idx),
                              }))
                            }
                            className="cursor-pointer font-mono text-[10px] text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            value={item.name}
                            onChange={(e) =>
                              updateServiceItem(idx, { name: e.target.value })
                            }
                            placeholder="Service title"
                            className={inputCls}
                          />
                          <input
                            value={item.discipline}
                            onChange={(e) =>
                              updateServiceItem(idx, { discipline: e.target.value })
                            }
                            placeholder="Short tagline"
                            className={inputCls}
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) =>
                            updateServiceItem(idx, { description: e.target.value })
                          }
                          placeholder="Description"
                          className={areaCls}
                        />
                        <input
                          value={item.tags.join(", ")}
                          onChange={(e) =>
                            updateServiceItem(idx, {
                              tags: e.target.value
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Tags (comma separated)"
                          className={`${inputCls} font-mono text-xs`}
                        />
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setServicesDraft((prev) => ({
                          ...prev,
                          items: [
                            ...prev.items,
                            {
                              name: "New Capability",
                              discipline: "Subtitle",
                              description: "Describe what you offer.",
                              tags: [],
                            },
                          ],
                        }))
                      }
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#171412]/20 px-4 text-xs font-semibold uppercase tracking-[0.08em]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Service
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Footer Left</label>
                      <input
                        value={servicesDraft.footerLeft}
                        onChange={(e) =>
                          setServicesDraft({
                            ...servicesDraft,
                            footerLeft: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Footer Right</label>
                      <input
                        value={servicesDraft.footerRight}
                        onChange={(e) =>
                          setServicesDraft({
                            ...servicesDraft,
                            footerRight: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy || !isAdmin}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {busy ? "Saving..." : "Save Services Changes"}
                  </button>
                </form>
              )}

              {/* ABOUT TAB */}
              {tab === "about" && (
                <form
                  onSubmit={handleSaveAbout}
                  className="space-y-4 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                >
                  <h3 className="font-display text-lg font-bold">
                    About, Quote, Education &amp; Experience
                  </h3>
                  <div>
                    <label className={labelCls}>Heading</label>
                    <input
                      value={aboutDraft.heading}
                      onChange={(e) =>
                        setAboutDraft({ ...aboutDraft, heading: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bio</label>
                    <textarea
                      rows={3}
                      value={aboutDraft.bio}
                      onChange={(e) =>
                        setAboutDraft({ ...aboutDraft, bio: e.target.value })
                      }
                      className={areaCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Quote</label>
                    <input
                      value={aboutDraft.quote}
                      onChange={(e) =>
                        setAboutDraft({ ...aboutDraft, quote: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="space-y-3 border-t border-[#171412]/10 pt-4">
                    <div className="flex items-center justify-between">
                      <span className={labelCls}>Education</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAboutDraft((prev) => ({
                            ...prev,
                            education: [
                              ...prev.education,
                              { title: "Degree / Program", detail: "Year / Status" },
                            ],
                          }))
                        }
                        className="cursor-pointer font-mono text-[10px] text-[#ff4829] hover:underline"
                      >
                        + Add row
                      </button>
                    </div>
                    {aboutDraft.education.map((edu, idx) => (
                      <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          value={edu.title}
                          onChange={(e) =>
                            setAboutDraft((prev) => ({
                              ...prev,
                              education: prev.education.map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              ),
                            }))
                          }
                          className={inputCls}
                        />
                        <div className="flex gap-2">
                          <input
                            value={edu.detail}
                            onChange={(e) =>
                              setAboutDraft((prev) => ({
                                ...prev,
                                education: prev.education.map((it, i) =>
                                  i === idx ? { ...it, detail: e.target.value } : it
                                ),
                              }))
                            }
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setAboutDraft((prev) => ({
                                ...prev,
                                education: prev.education.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove education row"
                            className="inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#171412]/15 text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className={labelCls}>
                      Experience Highlights (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutExpText}
                      onChange={(e) => setAboutExpText(e.target.value)}
                      className={areaCls}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy || !isAdmin}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {busy ? "Saving..." : "Save About Changes"}
                  </button>
                </form>
              )}

              {/* STACK TAB */}
              {tab === "stack" && (
                <form
                  onSubmit={handleSaveStack}
                  className="space-y-4 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                >
                  <h3 className="font-display text-lg font-bold">
                    Tech Stack Groups
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Heading</label>
                      <input
                        value={stackDraft.heading}
                        onChange={(e) =>
                          setStackDraft({ ...stackDraft, heading: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Subtitle</label>
                      <input
                        value={stackDraft.subtitle}
                        onChange={(e) =>
                          setStackDraft({ ...stackDraft, subtitle: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    {stackDraft.groups.map((group, idx) => (
                      <div
                        key={idx}
                        className="space-y-2 rounded-xl border border-[#171412]/12 bg-[#f6f4f0] p-4"
                      >
                        <input
                          value={group.title}
                          onChange={(e) =>
                            updateStackGroup(idx, { title: e.target.value })
                          }
                          className={inputCls}
                        />
                        <input
                          value={group.items.join(", ")}
                          onChange={(e) =>
                            updateStackGroup(idx, {
                              items: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Tools (comma separated)"
                          className={`${inputCls} font-mono text-xs`}
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={busy || !isAdmin}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {busy ? "Saving..." : "Save Stack Changes"}
                  </button>
                </form>
              )}

              {/* CERTIFICATES TAB */}
              {tab === "certificates" && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleSaveCertsHeader}
                    className="space-y-3 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                  >
                    <h3 className="font-display text-lg font-bold">
                      Certificates Page Heading
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        value={certsPageDraft.kicker}
                        onChange={(e) =>
                          setCertsPageDraft({
                            ...certsPageDraft,
                            kicker: e.target.value,
                          })
                        }
                        placeholder="Kicker"
                        className={inputCls}
                      />
                      <input
                        value={certsPageDraft.headingLine1}
                        onChange={(e) =>
                          setCertsPageDraft({
                            ...certsPageDraft,
                            headingLine1: e.target.value,
                          })
                        }
                        placeholder="Heading line 1"
                        className={inputCls}
                      />
                      <input
                        value={certsPageDraft.headingLine2}
                        onChange={(e) =>
                          setCertsPageDraft({
                            ...certsPageDraft,
                            headingLine2: e.target.value,
                          })
                        }
                        placeholder="Heading line 2"
                        className={inputCls}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={certsPageDraft.description}
                      onChange={(e) =>
                        setCertsPageDraft({
                          ...certsPageDraft,
                          description: e.target.value,
                        })
                      }
                      className={areaCls}
                    />
                    <button
                      type="submit"
                      disabled={busy || !isAdmin}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#171412] px-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Page Header
                    </button>
                  </form>

                  <form
                    onSubmit={handleSaveCertificate}
                    className="space-y-4 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                  >
                    <h3 className="font-display text-lg font-bold">
                      Upload Certificate (Image or PDF)
                    </h3>
                    <label
                      htmlFor="cert-file-input"
                      className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#171412]/20 bg-[#f6f4f0] px-4 py-7 text-center transition hover:border-[#ff4829] hover:bg-[#ff4829]/5"
                    >
                      <input
                        ref={fileInputRef}
                        id="cert-file-input"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
                        className="sr-only"
                        onChange={(e) => {
                          setCertFile(e.target.files?.[0] ?? null);
                          setStatusMsg(null);
                        }}
                      />
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#efe9df] text-[#ff4829]">
                        <Upload className="h-5 w-5" />
                      </span>
                      {certFile ? (
                        <div>
                          <p className="font-mono text-xs font-medium">{certFile.name}</p>
                          <p className="mt-0.5 text-[11px] text-[#5f5956]">
                            {(certFile.size / 1024 / 1024).toFixed(2)} MB · Click to change
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-semibold">Choose Image or PDF</p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#5f5956]">
                            PNG, JPG, WebP, or PDF · Max 10 MB
                          </p>
                        </div>
                      )}
                    </label>

                    {busy && uploadPct > 0 && (
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#efe9df]">
                        <div
                          className="h-full bg-[#ff4829] transition-all duration-150"
                          style={{ width: `${uploadPct}%` }}
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        required
                        maxLength={150}
                        value={certForm.title}
                        onChange={(e) =>
                          setCertForm({ ...certForm, title: e.target.value })
                        }
                        placeholder="Certificate title *"
                        className={inputCls}
                      />
                      <input
                        required
                        maxLength={120}
                        value={certForm.issuer}
                        onChange={(e) =>
                          setCertForm({ ...certForm, issuer: e.target.value })
                        }
                        placeholder="Issuer *"
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        maxLength={20}
                        value={certForm.year}
                        onChange={(e) =>
                          setCertForm({ ...certForm, year: e.target.value })
                        }
                        placeholder="Year"
                        className={`${inputCls} font-mono`}
                      />
                      <input
                        maxLength={100}
                        value={certForm.credentialId}
                        onChange={(e) =>
                          setCertForm({ ...certForm, credentialId: e.target.value })
                        }
                        placeholder="Credential ID"
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={certForm.description}
                      onChange={(e) =>
                        setCertForm({ ...certForm, description: e.target.value })
                      }
                      placeholder="Short description"
                      className={areaCls}
                    />
                    <input
                      value={certForm.skillsText}
                      onChange={(e) =>
                        setCertForm({ ...certForm, skillsText: e.target.value })
                      }
                      placeholder="Skills (comma separated)"
                      className={`${inputCls} font-mono text-xs`}
                    />
                    <button
                      type="submit"
                      disabled={busy || !isAdmin}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ff4829] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#e53d21] disabled:opacity-50"
                    >
                      <Upload className="h-4 w-4" />
                      {busy ? "Uploading..." : "Upload & Save Certificate"}
                    </button>
                  </form>

                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#171412]/12 bg-[#fbf9f5] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#efe9df]">
                            {cert.fileType === "pdf" ? (
                              <FileText className="h-4 w-4 text-[#ff4829]" />
                            ) : (
                              <ImageIcon className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold">
                              {cert.title}
                            </p>
                            <p className="truncate text-xs text-[#5f5956]">
                              {cert.issuer} · {cert.year} · {cert.fileType.toUpperCase()}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy || !isAdmin}
                          onClick={() => handleDeleteCertificate(cert)}
                          aria-label={`Delete ${cert.title}`}
                          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CONTACT TAB */}
              {tab === "contact" && (
                <form
                  onSubmit={handleSaveContact}
                  className="space-y-4 rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-5"
                >
                  <h3 className="font-display text-lg font-bold">
                    Contact &amp; Footer
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Heading Line 1</label>
                      <input
                        value={contactDraft.headingLine1}
                        onChange={(e) =>
                          setContactDraft({
                            ...contactDraft,
                            headingLine1: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Heading Line 2 (Accent)</label>
                      <input
                        value={contactDraft.headingLine2}
                        onChange={(e) =>
                          setContactDraft({
                            ...contactDraft,
                            headingLine2: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Email</label>
                      <input
                        type="email"
                        value={contactDraft.email}
                        onChange={(e) =>
                          setContactDraft({ ...contactDraft, email: e.target.value })
                        }
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Phone</label>
                      <input
                        value={contactDraft.phone}
                        onChange={(e) =>
                          setContactDraft({ ...contactDraft, phone: e.target.value })
                        }
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Address / Location</label>
                    <input
                      value={contactDraft.address}
                      onChange={(e) =>
                        setContactDraft({ ...contactDraft, address: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>GitHub URL</label>
                      <input
                        type="url"
                        value={contactDraft.githubUrl}
                        onChange={(e) =>
                          setContactDraft({
                            ...contactDraft,
                            githubUrl: e.target.value,
                          })
                        }
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>LinkedIn URL</label>
                      <input
                        type="url"
                        value={contactDraft.linkedinUrl}
                        onChange={(e) =>
                          setContactDraft({
                            ...contactDraft,
                            linkedinUrl: e.target.value,
                          })
                        }
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Copyright Text</label>
                    <input
                      value={contactDraft.copyright}
                      onChange={(e) =>
                        setContactDraft({ ...contactDraft, copyright: e.target.value })
                      }
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || !isAdmin}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {busy ? "Saving..." : "Save Contact & Footer"}
                  </button>
                </form>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
