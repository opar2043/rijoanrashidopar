"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FaArrowLeft, FaArrowRight, FaImage, FaPlus, FaStar, FaTimes, FaTrash } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import { projectApi } from "@/service/projects";
import { apiErrorMessage, apiFieldErrors } from "@/service/api";
import type { PROJECT, PROJECT_INPUT, PROJECT_SCREENSHOT } from "@/service/type";
import { discardUpload, uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

const EMPTY: PROJECT_INPUT = {
  title: "",
  slug: "",
  category: "",
  shortDescription: "",
  description: "",
  coverImage: "",
  coverImagePublicId: "",
  screenshots: [],
  liveUrl: "",
  githubUrl: "",
  technologies: [],
  clientName: "",
  resultSummary: "",
  featured: false,
  status: "draft",
  isVisible: true,
  order: 0,
};

const DESCRIPTION_HINT = `Executive Summary
One or two sentences about the project.

The Architectural Challenge
What problem had to be solved.

The Engineering Solution
How you built it.

Key Highlights
- First highlight
- Second highlight`;

const slugify = (v: string) =>
  v
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

type Errors = Partial<Record<keyof PROJECT_INPUT, string>>;

/** Shared create/edit form for projects (dashboard). */
export default function ProjectForm({ initial }: { initial?: PROJECT }) {
  const router = useRouter();
  const editing = Boolean(initial);
  const [form, setForm] = useState<PROJECT_INPUT>(() => (initial ? { ...EMPTY, ...initial } : EMPTY));
  const [slugTouched, setSlugTouched] = useState(editing);
  const [categories, setCategories] = useState<string[]>([]);
  const [techInput, setTechInput] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [shotProgress, setShotProgress] = useState<number | null>(null);
  // Images uploaded in this session; removed ones are discarded if never saved.
  const sessionUploads = useRef(new Set<string>());

  useEffect(() => {
    projectApi
      .adminMeta()
      .then((meta) => setCategories(meta.categories || []))
      .catch(() => {});
  }, []);

  const set = <K extends keyof PROJECT_INPUT>(key: K, value: PROJECT_INPUT[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onTitle = (title: string) => {
    setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));
    if (errors.title) setErrors((e) => ({ ...e, title: undefined }));
  };

  // ---------- Images ----------
  const onCover = async (file?: File) => {
    if (!file) return;
    setCoverProgress(0);
    try {
      const img = await uploadImage(file, { onProgress: setCoverProgress });
      sessionUploads.current.add(img.publicId);
      if (form.coverImagePublicId && sessionUploads.current.has(form.coverImagePublicId)) {
        discardUpload(form.coverImagePublicId);
      }
      setForm((f) => ({ ...f, coverImage: img.url, coverImagePublicId: img.publicId }));
      setErrors((e) => ({ ...e, coverImage: undefined }));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Cover upload failed"));
    } finally {
      setCoverProgress(null);
    }
  };

  const removeCover = () => {
    if (form.coverImagePublicId && sessionUploads.current.has(form.coverImagePublicId)) {
      discardUpload(form.coverImagePublicId);
    }
    setForm((f) => ({ ...f, coverImage: "", coverImagePublicId: "" }));
  };

  const onScreenshots = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    const added: PROJECT_SCREENSHOT[] = [];
    for (let i = 0; i < list.length; i += 1) {
      setShotProgress(0);
      try {
        const img = await uploadImage(list[i], {
          onProgress: (p) => setShotProgress(Math.round(((i + p / 100) / list.length) * 100)),
        });
        sessionUploads.current.add(img.publicId);
        added.push({ url: img.url, publicId: img.publicId, caption: "" });
      } catch (error) {
        toast.error(`${list[i].name}: ${apiErrorMessage(error, "upload failed")}`);
      }
    }
    setShotProgress(null);
    if (added.length) setForm((f) => ({ ...f, screenshots: [...f.screenshots, ...added].slice(0, 24) }));
  };

  const removeShot = (index: number) => {
    const shot = form.screenshots[index];
    if (shot?.publicId && sessionUploads.current.has(shot.publicId)) discardUpload(shot.publicId);
    set("screenshots", form.screenshots.filter((_, i) => i !== index));
  };

  const moveShot = (index: number, delta: number) => {
    const next = [...form.screenshots];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    set("screenshots", next);
  };

  // ---------- Technologies ----------
  const addTech = (raw: string) => {
    const items = raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (!items.length) return;
    const seen = new Set(form.technologies.map((t) => t.toLowerCase()));
    const merged = [...form.technologies];
    items.forEach((t) => !seen.has(t.toLowerCase()) && (seen.add(t.toLowerCase()), merged.push(t)));
    set("technologies", merged.slice(0, 30));
    setTechInput("");
  };

  // ---------- Submit ----------
  const validate = (status: PROJECT_INPUT["status"]): Errors => {
    const e: Errors = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.category.trim()) e.category = "Category is required";
    if (!form.shortDescription.trim()) e.shortDescription = "Short description is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (status === "published" && !form.coverImage) e.coverImage = "A cover image is required to publish";
    return e;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const clientErrors = validate(form.status);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    const payload: Partial<PROJECT_INPUT> = { ...form, slug: form.slug || slugify(form.title) };
    try {
      const saved = editing
        ? await projectApi.updateProject(initial!.id, payload)
        : await projectApi.createProject(payload);
      sessionUploads.current.clear(); // now owned by the saved project
      toast.success(editing ? "Project updated" : "Project created");
      if (editing) {
        setForm({ ...EMPTY, ...saved });
      } else {
        router.push("/dashboard/projects");
      }
    } catch (error) {
      const fieldErrors = apiFieldErrors(error) as Errors;
      setErrors(fieldErrors);
      toast.error(apiErrorMessage(error, "Could not save the project"));
    } finally {
      setSaving(false);
    }
  };

  const shortLen = form.shortDescription.length;
  const publicUrl = useMemo(() => `/projects/${form.slug || slugify(form.title) || "your-project"}`, [form.slug, form.title]);

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link href="/dashboard/projects" className="inline-flex items-center gap-2 text-sm text-muted-text hover:text-text">
            <FaArrowLeft size={11} /> All projects
          </Link>
          <h1 className="text-3xl font-light tracking-[-0.02em] text-text md:text-4xl">
            {editing ? "Edit" : "Add"} <span className="italic text-accent-gradient">project</span>
          </h1>
        </div>
        {editing && form.status === "published" && form.isVisible && (
          <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            View page <FiArrowUpRight size={15} />
          </a>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-8">
          {/* ---------- Basics ---------- */}
          <Panel title="Basics">
            <Field label="Title" required error={errors.title}>
              <input
                className="input"
                value={form.title}
                maxLength={120}
                onChange={(e) => onTitle(e.target.value)}
                placeholder="Pixlo — Company Website"
                aria-invalid={!!errors.title}
              />
            </Field>
            <Field label="URL slug" hint={`Page address: ${publicUrl}`} error={errors.slug}>
              <input
                className="input font-mono text-sm"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
                placeholder="pixlo-company-website"
                aria-invalid={!!errors.slug}
              />
            </Field>
            <Field label="Category" required hint="Pick one or type a new category" error={errors.category}>
              <input
                className="input"
                list="project-categories"
                value={form.category}
                maxLength={60}
                onChange={(e) => set("category", e.target.value)}
                placeholder="Web Development"
                aria-invalid={!!errors.category}
              />
              <datalist id="project-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field
              label="Short description"
              required
              hint={`${shortLen} characters · shown on cards and at the top of the page (~160 reads best)`}
              error={errors.shortDescription}
            >
              <textarea
                className="input min-h-24 resize-y"
                value={form.shortDescription}
                maxLength={1000}
                onChange={(e) => set("shortDescription", e.target.value)}
                aria-invalid={!!errors.shortDescription}
              />
            </Field>
            <Field
              label="Case study"
              required
              hint='Put a heading on its own line above each paragraph. Lines starting with "- " become highlight checkmarks.'
              error={errors.description}
            >
              <textarea
                className="input min-h-72 resize-y font-mono text-sm leading-relaxed"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder={DESCRIPTION_HINT}
                aria-invalid={!!errors.description}
              />
            </Field>
          </Panel>

          {/* ---------- Media ---------- */}
          <Panel title="Media">
            <Field label="Cover image" hint="16:10 works best. Required to publish." error={errors.coverImage}>
              {form.coverImage ? (
                <div className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.coverImage} alt="Cover preview" className="h-full w-full object-cover object-top" />
                  <div className="absolute right-3 top-3 flex gap-2">
                    <label className="btn-ghost h-9 cursor-pointer px-3 text-sm">
                      Replace
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => onCover(e.target.files?.[0])} />
                    </label>
                    <button type="button" onClick={removeCover} className="btn-ghost h-9 px-3 text-sm" aria-label="Remove cover">
                      <FaTrash size={11} />
                    </button>
                  </div>
                </div>
              ) : (
                <DropZone
                  label="Upload cover image"
                  progress={coverProgress}
                  invalid={!!errors.coverImage}
                  onFiles={(files) => onCover(files?.[0])}
                />
              )}
              {form.coverImage && coverProgress !== null && <Progress value={coverProgress} />}
            </Field>

            <Field label="Screenshots" hint="Shown as a gallery with a lightbox. Up to 24.">
              {form.screenshots.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {form.screenshots.map((s, i) => (
                    <div key={s.url} className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-soft">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.url} alt={`Screenshot ${i + 1}`} className="h-full w-full object-cover object-top" />
                      <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                        <div className="flex gap-1">
                          <IconButton label="Move left" disabled={i === 0} onClick={() => moveShot(i, -1)}>
                            <FaArrowLeft size={10} />
                          </IconButton>
                          <IconButton label="Move right" disabled={i === form.screenshots.length - 1} onClick={() => moveShot(i, 1)}>
                            <FaArrowRight size={10} />
                          </IconButton>
                        </div>
                        <IconButton label="Remove screenshot" onClick={() => removeShot(i)}>
                          <FaTrash size={10} />
                        </IconButton>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <DropZone
                label="Add screenshots"
                multiple
                compact={form.screenshots.length > 0}
                progress={shotProgress}
                onFiles={onScreenshots}
              />
            </Field>
          </Panel>

          {/* ---------- Links & details ---------- */}
          <Panel title="Links & details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Live URL" error={errors.liveUrl}>
                <input
                  className="input"
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => set("liveUrl", e.target.value)}
                  placeholder="https://example.com"
                  aria-invalid={!!errors.liveUrl}
                />
              </Field>
              <Field label="GitHub URL" hint="Leave empty for private repos" error={errors.githubUrl}>
                <input
                  className="input"
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => set("githubUrl", e.target.value)}
                  placeholder="https://github.com/…"
                  aria-invalid={!!errors.githubUrl}
                />
              </Field>
              <Field label="Client">
                <input
                  className="input"
                  value={form.clientName}
                  maxLength={120}
                  onChange={(e) => set("clientName", e.target.value)}
                  placeholder="Client or company name"
                />
              </Field>
              <Field label="Result" hint="Shown with a lime dot on cards">
                <input
                  className="input"
                  value={form.resultSummary}
                  maxLength={200}
                  onChange={(e) => set("resultSummary", e.target.value)}
                  placeholder="Live in Production"
                />
              </Field>
            </div>
            <Field label="Technologies" hint="Press Enter or comma to add. Pasting a comma-separated list works too.">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-soft p-2 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
                {form.technologies.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated py-1 pl-2.5 pr-1.5 text-xs text-text">
                    {t}
                    <button
                      type="button"
                      aria-label={`Remove ${t}`}
                      onClick={() => set("technologies", form.technologies.filter((x) => x !== t))}
                      className="flex h-4 w-4 items-center justify-center rounded-full text-faint hover:bg-soft hover:text-text"
                    >
                      <FaTimes size={8} />
                    </button>
                  </span>
                ))}
                <input
                  value={techInput}
                  onChange={(e) => (e.target.value.includes(",") ? addTech(e.target.value) : setTechInput(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTech(techInput);
                    } else if (e.key === "Backspace" && !techInput && form.technologies.length) {
                      set("technologies", form.technologies.slice(0, -1));
                    }
                  }}
                  onBlur={() => addTech(techInput)}
                  placeholder={form.technologies.length ? "" : "Next.js, Node.js, MongoDB…"}
                  className="h-8 min-w-32 flex-1 bg-transparent px-2 text-[15px] text-text placeholder:text-faint focus:outline-none"
                />
              </div>
            </Field>
          </Panel>
        </div>

        {/* ---------- Publishing sidebar ---------- */}
        <aside className="space-y-6">
          <Panel title="Publishing" className="lg:sticky lg:top-6">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-soft p-1">
              {(["draft", "published"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => set("status", s)}
                  className={cn(
                    "h-9 rounded-md text-sm capitalize transition-colors",
                    form.status === s ? "bg-primary text-primary-foreground" : "text-muted-text hover:text-text"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            <Toggle
              label="Featured"
              hint="Shown first on the home page"
              checked={form.featured}
              onChange={(v) => set("featured", v)}
              icon={<FaStar size={11} />}
            />
            <Toggle
              label="Visible"
              hint="Hidden projects stay in the dashboard only"
              checked={form.isVisible}
              onChange={(v) => set("isVisible", v)}
            />
            <Field label="Order" hint="Lower numbers appear first">
              <input
                className="input"
                type="number"
                value={Number.isFinite(form.order) ? form.order : 0}
                onChange={(e) => set("order", Number(e.target.value))}
              />
            </Field>
            <button type="submit" disabled={saving || coverProgress !== null || shotProgress !== null} className="btn-primary w-full">
              {saving ? "Saving…" : editing ? "Save changes" : form.status === "published" ? "Publish project" : "Save draft"}
            </button>
            <Link href="/dashboard/projects" className="btn-ghost w-full">
              Cancel
            </Link>
          </Panel>
        </aside>
      </div>
    </form>
  );
}

// ---------- Small building blocks ----------

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("space-y-5 rounded-xl border border-border bg-elevated p-5 md:p-6", className)}>
      <h2 className="text-sm font-medium text-text">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm text-muted-text">
        {label}
        {required && <span className="text-accent-text"> *</span>}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-faint">{hint}</p> : null}
    </div>
  );
}

