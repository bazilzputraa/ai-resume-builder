"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { supabaseBrowser } from "@/lib/supabase/browser";
import { fetchResumes, fetchResumeWithDetails, saveResume, deleteResume } from "@/lib/supabase/queries";
import type { ResumeListItem } from "@/lib/supabase/queries";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TemplateId, ResumeDraft } from "@/types/resume";
import { generateProfessionalSummaryAI } from "@/lib/ai/summary";
import { createDummyResume } from "@/lib/dummy-data";
import { exportResumeToPDF } from "@/lib/pdf-export";
import ResumePreview from "@/components/resume-preview";

const templates: Array<{ id: TemplateId; name: string }> = [
  { id: "modern_1", name: "Modern Aurora" },
  { id: "modern_2", name: "Modern Graph" },
  { id: "modern_3", name: "Modern Minimal" },
];

const defaultDraft: ResumeDraft = {
  title: "Resume",
  template_id: "modern_1",
  theme_mode: "dark",
  first_name: "",
  last_name: "",
  headline: "",
  location: "",
  website: "",
  phone: "",
  email: "",
  professional_summary: "",
  experiences: [{ company: "", role: "", location: "", start_date: "", end_date: "", is_current: false, summary: "" }],
  educations: [{ school: "", degree: "", field_of_study: "", location: "", start_date: "", end_date: "", grade: "" }],
  skills: [{ skill: "", level: "", category: "" }],
};

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export default function DashboardPage() {
  const { theme, toggleTheme } = useTheme();
  const previewRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [resumeId, setResumeId] = useState<string | null>(null);
  const [resumeList, setResumeList] = useState<ResumeListItem[]>([]);
  const [draft, setDraft] = useState<ResumeDraft>(defaultDraft);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    supabaseBrowser.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUserId(user.id);
        loadResumes(user.id);
      }
      setLoading(false);
    });
  }, []);

  async function loadResumes(uid: string) {
    try {
      const list = await fetchResumes(uid);
      setResumeList(list);
    } catch {
      // silently fail, user might not have any resumes yet
    }
  }

  async function handleLoadResume(id: string) {
    try {
      const data = await fetchResumeWithDetails(id);
      setResumeId(data.id);
      setDraft({
        title: data.title,
        template_id: data.template_id,
        theme_mode: data.theme_mode,
        first_name: data.first_name,
        last_name: data.last_name,
        headline: data.headline,
        location: data.location,
        website: data.website,
        phone: data.phone,
        email: data.email,
        professional_summary: data.professional_summary,
        experiences: data.experiences,
        educations: data.educations,
        skills: data.skills,
      });
      showToast("Resume loaded", "success");
    } catch {
      showToast("Failed to load resume", "error");
    }
  }

  async function handleSave() {
    if (!userId) return;
    setSaving(true);
    try {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) {
        showToast("Session expired, please login again", "error");
        return;
      }
      const newId = await saveResume(session.user.id, draft, resumeId ?? undefined);
      setResumeId(newId);
      setUserId(session.user.id);
      showToast("Saved successfully", "success");
      await loadResumes(session.user.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : typeof err === "object" && err ? JSON.stringify(err) : String(err);
      console.error("Save error:", msg);
      showToast(msg.length > 60 ? "Failed to save" : msg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!userId) return;
    try {
      await deleteResume(id);
      if (resumeId === id) {
        setResumeId(null);
        setDraft(defaultDraft);
      }
      showToast("Deleted", "success");
      await loadResumes(userId);
    } catch (err) {
      console.error("Delete error:", err);
      showToast("Failed to delete", "error");
    }
  }

  async function handleExportPDF() {
    setExporting(true);
    try {
      await exportResumeToPDF(draft, `${draft.first_name ?? "resume"}-resume.pdf`);
      showToast("PDF exported", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("PDF export error:", msg);
      showToast("PDF export failed", "error");
    } finally {
      setExporting(false);
    }
  }

  function handleNewFromDummy() {
    setResumeId(null);
    setDraft(createDummyResume());
  }

  function handleNew() {
    setResumeId(null);
    setDraft(defaultDraft);
  }

  async function handleGenerateSummary() {
    const summary = generateProfessionalSummaryAI(draft);
    setDraft((prev) => ({ ...prev, professional_summary: summary }));
  }

  function removeExperience(idx: number) {
    setDraft((p) => ({
      ...p,
      experiences: (p.experiences ?? []).filter((_, i) => i !== idx),
    }));
  }

  function addExperience() {
    setDraft((p) => ({
      ...p,
      experiences: [
        ...(p.experiences ?? []),
        { company: "", role: "", location: "", start_date: "", end_date: "", is_current: false, summary: "" },
      ],
    }));
  }

  function removeEducation(idx: number) {
    setDraft((p) => ({
      ...p,
      educations: (p.educations ?? []).filter((_, i) => i !== idx),
    }));
  }

  function addEducation() {
    setDraft((p) => ({
      ...p,
      educations: [
        ...(p.educations ?? []),
        { school: "", degree: "", field_of_study: "", location: "", start_date: "", end_date: "", grade: "" },
      ],
    }));
  }

  function removeSkill(idx: number) {
    setDraft((p) => ({
      ...p,
      skills: (p.skills ?? []).filter((_, i) => i !== idx),
    }));
  }

  function addSkill() {
    setDraft((p) => ({
      ...p,
      skills: [...(p.skills ?? []), { skill: "", level: "", category: "" }],
    }));
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-lg font-extrabold uppercase tracking-wider text-black dark:text-white">
          Loading...
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#f5f0eb] dark:bg-[#1a1a1a]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Login Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-bold text-black/70 dark:text-white/70">Please login to access the dashboard.</p>
            <a href="/login">
              <Button className="mt-4 w-full">Go to Login</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen py-10 bg-[#f5f0eb] dark:bg-[#1a1a1a]">
      {/* Decorative shapes */}
      <div className="absolute top-10 left-10 w-16 h-16 border-2 border-black dark:border-white bg-[#facc15] -rotate-6 hidden lg:block" />
      <div className="absolute top-32 right-16 w-10 h-10 border-2 border-black dark:border-white bg-[#22c55e] rounded-full hidden lg:block" />
      <div className="absolute bottom-20 left-20 w-12 h-12 border-2 border-black dark:border-white bg-[#ec4899] rotate-12 hidden lg:block" />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className={`fixed top-4 right-4 z-50 border-2 border-black px-5 py-3 text-sm font-extrabold uppercase shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#fff] ${
              toast.type === "success"
                ? "bg-[#22c55e] text-black"
                : "bg-[#ef4444] text-white"
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="mx-auto w-full max-w-6xl px-4" {...fadeUp} transition={{ duration: 0.4 }}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-black dark:border-white bg-white dark:bg-[#2a2a2a] p-4 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#fff]">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight uppercase text-black dark:text-white">
              AI Resume Builder
            </h1>
            <p className="mt-1 text-sm font-bold text-black/60 dark:text-white/60">
              Buat CV profesional dengan template modern.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
            >
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </Button>
            <form
              action={async () => {
                await supabaseBrowser.auth.signOut();
                window.location.href = "/login";
              }}
            >
              <Button variant="destructive" type="submit" size="sm">
                Logout
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button variant="default" size="sm" onClick={handleNew}>
            + New Resume
          </Button>
          <Button variant="secondary" size="sm" onClick={handleNewFromDummy}>
            Load Dummy Data
          </Button>
          {resumeList.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {resumeList.map((r) => (
                <div key={r.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleLoadResume(r.id)}
                    className={`font-extrabold uppercase tracking-tight border-2 px-3 py-1 text-xs transition-all active:translate-x-[2px] active:translate-y-[2px] ${
                      resumeId === r.id
                        ? "border-black bg-[#8b5cf6] text-white shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#fff]"
                        : "border-black bg-white text-black shadow-[3px_3px_0px_0px_#000] dark:border-white dark:bg-[#2a2a2a] dark:text-white dark:shadow-[3px_3px_0px_0px_#fff] hover:bg-[#f5f0eb] dark:hover:bg-[#333]"
                    }`}
                  >
                    {r.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="border-2 border-black dark:border-white px-1.5 py-1 text-xs font-bold text-[#ef4444] bg-white dark:bg-[#2a2a2a] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#fff] hover:bg-[#ef4444] hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.div {...fadeUp} transition={{ duration: 0.4, delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle>Editor Resume</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="profile">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="exp">Experience</TabsTrigger>
                    <TabsTrigger value="edu">Education</TabsTrigger>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                  </TabsList>

                  <TabsContent value="profile" className="mt-4 space-y-4">
                    <motion.div {...fadeUp} key="profile-fields" className="space-y-4">
                      <div key="name-row" className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>First name</Label>
                          <Input
                            value={draft.first_name ?? ""}
                            onChange={(e) => setDraft((p) => ({ ...p, first_name: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Last name</Label>
                          <Input
                            value={draft.last_name ?? ""}
                            onChange={(e) => setDraft((p) => ({ ...p, last_name: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div key="headline-row" className="space-y-2">
                        <Label>Headline</Label>
                        <Input
                          value={draft.headline ?? ""}
                          onChange={(e) => setDraft((p) => ({ ...p, headline: e.target.value }))}
                        />
                      </div>
                      <div key="contact-row" className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Location</Label>
                          <Input
                            value={draft.location ?? ""}
                            onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input
                            type="email"
                            value={draft.email ?? ""}
                            onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div key="phone-row" className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input
                            value={draft.phone ?? ""}
                            onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Website</Label>
                          <Input
                            value={draft.website ?? ""}
                            onChange={(e) => setDraft((p) => ({ ...p, website: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div key="template-row" className="space-y-2">
                        <Label>Template</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {templates.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setDraft((p) => ({ ...p, template_id: t.id }))}
                              className={
                                "text-xs font-extrabold uppercase tracking-tight border-2 px-2 py-2 transition-all active:translate-x-[2px] active:translate-y-[2px] " +
                                ((draft.template_id ?? "modern_1") === t.id
                                  ? "border-black bg-[#facc15] text-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#fff]"
                                  : "border-black bg-white text-black shadow-[3px_3px_0px_0px_#000] dark:border-white dark:bg-[#2a2a2a] dark:text-white dark:shadow-[3px_3px_0px_0px_#fff]")
                              }
                            >
                              {t.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div key="summary-row" className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>AI Summary</Label>
                          <Button type="button" onClick={handleGenerateSummary} variant="secondary" size="sm">
                            Generate
                          </Button>
                        </div>
                        <Textarea
                          rows={5}
                          value={draft.professional_summary ?? ""}
                          onChange={(e) => setDraft((p) => ({ ...p, professional_summary: e.target.value }))}
                          placeholder="Ringkasan profesional akan muncul di sini..."
                        />
                      </div>
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="exp" className="mt-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {(draft.experiences ?? []).map((exp, idx) => (
                        <motion.div
                          key={idx}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="space-y-3 border-2 border-black dark:border-white bg-white dark:bg-[#2a2a2a] p-3 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#fff]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-black/50 dark:text-white/50 uppercase tracking-wider">#{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() => removeExperience(idx)}
                              className="text-xs font-bold text-[#ef4444] hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label>Company</Label>
                              <Input
                                value={exp.company}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setDraft((p) => {
                                    const exps = [...(p.experiences ?? [])];
                                    exps[idx] = { ...exps[idx], company: v };
                                    return { ...p, experiences: exps };
                                  });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Role</Label>
                              <Input
                                value={exp.role}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setDraft((p) => {
                                    const exps = [...(p.experiences ?? [])];
                                    exps[idx] = { ...exps[idx], role: v };
                                    return { ...p, experiences: exps };
                                  });
                                }}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Summary</Label>
                            <Textarea
                              rows={3}
                              value={exp.summary ?? ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDraft((p) => {
                                  const exps = [...(p.experiences ?? [])];
                                  exps[idx] = { ...exps[idx], summary: v };
                                  return { ...p, experiences: exps };
                                });
                              }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <Button type="button" variant="outline" size="sm" onClick={addExperience}>
                      + Add Experience
                    </Button>
                  </TabsContent>

                  <TabsContent value="edu" className="mt-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {(draft.educations ?? []).map((edu, idx) => (
                        <motion.div
                          key={idx}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="space-y-3 border-2 border-black dark:border-white bg-white dark:bg-[#2a2a2a] p-3 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#fff]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-black/50 dark:text-white/50 uppercase tracking-wider">#{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() => removeEducation(idx)}
                              className="text-xs font-bold text-[#ef4444] hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="space-y-2">
                            <Label>School</Label>
                            <Input
                              value={edu.school}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDraft((p) => {
                                  const eds = [...(p.educations ?? [])];
                                  eds[idx] = { ...eds[idx], school: v };
                                  return { ...p, educations: eds };
                                });
                              }}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label>Degree</Label>
                              <Input
                                value={edu.degree ?? ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setDraft((p) => {
                                    const eds = [...(p.educations ?? [])];
                                    eds[idx] = { ...eds[idx], degree: v };
                                    return { ...p, educations: eds };
                                  });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Field of study</Label>
                              <Input
                                value={edu.field_of_study ?? ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setDraft((p) => {
                                    const eds = [...(p.educations ?? [])];
                                    eds[idx] = { ...eds[idx], field_of_study: v };
                                    return { ...p, educations: eds };
                                  });
                                }}
                              />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <Button type="button" variant="outline" size="sm" onClick={addEducation}>
                      + Add Education
                    </Button>
                  </TabsContent>

                  <TabsContent value="skills" className="mt-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {(draft.skills ?? []).map((s, idx) => (
                        <motion.div
                          key={idx}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="flex items-end gap-3 border-2 border-black dark:border-white bg-white dark:bg-[#2a2a2a] p-3 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#fff]"
                        >
                          <div className="flex-1 space-y-2">
                            <Label>Skill</Label>
                            <Input
                              value={s.skill}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDraft((p) => {
                                  const ss = [...(p.skills ?? [])];
                                  ss[idx] = { ...ss[idx], skill: v };
                                  return { ...p, skills: ss };
                                });
                              }}
                              placeholder="e.g. React"
                            />
                          </div>
                          <div className="w-32 space-y-2">
                            <Label>Level</Label>
                            <Input
                              value={s.level ?? ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDraft((p) => {
                                  const ss = [...(p.skills ?? [])];
                                  ss[idx] = { ...ss[idx], level: v };
                                  return { ...p, skills: ss };
                                });
                              }}
                              placeholder="Advanced"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeSkill(idx)}
                            className="mb-1 text-xs font-bold text-[#ef4444] hover:underline"
                          >
                            ✕
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <Button type="button" variant="outline" size="sm" onClick={addSkill}>
                      + Add Skill
                    </Button>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="button"
                    className="flex-1"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : resumeId ? "Update Resume" : "Save to Supabase"}
                  </Button>
                  <Button
                    type="button"
                    className="flex-1"
                    variant="secondary"
                    onClick={handleExportPDF}
                    disabled={exporting}
                  >
                    {exporting ? "Exporting..." : "Export PDF"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fadeUp} transition={{ duration: 0.4, delay: 0.2 }}>
            <Card>
              <CardHeader>
                <CardTitle>Preview Real-time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResumePreview ref={previewRef} draft={draft} />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
