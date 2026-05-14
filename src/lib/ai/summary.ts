import type { ResumeDraft } from "@/types/resume";

function uniqueNonEmpty(items: Array<string | null | undefined>) {
  return Array.from(new Set(items.map((s) => (s ?? "").trim()).filter(Boolean)));
}

export function generateProfessionalSummaryAI(draft: ResumeDraft) {
  const fullName = uniqueNonEmpty([
    draft.first_name,
    draft.last_name,
  ]).join(" ");

  const roles = uniqueNonEmpty(draft.experiences?.map((e) => e.role) ?? []);
  const companies = uniqueNonEmpty(draft.experiences?.map((e) => e.company) ?? []);
  const topSkills = uniqueNonEmpty(draft.skills?.slice(0, 10).map((s) => s.skill) ?? []);
  const headline = (draft.headline ?? "").trim();

  const skillPhrase =
    topSkills.length > 0
      ? `mendukung perjalanan karier melalui ${topSkills.slice(0, 6).join(", ")}.`
      : "mendukung target karier melalui kombinasi keterampilan yang relevan.";

  const rolePhrase =
    roles.length > 0
      ? `Fokus pada peran ${roles.slice(0, 2).join(" & ")}.`
      : "Berpengalaman dalam berbagai peran yang relevan.";

  const companyPhrase =
    companies.length > 0
      ? `Kuat dalam konteks profesional di ${companies.slice(0, 2).join(" & ")}.`
      : "Berpengalaman lintas lingkungan profesional.";

  const locationPhrase = draft.location?.trim() ? `Berdomisili di ${draft.location.trim()}.` : "";

  const opener = [
    fullName ? `Profil: ${fullName}.` : "Profil profesional.",
    headline ? `Headline: ${headline}.` : "",
    locationPhrase,
  ]
    .filter(Boolean)
    .join(" ");

  const summary = [
    opener,
    rolePhrase,
    companyPhrase,
    `Keunggulan utama: analitis, eksekusi terukur, dan komunikasi yang jelas. ${skillPhrase}`,
    "Terbuka untuk peluang yang menuntut impact, kolaborasi, dan pertumbuhan berkelanjutan.",
  ]
    .filter(Boolean)
    .join(" ");

  return summary;
}

