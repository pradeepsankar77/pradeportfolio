import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase";

export type ProjectCategory = "AI & Vision" | "Full Stack" | "Tooling";
export type ProjectStatus = "shipped" | "in-progress" | "idea";

export interface ProjectRecord {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  status: ProjectStatus;
  summary: string;
  challenge: string;
  outcome: string;
  stack: string[];
  link: string;
  tint: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CertificateRecord {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialId: string;
  description: string;
  skills: string[];
  fileUrl: string;
  fileType: "image" | "pdf";
  fileName: string;
  storagePath: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EducationEntry {
  title: string;
  detail: string;
}

export interface ServiceEntry {
  name: string;
  discipline: string;
  description: string;
  tags: string[];
}

export interface StackGroupEntry {
  title: string;
  items: string[];
}

export interface SiteContent {
  hero: {
    brandName: string;
    firstName: string;
    lastName: string;
    statusLabel: string;
    statusDetail: string;
    roles: string[];
    headlineLine1: string;
    headlineLine2: string;
    description: string;
    letterEyebrow: string;
    letterGreeting: string;
    letterStamp: string;
    letterPostmark: string;
    letterSeal: string;
    letterMessages: string[];
  };
  about: {
    heading: string;
    bio: string;
    quote: string;
    education: EducationEntry[];
    experience: string[];
  };
  services: {
    kicker: string;
    title: string;
    subtitle: string;
    footerLeft: string;
    footerRight: string;
    items: ServiceEntry[];
  };
  stack: {
    heading: string;
    subtitle: string;
    groups: StackGroupEntry[];
  };
  contact: {
    headingLine1: string;
    headingLine2: string;
    email: string;
    phone: string;
    address: string;
    githubUrl: string;
    linkedinUrl: string;
    copyright: string;
  };
  certificatesPage: {
    kicker: string;
    headingLine1: string;
    headingLine2: string;
    description: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    brandName: "PRADEEP",
    firstName: "Pradeep",
    lastName: "Sankar",
    statusLabel: "Available",
    statusDetail: "Salem · 2026",
    roles: ["Data Analytics", "AI", "Full Stack"],
    headlineLine1: "Building intelligent",
    headlineLine2: "apps with quiet craft",
    description:
      "I'm a Data Science & Full Stack developer exploring creative ideas, AI-powered applications, and freelance engineering.",
    letterEyebrow: "Note to tomorrow",
    letterGreeting: "Dear tomorrow,",
    letterStamp: "Ship\nDaily",
    letterPostmark: "Salem",
    letterSeal: "SP",
    letterMessages: [
      "Keep turning messy datasets into clear decisions and calm interfaces.",
      "Build tools that genuinely help people in the moments that matter.",
      "Stay curious, ship thoughtfully, and refine every small detail.",
      "Art speaks where words are unable to explain.",
    ],
  },
  about: {
    heading: "Who is Pradeep?",
    bio: "I'm a Data Science & Full Stack developer based in Salem, India. Today I focus on exploring practical AI ideas, building resilient web & mobile products, and taking on freelance engineering collaborations.",
    quote: "Art speaks where words are unable to explain.",
    education: [
      { title: "B.Tech Undergraduate (AI & DS)", detail: "Currently pursuing" },
      { title: "Higher Secondary (12th)", detail: "Completed · 2024" },
    ],
    experience: [
      "Freelance Full Stack & AI Developer",
      "Data Analytics & Visualization Projects",
      "UI/UX Motion & Creative Web Engineering",
    ],
  },
  services: {
    kicker: "Capabilities & Craft",
    title: "Considered from\nevery angle.",
    subtitle:
      "From raw data and AI models to tactile web and mobile interfaces built to be used every day.",
    footerLeft: "Built with intent. Shipped with care.",
    footerRight: "Research → Engineer → Refine",
    items: [
      {
        name: "Data Analytics & BI",
        discipline: "Clarity from raw telemetry",
        description:
          "Exploratory analysis, automated pipelines, and crisp visual dashboards that turn complex datasets into confident, actionable decisions.",
        tags: ["Python", "SQL", "Pandas", "Visualization"],
      },
      {
        name: "Applied AI & Vision",
        discipline: "Models built for real users",
        description:
          "Practical computer vision, deepfake forensics, and LLM agent workflows designed with explainable outputs and deterministic tool-use schemas.",
        tags: ["PyTorch", "OpenCV", "Claude API", "Edge AI"],
      },
      {
        name: "Full Stack Engineering",
        discipline: "Fast, resilient web & mobile",
        description:
          "End-to-end apps using Next.js, TypeScript, Flutter, Firebase, and Supabase—crafted for speed, clean architecture, and reliable state.",
        tags: ["Next.js", "TypeScript", "Flutter", "Supabase"],
      },
      {
        name: "UI/UX & Motion Design",
        discipline: "Considered at every touchpoint",
        description:
          "Editorial typography, tactile micro-interactions, accessible contrast, and reduced-motion-friendly choreography that makes interfaces feel alive.",
        tags: ["Tailwind CSS", "Motion", "Design Systems", "WCAG"],
      },
    ],
  },
  stack: {
    heading: "Stack & technologies",
    subtitle:
      "Selected tools I reach for when moving from data exploration to shipped production apps.",
    groups: [
      {
        title: "Languages & Core",
        items: ["Python", "TypeScript", "JavaScript", "Dart", "SQL"],
      },
      {
        title: "AI & Data Science",
        items: ["PyTorch", "OpenCV", "Computer Vision", "Claude API", "Pandas"],
      },
      {
        title: "Web & Mobile",
        items: ["Next.js", "React", "Tailwind CSS", "Flutter", "Motion"],
      },
      {
        title: "Data & Cloud",
        items: ["Firebase", "Supabase", "REST APIs", "Git & GitHub", "Vercel"],
      },
    ],
  },
  contact: {
    headingLine1: "Reach out to",
    headingLine2: "build together.",
    email: "pradeepsankar62@gmail.com",
    phone: "+91 7904203805",
    address: "Sanarapatti, Vanavasi, Salem - 636457",
    githubUrl: "https://github.com/pradeep",
    linkedinUrl: "https://linkedin.com",
    copyright: "© Pradeep Sankar · pradeepdev",
  },
  certificatesPage: {
    kicker: "Verified Archive",
    headingLine1: "Certificates &",
    headingLine2: "credentials.",
    description:
      "Browse verified certificates uploaded as high-resolution images or PDF documents. Admin sign-in unlocks live Firebase Storage uploads and real-time Firestore syncing.",
  },
};

export const DEFAULT_PROJECTS: ProjectRecord[] = [
  {
    id: "seed-agriguard-ai",
    title: "AgriGuard AI",
    subtitle: "Smart Crop Disease & Soil Telemetry Platform",
    category: "AI & Vision",
    year: "2026",
    status: "shipped",
    summary:
      "Mobile-first crop disease detection and soil advisory platform powered by on-device vision models and real-time agronomy telemetry.",
    challenge:
      "Smallholder farmers often lack reliable connectivity and fast diagnostics when early leaf blight or nutrient stress appears.",
    outcome:
      "Engineered a lightweight Flutter + Python inference pipeline delivering offline-friendly triage, confidence scores, and actionable soil recommendations.",
    stack: ["Flutter", "Python", "Computer Vision", "Firebase"],
    link: "https://github.com/pradeep",
    tint: "#f8dccb",
    featured: true,
  },
  {
    id: "seed-digital-forensics-ai",
    title: "Digital Forensics Using AI",
    subtitle: "Deepfake & Media Integrity Verification",
    category: "AI & Vision",
    year: "2026",
    status: "shipped",
    summary:
      "Automated media tampering, deepfake artifact, and EXIF anomaly verification pipeline with explainable visual heatmaps.",
    challenge:
      "Investigators need interpretable evidence—not just black-box percentages—when validating manipulated images and video frames.",
    outcome:
      "Combined PyTorch artifact classifiers, OpenCV frequency analysis, and metadata diffs into an explainable inspection workflow.",
    stack: ["Python", "PyTorch", "OpenCV", "Metadata Analysis"],
    link: "https://github.com/pradeep",
    tint: "#d3e3d2",
    featured: false,
  },
  {
    id: "seed-disaster-response-system",
    title: "Disaster Response System",
    subtitle: "Real-Time Emergency Coordination App",
    category: "Full Stack",
    year: "2025",
    status: "shipped",
    summary:
      "Low-latency emergency SOS coordination and resource routing app connecting responders, shelters, and affected citizens.",
    challenge:
      "During outages and high-stress events, fragmented communication delays shelter matching and critical dispatch updates.",
    outcome:
      "Built live geolocation pin sharing, shelter capacity tracking, and real-time Supabase/Firebase sync with accessible high-contrast UI.",
    stack: ["Flutter", "Supabase", "Firebase", "Geolocation"],
    link: "https://github.com/pradeep",
    tint: "#e2daf0",
    featured: false,
  },
  {
    id: "seed-claude-api-studio",
    title: "Claude API Studio",
    subtitle: "Agentic Prompt & Tool-Use Workbench",
    category: "Tooling",
    year: "2026",
    status: "shipped",
    summary:
      "Structured prompt evaluation and agentic workflow workbench for rapid prototyping with tool-use schemas and deterministic outputs.",
    challenge:
      "Iterating on multi-step tool prompts without side-by-side schema validation slows down AI product development.",
    outcome:
      "Shipped a clean Next.js + Python evaluation studio with streaming output diffs, JSON schema checks, and reusable prompt templates.",
    stack: ["Claude API", "Python", "Next.js", "Streaming"],
    link: "https://github.com/pradeep",
    tint: "#d3e6f1",
    featured: true,
  },
];

export const DEFAULT_CERTIFICATES: CertificateRecord[] = [
  {
    id: "seed-cert-ai-ds",
    title: "AI & Data Science Specialization",
    issuer: "Computer Science (AI & DS)",
    year: "2026",
    credentialId: "PRADEEP-AIDS-2026",
    description:
      "Verified specialization covering supervised learning, feature engineering, model evaluation, and applied deep learning architectures.",
    skills: ["Machine Learning", "Neural Networks", "Data Pipelines"],
    fileUrl: "",
    fileType: "image",
    fileName: "",
    storagePath: "",
  },
  {
    id: "seed-cert-cloud-python",
    title: "Python & Cloud Engineering",
    issuer: "Cloud & Backend Engineering",
    year: "2026",
    credentialId: "PRADEEP-CLOUD-2026",
    description:
      "Credential validating production Python services, database schema design, Firebase/Supabase API integration, and deployment.",
    skills: ["Python", "Firebase", "API Design", "Cloud"],
    fileUrl: "",
    fileType: "pdf",
    fileName: "",
    storagePath: "",
  },
];

const PROJECTS_COLLECTION = "projects";
const CERTIFICATES_COLLECTION = "certificates";
const SITE_CONTENT_COLLECTION = "siteContent";
const SITE_CONTENT_DOC = "main";

export const PROJECT_TINTS = [
  { label: "Peach", value: "#f8dccb" },
  { label: "Sage", value: "#d3e3d2" },
  { label: "Lavender", value: "#e2daf0" },
  { label: "Sky", value: "#d3e6f1" },
];

function mergeSiteContent(partial: Partial<SiteContent> | undefined): SiteContent {
  if (!partial) return DEFAULT_SITE_CONTENT;
  return {
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(partial.hero ?? {}) },
    about: { ...DEFAULT_SITE_CONTENT.about, ...(partial.about ?? {}) },
    services: { ...DEFAULT_SITE_CONTENT.services, ...(partial.services ?? {}) },
    stack: { ...DEFAULT_SITE_CONTENT.stack, ...(partial.stack ?? {}) },
    contact: { ...DEFAULT_SITE_CONTENT.contact, ...(partial.contact ?? {}) },
    certificatesPage: {
      ...DEFAULT_SITE_CONTENT.certificatesPage,
      ...(partial.certificatesPage ?? {}),
    },
  };
}

export function subscribeSiteContent(
  onData: (content: SiteContent, isLive: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_SITE_CONTENT, false);
    return () => {};
  }