function Progress({ value }: { value: number }) {
  return (
    <div className="h-1 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${value}%` }} />
    </div>
  );
}

function DropZone({
  label,
  multiple,
  compact,
  progress,
  invalid,
  onFiles,
}: {
  label: string;
  multiple?: boolean;
  compact?: boolean;
  progress: number | null;
  invalid?: boolean;
  onFiles: (files: FileList | null) => void;
}) {
  const [over, setOver] = useState(false);
  const busy = progress !== null;
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!busy) onFiles(e.dataTransfer.files);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center transition-colors",
        compact ? "py-4" : "aspect-[16/10] max-h-64 w-full",
        over ? "border-primary bg-primary/5" : invalid ? "border-destructive/60" : "border-border-strong hover:border-primary/50",
        busy && "pointer-events-none"
      )}
    >
      {busy ? (
        <div className="w-40 space-y-2">
          <p className="text-sm text-muted-text">Uploading… {progress}%</p>
          <Progress value={progress} />
        </div>
      ) : (
        <>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-soft text-accent-text">
            {compact ? <FaPlus size={12} /> : <FaImage size={14} />}
          </span>
          <span className="text-sm text-text">{label}</span>
          {!compact && <span className="text-xs text-faint">Drag & drop or click · PNG, JPG, WebP up to 10 MB</span>}
        </>
      )}
      <input type="file" accept="image/*" multiple={multiple} className="sr-only" onChange={(e) => onFiles(e.target.files)} />
    </label>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
  icon,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span>
        <span className="flex items-center gap-2 text-sm text-text">
          {icon && <span className={checked ? "text-accent-text" : "text-faint"}>{icon}</span>}
          {label}
        </span>
        {hint && <span className="block text-xs text-faint">{hint}</span>}
      </span>
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full border transition-colors", checked ? "border-primary bg-primary" : "border-border bg-soft")}>
        <span
          className={cn(
            "absolute top-0.5 h-[18px] w-[18px] rounded-full transition-transform duration-200",
            checked ? "translate-x-[22px] bg-primary-foreground" : "translate-x-0.5 bg-white/60"
          )}
        />
      </span>
    </button>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded-md border border-white/20 bg-black/60 text-white hover:border-primary disabled:opacity-30"
    >
      {children}
    </button>
  );
}
