import { supabaseBrowser } from "./browser";
import type { ResumeDraft, TemplateId, ProfessionalThemeMode } from "@/types/resume";
import type { Tables } from "@/types/supabase";

export type ResumeListItem = Pick<Tables<"resumes">, "id" | "title" | "template_id" | "created_at" | "updated_at">;

export async function fetchResumes(userId: string): Promise<ResumeListItem[]> {
  const { data, error } = await supabaseBrowser
    .from("resumes")
    .select("id, title, template_id, created_at, updated_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function fetchResumeWithDetails(resumeId: string): Promise<ResumeDraft & { id: string }> {
  const { data: resume, error: resumeError } = await supabaseBrowser
    .from("resumes")
    .select("*")
    .eq("id", resumeId)
    .single();

  if (resumeError) throw resumeError;

  const [experiences, educations, skills] = await Promise.all([
    supabaseBrowser.from("experiences").select("*").eq("resume_id", resumeId).order("start_date", { ascending: false }),
    supabaseBrowser.from("educations").select("*").eq("resume_id", resumeId).order("end_date", { ascending: false }),
    supabaseBrowser.from("skills").select("*").eq("resume_id", resumeId).order("sort_order"),
  ]);

  return {
    id: resume.id,
    title: resume.title,
    template_id: resume.template_id as TemplateId,
    theme_mode: resume.theme_mode as ProfessionalThemeMode,
    first_name: resume.first_name,
    last_name: resume.last_name,
    headline: resume.headline,
    location: resume.location,
    website: resume.website,
    phone: resume.phone,
    email: resume.email,
    professional_summary: resume.professional_summary,
    experiences: (experiences.data ?? []).map((e) => ({
      id: e.id,
      company: e.company,
      role: e.role,
      location: e.location,
      start_date: e.start_date,
      end_date: e.end_date,
      is_current: e.is_current,
      summary: e.summary,
    })),
    educations: (educations.data ?? []).map((e) => ({
      id: e.id,
      school: e.school,
      degree: e.degree,
      field_of_study: e.field_of_study,
      location: e.location,
      start_date: e.start_date,
      end_date: e.end_date,
      grade: e.grade,
    })),
    skills: (skills.data ?? []).map((s) => ({
      id: s.id,
      skill: s.skill,
      level: s.level,
      category: s.category,
    })),
  };
}

function nullify(value: string | null | undefined): string | null {
  return value && value.trim() !== "" ? value : null;
}

function nullifyDate(value: string | null | undefined): string | null {
  if (!value || value.trim() === "") return null;
  return value;
}

export async function saveResume(
  userId: string,
  draft: ResumeDraft,
  resumeId?: string,
): Promise<string> {
  let title = (draft.title ?? "Resume").trim() || "Resume";
  if (!resumeId) {
    const suffix = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    title = `${title} - ${suffix}`;
  }
  const resumePayload = {
    ...(resumeId ? { id: resumeId } : {}),
    user_id: userId,
    title,
    template_id: draft.template_id ?? "modern_1",
    theme_mode: draft.theme_mode ?? "dark",
    first_name: draft.first_name ?? null,
    last_name: draft.last_name ?? null,
    headline: draft.headline ?? null,
    location: draft.location ?? null,
    website: draft.website ?? null,
    phone: draft.phone ?? null,
    email: draft.email ?? null,
    professional_summary: draft.professional_summary ?? null,
  };

  const { data: resume, error: resumeError } = await supabaseBrowser
    .from("resumes")
    .upsert(resumePayload, { onConflict: "id" })
    .select("id")
    .single();

  if (resumeError) {
    throw new Error(`Resume save failed: ${resumeError.message} (${resumeError.code})`);
  }

  const newResumeId = resume.id;

  const [expRes, eduRes, skillRes] = await Promise.all([
    supabaseBrowser.from("experiences").delete().eq("resume_id", newResumeId),
    supabaseBrowser.from("educations").delete().eq("resume_id", newResumeId),
    supabaseBrowser.from("skills").delete().eq("resume_id", newResumeId),
  ]);

  if (expRes.error) throw new Error(`Delete experiences: ${expRes.error.message}`);
  if (eduRes.error) throw new Error(`Delete educations: ${eduRes.error.message}`);
  if (skillRes.error) throw new Error(`Delete skills: ${skillRes.error.message}`);

  if (draft.experiences && draft.experiences.length > 0) {
    const { error } = await supabaseBrowser.from("experiences").insert(
      draft.experiences.map((e) => ({
        resume_id: newResumeId,
        company: e.company,
        role: e.role,
        location: nullify(e.location),
        start_date: nullifyDate(e.start_date),
        end_date: nullifyDate(e.end_date),
        is_current: e.is_current ?? false,
        summary: nullify(e.summary),
      })      ),
    );
    if (error) throw new Error(`Insert experiences: ${error.message}`);
  }

  if (draft.educations && draft.educations.length > 0) {
    const { error } = await supabaseBrowser.from("educations").insert(
      draft.educations.map((e) => ({
        resume_id: newResumeId,
        school: e.school,
        degree: nullify(e.degree),
        field_of_study: nullify(e.field_of_study),
        location: nullify(e.location),
        start_date: nullifyDate(e.start_date),
        end_date: nullifyDate(e.end_date),
        grade: nullify(e.grade),
      })),
    );
    if (error) throw new Error(`Insert educations: ${error.message}`);
  }

  if (draft.skills && draft.skills.length > 0) {
    const { error } = await supabaseBrowser.from("skills").insert(
      draft.skills.map((s, idx) => ({
        resume_id: newResumeId,
        skill: s.skill,
        level: nullify(s.level),
        category: nullify(s.category),
        sort_order: idx,
      })),
    );
    if (error) throw new Error(`Insert skills: ${error.message}`);
  }

  return newResumeId;
}

export async function deleteResume(resumeId: string): Promise<void> {
  const { error } = await supabaseBrowser.from("resumes").delete().eq("id", resumeId);
  if (error) throw new Error(`Delete resume: ${error.message}`);
}