  return onSnapshot(
    doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SITE_CONTENT, false);
        return;
      }
      onData(mergeSiteContent(snap.data() as Partial<SiteContent>), true);
    },
    (error) => {
      onError?.(error);
      onData(DEFAULT_SITE_CONTENT, false);
    }
  );
}

export async function saveSiteContentSection<K extends keyof SiteContent>(
  section: K,
  value: SiteContent[K]
) {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(
    doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC),
    {
      [section]: value,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeProjects(
  onData: (items: ProjectRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_PROJECTS);
    return () => {};
  }

  const q = query(collection(db, PROJECTS_COLLECTION), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_PROJECTS);
        return;
      }
      const items: ProjectRecord[] = snapshot.docs.map((snap) => {
        const d = snap.data() as Partial<ProjectRecord>;
        return {
          id: snap.id,
          title: d.title ?? "Untitled Project",
          subtitle: d.subtitle ?? "",
          category: (d.category as ProjectCategory) ?? "AI & Vision",
          year: d.year ?? String(new Date().getFullYear()),
          status: (d.status as ProjectStatus) ?? "idea",
          summary: d.summary ?? "",
          challenge: d.challenge ?? "",
          outcome: d.outcome ?? "",
          stack: Array.isArray(d.stack) ? d.stack : [],
          link: d.link ?? "",
          tint: d.tint ?? "#f8dccb",
          featured: Boolean(d.featured),
          createdAt: d.createdAt,
          updatedAt: d.updatedAt,
        };
      });
      onData(items);
    },
    (error) => {
      onError?.(error);
      onData(DEFAULT_PROJECTS);
    }
  );
}

