"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Award,
  Check,
  Code2,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { EditorialServiceList } from "@/components/ui/editorial-service-list";
import { usePortfolioData } from "@/components/portfolio-provider";
import {
  AdminStudioPanel,
  type StudioTab,
} from "@/components/admin-studio-panel";
import {
  deleteCertificate,
  type CertificateRecord,
  type ProjectRecord,
} from "@/lib/portfolio-data";

const CATEGORIES = ["All", "AI & Vision", "Full Stack", "Tooling", "Ideas"] as const;
const CERT_FILTERS = ["All", "image", "pdf"] as const;
const STACK_ICONS = [Code2, Cpu, Layers, Database];
const EASE = [0.16, 1, 0.3, 1] as const;

interface PortfolioSectionsProps {
  onReplayIntro: () => void;
}

export function PortfolioSections({ onReplayIntro }: PortfolioSectionsProps) {
  const reduceMotion = useReducedMotion();
  const {
    isAdmin,
    firebaseReady,
    siteContent,
    siteContentIsLive,
    projects,
    certificates,
    projectsUsingSeed,
    certsUsingSeed,
    openAuthModal,
  } = usePortfolioData();

  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [certFilter, setCertFilter] =
    useState<(typeof CERT_FILTERS)[number]>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(
    null
  );
  const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(null);
  const [copied, setCopied] = useState<"email" | "phone" | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>("hero");

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    if (activeCategory === "Ideas") {
      return projects.filter((p) => p.status === "idea");
    }
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const filteredCerts = useMemo(() => {
    if (certFilter === "All") return certificates;
    return certificates.filter((c) => c.fileType === certFilter);
  }, [certificates, certFilter]);

  useEffect(() => {
    if (!selectedProject && !previewCert) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        setPreviewCert(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedProject, previewCert]);

  const handleCopy = async (value: string, field: "email" | "phone") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // Clipboard may be blocked on insecure origins
    }
  };

  const openStudio = (tab: StudioTab) => {
    if (!isAdmin) {
      openAuthModal();
      return;
    }
    setStudioTab(tab);
    setStudioOpen(true);
  };

  const handleDeleteCert = async (cert: CertificateRecord) => {
    if (!isAdmin || cert.id.startsWith("seed-")) return;
    try {
      await deleteCertificate(cert);
    } catch {
      // Errors can be retried inside Admin Studio
    }
  };

  const EditBtn = ({
    tab,
    label,
    dark = false,
  }: {
    tab: StudioTab;
    label: string;
    dark?: boolean;
  }) =>
    isAdmin ? (
      <button
        type="button"
        onClick={() => openStudio(tab)}
        className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
          dark
            ? "border-white/25 bg-white/10 text-[#f6f4f0] hover:border-[#ff4829] hover:bg-[#ff4829]"
            : "border-[#ff4829]/40 bg-[#ff4829]/10 text-[#ff4829] hover:bg-[#ff4829] hover:text-[#f6f4f0]"
        }`}
      >
        <Pencil className="h-3 w-3" />
        <span>{label}</span>
      </button>
    ) : null;

  const reveal = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: "some" as const },
          transition: { duration: 0.65, delay, ease: EASE },
        };

  const { about, services, stack, contact, certificatesPage } = siteContent;

  return (
    <div className="relative bg-[#f6f4f0] text-[#171412]">
      {/* Divider + Admin quick bar when signed in */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="h-px w-full bg-[#171412]/12" />
        {isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#171412]">
              <ShieldCheck className="h-4 w-4 text-[#ff4829]" />
              Admin Mode Active · {siteContentIsLive ? "Live Firestore" : "Editing"}
            </span>
            <div className="flex flex-wrap gap-2">
              <EditBtn tab="hero" label="Edit Hero" />
              <EditBtn tab="projects" label="Projects" />
              <EditBtn tab="services" label="Services" />
              <EditBtn tab="certificates" label="Certificates" />
              <EditBtn tab="about" label="About" />
              <EditBtn tab="stack" label="Stack" />
              <EditBtn tab="contact" label="Contact" />
            </div>
          </div>
        )}
      </div>

      {/* SECTION 1: SELECTED WORK & LIVE PROJECT IDEAS */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="mx-auto w-full max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
      >
        <motion.div
          {...reveal(0)}
          className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <p className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#ff4829]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Selected Work &amp; Ideas</span>
              </p>
              <span className="rounded-full border border-[#171412]/12 bg-[#fbf9f5] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f5956]">
                {firebaseReady && !projectsUsingSeed
                  ? "Live Firestore"
                  : "Sample · Add live item"}
              </span>
              <EditBtn tab="projects" label="Edit Projects" />
            </div>
            <h2
              id="projects-heading"
              className="font-display text-4xl font-bold leading-[0.96] tracking-[-0.04em] text-[#171412] sm:text-5xl lg:text-6xl"
            >
              Projects built for
              <br />
              real-world clarity.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter projects by discipline"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`relative min-h-[42px] cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829] ${
                      isActive
                        ? "text-[#f6f4f0]"
                        : "border border-[#171412]/18 text-[#171412] hover:border-[#171412]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeFilterPill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { duration: 0.32, ease: EASE }
                        }
                        className="absolute inset-0 rounded-full bg-[#171412]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => openStudio("projects")}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#ff4829]/40 bg-[#ff4829]/10 px-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#ff4829] transition hover:bg-[#ff4829] hover:text-[#f6f4f0]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isAdmin ? "Add Idea" : "Admin Add"}</span>
            </button>
          </div>
        </motion.div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#171412]/20 bg-[#fbf9f5] p-12 text-center">
            <p className="font-display text-xl font-bold text-[#171412]">
              No items in &ldquo;{activeCategory}&rdquo; yet.
            </p>
            <p className="mt-2 text-sm text-[#5f5956]">
              Sign in as admin to add new projects or live ideas to Firebase.
            </p>
            <button
              type="button"
              onClick={() => openStudio("projects")}
              className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Project / Idea</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => {
                const wide = activeCategory === "All" && project.featured;
                return (
                  <motion.article
                    key={project.id}
                    layout={!reduceMotion}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE }}
                    className={`${
                      wide ? "md:col-span-7" : "md:col-span-5"
                    } group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-6 transition-shadow duration-300 hover:shadow-[0_22px_50px_-28px_rgba(23,20,18,0.3)] sm:p-8`}
                  >
                    <div>
                      <div className="mb-6 flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-medium text-[#171412]"
                            style={{ backgroundColor: project.tint }}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#5f5956]">
                            {project.category} · {project.year}
                          </span>
                          {project.status !== "shipped" && (
                            <span className="rounded-full bg-[#ff4829]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ff4829]">
                              {project.status === "idea" ? "Idea" : "In Progress"}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          aria-label={`Open case study for ${project.title}`}
                          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#171412]/18 text-[#171412] transition-all duration-200 group-hover:border-[#ff4829] group-hover:bg-[#ff4829] group-hover:text-[#f6f4f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]"
                        >
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>

                      <h3 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#171412] sm:text-3xl">
                        {project.title}
                      </h3>
                      {project.subtitle && (
                        <p className="mt-1.5 text-sm font-medium text-[#ff4829]">
                          {project.subtitle}
                        </p>
                      )}
                      <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#5f5956] sm:text-[15px]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#171412]/10 pt-5">
                      <ul className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-full bg-[#efe9df] px-3 py-1 font-mono text-[11px] font-medium text-[#171412]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="min-h-[44px] cursor-pointer whitespace-nowrap text-xs font-semibold uppercase tracking-[0.12em] text-[#171412] underline decoration-[#171412]/30 underline-offset-4 transition hover:text-[#ff4829] hover:decoration-[#ff4829]"
                      >
                        Read details
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* SECTION 2: LIVE EDITORIAL SERVICE LIST ACCORDION */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-16">
        <motion.div {...reveal(0)}>
          {isAdmin && (
            <div className="mb-3 flex justify-end">
              <EditBtn tab="services" label="Edit Services" />
            </div>
          )}
          <EditorialServiceList
            kicker={services.kicker}
            title={services.title}
            subtitle={services.subtitle}
            services={services.items}
            footerLeft={services.footerLeft}
            footerRight={services.footerRight}
          />
        </motion.div>
      </section>

      {/* SECTION 3: MERGED FULL CERTIFICATES & CREDENTIALS ARCHIVE */}
      <section
        id="certificates"
        aria-labelledby="certificates-heading"
        className="mx-auto w-full max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
      >
        <motion.div
          {...reveal(0)}
          className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#ff4829]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{certificatesPage.kicker}</span>
              </span>
              <span className="rounded-full border border-[#171412]/12 bg-[#fbf9f5] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f5956]">
                {firebaseReady && !certsUsingSeed
                  ? "Live Firestore"
                  : "Sample · Upload live cert"}
              </span>
              <EditBtn tab="certificates" label="Edit Header" />
            </div>
            <h2
              id="certificates-heading"
              className="font-display text-4xl font-bold leading-[0.96] tracking-[-0.04em] text-[#171412] sm:text-5xl lg:text-6xl"
            >
              {certificatesPage.headingLine1}
              <br />
              {certificatesPage.headingLine2}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#5f5956] sm:text-base">
              {certificatesPage.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CERT_FILTERS.map((f) => {
              const active = certFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setCertFilter(f)}
                  className={`min-h-[42px] cursor-pointer rounded-full px-4 text-xs font-semibold uppercase tracking-[0.1em] transition ${
                    active
                      ? "bg-[#171412] text-[#f6f4f0]"
                      : "border border-[#171412]/18 text-[#171412] hover:border-[#171412]"
                  }`}
                >
                  {f === "All" ? "All" : f === "image" ? "Images" : "PDFs"}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => openStudio("certificates")}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#ff4829]/40 bg-[#ff4829]/10 px-5 text-xs font-semibold uppercase tracking-[0.1em] text-[#ff4829] transition hover:bg-[#ff4829] hover:text-[#f6f4f0]"
            >
              {isAdmin ? (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Upload Image / PDF</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Upload (Admin)</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCerts.map((cert, idx) => (
            <motion.article
              key={cert.id}
              {...reveal(idx * 0.04)}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] transition-shadow hover:shadow-[0_22px_50px_-28px_rgba(23,20,18,0.28)]"
            >
              {/* Preview Frame */}
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-[#171412]/10 bg-[#efe9df]">
                {cert.fileUrl ? (
                  cert.fileType === "image" ? (
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="h-full w-full cursor-pointer overflow-hidden"
                    >
                      <img
                        src={cert.fileUrl}
                        alt={cert.title}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-3 p-6 text-center transition hover:bg-[#e7dfd2]"
                    >
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#171412] text-[#ff4829]">
                        <FileText className="h-7 w-7" />
                      </span>
                      <span className="font-mono text-xs font-medium text-[#171412]">
                        {cert.fileName || "PDF Certificate"}
                      </span>
                      <span className="text-[11px] text-[#5f5956]">
                        Click to preview PDF
                      </span>
                    </button>
                  )
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center text-[#5f5956]">
                    {cert.fileType === "pdf" ? (
                      <FileText className="h-9 w-9 text-[#ff4829]/80" />
                    ) : (
                      <ImageIcon className="h-9 w-9 text-[#171412]/45" />
                    )}
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
                      {cert.fileType === "pdf"
                        ? "PDF Slot Ready"
                        : "Image Slot Ready"}
                    </span>
                  </div>
                )}

                <span className="absolute top-3 left-3 rounded-full bg-[#171412] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#f6f4f0]">
                  {cert.fileType}
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-[#fbf9f5]/90 px-2.5 py-1 font-mono text-[10px] font-medium text-[#171412]">
                  {cert.year}
                </span>
              </div>

              {/* Details */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#171412]">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#ff4829]">
                    {cert.issuer}
                  </p>
                  {cert.description && (
                    <p className="mt-3 text-sm leading-relaxed text-[#5f5956]">
                      {cert.description}
                    </p>
                  )}
                  {cert.skills.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {cert.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full bg-[#efe9df] px-3 py-1 font-mono text-[10px] font-medium text-[#171412]"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#171412]/10 pt-4">
                  <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f5956]">
                    {cert.credentialId ? `ID: ${cert.credentialId}` : "Verified"}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    {cert.fileUrl && (
                      <a
                        href={cert.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#171412]/18 px-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#171412] transition hover:bg-[#171412] hover:text-[#f6f4f0]"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {isAdmin && !cert.id.startsWith("seed-") && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCert(cert)}
                        aria-label={`Delete ${cert.title}`}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171412]/18 text-red-600 transition hover:border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* SECTION 4: LIVE ABOUT, STATS, EDUCATION & EXPERIENCE */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div {...reveal(0)} className="lg:col-span-5">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#ff4829]">
                About &amp; Background
              </p>
              <EditBtn tab="about" label="Edit About" />
            </div>
            <h2
              id="about-heading"
              className="font-display text-4xl font-bold leading-[0.98] tracking-[-0.04em] text-[#171412] sm:text-5xl"
            >
              {about.heading}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[#5f5956]">
              {about.bio}
            </p>
            {about.quote && (
              <blockquote className="mt-8 border-l-2 border-[#ff4829] pl-5 font-mono text-sm leading-relaxed text-[#171412]">
                &ldquo;{about.quote}&rdquo;
              </blockquote>
            )}
          </motion.div>

          <motion.div
            {...reveal(0.08)}
            className="flex flex-col gap-6 lg:col-span-7"
          >
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                {
                  label: "Projects",
                  value: String(projects.length).padStart(2, "0"),
                },
                { label: "Track", value: "B.Tech" },
                {
                  label: "Certs",
                  value: String(certificates.length).padStart(2, "0"),
                },
                { label: "Status", value: siteContent.hero.statusLabel },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#171412]/12 bg-[#fbf9f5] p-4"
                >
                  <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#5f5956]">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#171412]">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-6">
                <h3 className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ff4829]">
                  Education
                </h3>
                <ul className="space-y-4 text-sm">
                  {about.education.map((edu, idx) => (
                    <li
                      key={`${edu.title}-${idx}`}
                      className={
                        idx < about.education.length - 1
                          ? "border-b border-[#171412]/10 pb-3"
                          : ""
                      }
                    >
                      <p className="font-semibold text-[#171412]">{edu.title}</p>
                      <p className="mt-0.5 text-[#5f5956]">{edu.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-6">
                <h3 className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ff4829]">
                  Experience
                </h3>
                <ul className="space-y-3 text-sm text-[#171412]">
                  {about.experience.map((exp, idx) => (
                    <li key={`${exp}-${idx}`} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff4829]" />
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 5: LIVE TECH STACK INDEX */}
      <section
        id="stack"
        aria-labelledby="stack-heading"
        className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
      >
        <motion.div
          {...reveal(0)}
          className="rounded-2xl border border-[#171412]/12 bg-[#fbf9f5] p-6 sm:p-10"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#ff4829]">
                  Toolkit
                </p>
                <EditBtn tab="stack" label="Edit Stack" />
              </div>
              <h2
                id="stack-heading"
                className="font-display text-3xl font-bold tracking-[-0.03em] text-[#171412] sm:text-4xl"
              >
                {stack.heading}
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#5f5956]">{stack.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-[#171412]/12 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {stack.groups.map((group, idx) => {
              const Icon = STACK_ICONS[idx % STACK_ICONS.length];
              return (
                <div key={`${group.title}-${idx}`}>
                  <div className="mb-4 flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#efe9df] text-[#171412]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-bold text-[#171412]">
                      {group.title}
                    </h3>
                  </div>
                  <ul className="space-y-2 text-sm text-[#5f5956]">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center justify-between border-b border-[#171412]/8 pb-2 font-mono text-xs text-[#171412]"
                      >
                        <span>{item}</span>
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#ff4829]/60"
                          aria-hidden="true"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* SECTION 6: LIVE CONTACT & FOOTER */}
      <footer
        id="contact"
        aria-labelledby="contact-heading"
        className="bg-[#171412] text-[#f6f4f0]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#ff4829]">
                  Let&apos;s Collaborate
                </p>
                <EditBtn tab="contact" label="Edit Footer" dark />
              </div>
              <h2
                id="contact-heading"
                className="font-display text-4xl font-bold leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl"
              >
                {contact.headingLine1}
                <br />
                <span className="text-[#ff4829]">{contact.headingLine2}</span>
              </h2>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#ff4829] px-7 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#f6f4f0] transition hover:bg-[#ff5e42]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Start a project</span>
                </a>

                <button
                  type="button"
                  onClick={() => openStudio("hero")}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#f6f4f0] transition hover:border-[#ff4829] hover:bg-[#ff4829]/15"
                >
                  {isAdmin ? (
                    <>
                      <ShieldCheck className="h-4 w-4 text-[#ff4829]" />
                      <span>Open Admin Studio</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>Admin Login</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#f6f4f0] transition hover:border-white hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Replay intro</span>
                </button>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <button
                type="button"
                onClick={() => handleCopy(contact.email, "email")}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-left transition hover:border-[#ff4829]/70"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#ff4829]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono text-xs sm:text-sm">
                    {contact.email}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
                  {copied === "email" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#ff4829]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy(contact.phone, "phone")}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-left transition hover:border-[#ff4829]/70"
              >
                <span className="flex items-center gap-3">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#ff4829]"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs sm:text-sm">
                    {contact.phone}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
                  {copied === "phone" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#ff4829]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </span>
              </button>

              <div className="flex items-center gap-3 px-2 pt-1 text-xs text-white/70">
                <MapPin
                  className="h-4 w-4 shrink-0 text-[#ff4829]"
                  aria-hidden="true"
                />
                <span>{contact.address}</span>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-6 text-xs text-white/65 sm:flex-row sm:items-center">
            <p className="font-mono">{contact.copyright}</p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#certificates"
                className="inline-flex min-h-[44px] items-center transition hover:text-[#ff4829]"
              >
                Certificates
              </a>
              <a
                href={contact.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center transition hover:text-[#ff4829]"
              >
                GitHub
              </a>
              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center transition hover:text-[#ff4829]"
              >
                LinkedIn
              </a>
              <a
                href="#top"
                className="inline-flex min-h-[44px] items-center transition hover:text-[#ff4829]"
              >
                Back to top ↑
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Case Study Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#171412]/70 p-4 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#171412]/15 bg-[#fbf9f5] p-6 text-[#171412] shadow-2xl sm:p-9"
              initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <span
                    className="mb-3 inline-flex items-center rounded-full px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#171412]"
                    style={{ backgroundColor: selectedProject.tint }}
                  >
                    {selectedProject.status} · {selectedProject.year}
                  </span>
                  <h3
                    id="case-study-title"
                    className="font-display text-3xl font-bold tracking-[-0.03em]"
                  >
                    {selectedProject.title}
                  </h3>
                  {selectedProject.subtitle && (
                    <p className="mt-1 text-sm font-medium text-[#ff4829]">
                      {selectedProject.subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close case study"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 transition hover:bg-[#171412] hover:text-[#f6f4f0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-5 text-sm leading-relaxed text-[#5f5956] sm:text-[15px]">
                <div>
                  <h4 className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#171412]">
                    Overview
                  </h4>
                  <p>{selectedProject.summary}</p>
                </div>
                {selectedProject.challenge && (
                  <div>
                    <h4 className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#171412]">
                      Challenge
                    </h4>
                    <p>{selectedProject.challenge}</p>
                  </div>
                )}
                {selectedProject.outcome && (
                  <div>
                    <h4 className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#171412]">
                      Solution &amp; Outcome
                    </h4>
                    <p>{selectedProject.outcome}</p>
                  </div>
                )}
              </div>

              {selectedProject.stack.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-[#171412]/10 pt-5">
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-[#efe9df] px-3 py-1 font-mono text-[11px] font-medium text-[#171412]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="min-h-[44px] cursor-pointer rounded-full border border-[#171412]/20 px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em]"
                >
                  Close
                </button>
                {selectedProject.link && (
                  <a
                    href={selectedProject.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#171412] px-6 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#f6f4f0] transition hover:bg-[#ff4829]"
                  >
                    <span>View Link</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Certificate Image / PDF Lightbox Modal */}
      <AnimatePresence>
        {previewCert && previewCert.fileUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={previewCert.title}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#171412]/80 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
          >
            <motion.div
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#fbf9f5] p-4 shadow-2xl sm:p-6"
              initial={reduceMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduceMotion ? undefined : { scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#171412]">
                    {previewCert.title}
                  </h3>
                  <p className="font-mono text-xs text-[#5f5956]">
                    {previewCert.issuer} · {previewCert.year}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewCert.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#171412] px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829]"
                  >
                    <span>Open New Tab</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    aria-label="Close preview"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#171412]/18 hover:bg-[#171412] hover:text-[#f6f4f0]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {previewCert.fileType === "pdf" ? (
                <iframe
                  src={previewCert.fileUrl}
                  title={previewCert.title}
                  className="h-[70vh] w-full rounded-xl border border-[#171412]/12 bg-white"
                />
              ) : (
                <div className="flex max-h-[72vh] items-center justify-center overflow-auto rounded-xl bg-[#efe9df] p-2">
                  <img
                    src={previewCert.fileUrl}
                    alt={previewCert.title}
                    className="max-h-[68vh] w-auto rounded-lg object-contain"
                  />
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Full-Site Admin Studio CMS */}
      <AdminStudioPanel
        open={studioOpen}
        initialTab={studioTab}
        onClose={() => setStudioOpen(false)}
      />

      {/* Persistent Admin Login / Edit Site pill */}
      <button
        type="button"
        onClick={() => openStudio("hero")}
        aria-label={isAdmin ? "Edit Site in Admin Studio" : "Admin Login"}
        className="fixed right-5 bottom-5 z-50 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#171412]/20 bg-[#171412] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f6f4f0] shadow-[0_12px_30px_-10px_rgba(23,20,18,0.55)] transition hover:bg-[#ff4829]"
      >
        {isAdmin ? (
          <>
            <Pencil className="h-3.5 w-3.5 text-[#ff4829]" />
            <span>Edit Site</span>
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5 text-[#ff4829]" />
            <span>Admin Login</span>
          </>
        )}
      </button>
    </div>
  );
}