export function subscribeCertificates(
  onData: (items: CertificateRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_CERTIFICATES);
    return () => {};
  }

  const q = query(collection(db, CERTIFICATES_COLLECTION), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_CERTIFICATES);
        return;
      }
      const items: CertificateRecord[] = snapshot.docs.map((snap) => {
        const d = snap.data() as Partial<CertificateRecord>;
        return {
          id: snap.id,
          title: d.title ?? "Untitled Certificate",
          issuer: d.issuer ?? "",
          year: d.year ?? String(new Date().getFullYear()),
          credentialId: d.credentialId ?? "",
          description: d.description ?? "",
          skills: Array.isArray(d.skills) ? d.skills : [],
          fileUrl: d.fileUrl ?? "",
          fileType: d.fileType === "pdf" ? "pdf" : "image",
          fileName: d.fileName ?? "",
          storagePath: d.storagePath ?? "",
          createdAt: d.createdAt,
          updatedAt: d.updatedAt,
        };
      });
      onData(items);
    },
    (error) => {
      onError?.(error);
      onData(DEFAULT_CERTIFICATES);
    }
  );
}

export async function createProject(
  input: Omit<ProjectRecord, "id" | "createdAt" | "updatedAt">
) {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured. Add your .env.local keys first.");
  await addDoc(collection(db, PROJECTS_COLLECTION), {
    ...input,
    stack: input.stack.slice(0, 12),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateProject(
  id: string,
  input: Partial<Omit<ProjectRecord, "id" | "createdAt" | "updatedAt">>
) {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured. Add your .env.local keys first.");
  await updateDoc(doc(db, PROJECTS_COLLECTION, id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(id: string) {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured. Add your .env.local keys first.");
  await deleteDoc(doc(db, PROJECTS_COLLECTION, id));
}

export function uploadCertificateFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ fileUrl: string; storagePath: string; fileType: "image" | "pdf"; fileName: string }> {
  return new Promise((resolve, reject) => {
    const storage = getFirebaseStorage();
    if (!storage) {
      reject(new Error("Firebase Storage is not configured. Add your .env.local keys first."));
      return;
    }

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const allowedImages = ["image/png", "image/jpeg", "image/webp"];
    const isImage = allowedImages.includes(file.type);
    if (!isPdf && !isImage) {
      reject(new Error("Only PNG, JPG, WebP images and PDF documents are allowed."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("File size must be under 10 MB."));
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `certificates/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: isPdf ? "application/pdf" : file.type,
    });

    task.on(
      "state_changed",
      (snap) => {
        const pct = snap.totalBytes
          ? Math.round((snap.bytesTransferred / snap.totalBytes) * 100)
          : 0;
        onProgress?.(pct);
      },
      (err) => reject(err),
      async () => {
        try {
          const fileUrl = await getDownloadURL(task.snapshot.ref);
          resolve({
            fileUrl,
            storagePath,
            fileType: isPdf ? "pdf" : "image",
            fileName: file.name,
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function createCertificate(
  input: Omit<CertificateRecord, "id" | "createdAt" | "updatedAt">
) {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured. Add your .env.local keys first.");
  await addDoc(collection(db, CERTIFICATES_COLLECTION), {
    ...input,
    skills: input.skills.slice(0, 10),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCertificate(cert: CertificateRecord) {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured. Add your .env.local keys first.");
  await deleteDoc(doc(db, CERTIFICATES_COLLECTION, cert.id));
  if (cert.storagePath) {
    const storage = getFirebaseStorage();
    if (storage) {
      try {
        await deleteObject(ref(storage, cert.storagePath));
      } catch {
        // Ignore missing storage object errors after deleting Firestore record
      }
    }
  }
}
