"use client";

import { forwardRef } from "react";
import type { ResumeDraft } from "@/types/resume";

const templateStyles: Record<string, { accent: string; variant: "aurora" | "graph" | "minimal" }> = {
  modern_1: { accent: "violet", variant: "aurora" },
  modern_2: { accent: "cyan", variant: "graph" },
  modern_3: { accent: "zinc", variant: "minimal" },
};

const accentColors: Record<string, { border: string; bg: string; text: string; badge: string; badgeBorder: string; band: string }> = {
  violet: {
    border: "border-black dark:border-white",
    bg: "bg-[#ede9fe] dark:bg-[#2e1065]",
    text: "text-[#6d28d9] dark:text-[#c4b5fd]",
    badge: "bg-[#6d28d9] text-white",
    badgeBorder: "border-black dark:border-white",
    band: "bg-[#6d28d9]",
  },
  cyan: {
    border: "border-black dark:border-white",
    bg: "bg-[#cffafe] dark:bg-[#164e63]",
    text: "text-[#0891b2] dark:text-[#67e8f9]",
    badge: "bg-[#0891b2] text-white",
    badgeBorder: "border-black dark:border-white",
    band: "bg-[#164e63]",
  },
  zinc: {
    border: "border-black dark:border-white",
    bg: "bg-[#e4e4e7] dark:bg-[#27272a]",
    text: "text-[#52525b] dark:text-[#a1a1aa]",
    badge: "bg-[#27272a] text-white dark:bg-[#e4e4e7] dark:text-black",
    badgeBorder: "border-black dark:border-white",
    band: "bg-[#27272a]",
  },
};

const ResumePreview = forwardRef<HTMLDivElement, { draft: ResumeDraft }>(function ResumePreview(
  { draft },
  ref,
) {
  const t = templateStyles[draft.template_id ?? "modern_1"] ?? templateStyles.modern_1;
  const c = accentColors[t.accent];

  const fullName = (draft.first_name ?? "") + (draft.last_name ? " " + draft.last_name : "");
  const hasContact = draft.location || draft.email || draft.phone || draft.website;

  return (
    <div
      ref={ref}
      className={`border-2 border-black dark:border-white bg-white dark:bg-[#1a1a1a] p-0 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#fff]`}
    >
      {t.variant === "graph" ? (
        <div className={`${c.band} px-5 py-6 border-b-2 border-black dark:border-white`}>
          <div className={`text-xs font-extrabold uppercase tracking-widest ${t.accent === "cyan" ? "text-[#67e8f9]" : "text-white"}`}>{draft.template_id}</div>
          {fullName && <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">{fullName}</h2>}
          {draft.headline && <p className="mt-1 font-bold text-white/80">{draft.headline}</p>}
          {hasContact && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-white/70">
              {draft.location && <span>{draft.location}</span>}
              {draft.email && <span>{draft.email}</span>}
              {draft.phone && <span>{draft.phone}</span>}
              {draft.website && <span>{draft.website}</span>}
            </div>
          )}
        </div>
      ) : t.variant === "minimal" ? (
        <div className="border-b-2 border-black dark:border-white p-5">
          <div className={`text-xs font-extrabold uppercase tracking-widest ${c.text}`}>{draft.template_id}</div>
          {fullName && (
            <h2 className={`mt-1 text-2xl font-extrabold tracking-tight text-black dark:text-white`}>
              {fullName}
            </h2>
          )}
          {draft.headline && (
            <p className="mt-1 font-bold text-black/60 dark:text-white/60">{draft.headline}</p>
          )}
          {hasContact && (
            <div className="mt-3 flex flex-col text-xs font-bold text-black/50 dark:text-white/50">
              {draft.location ? <span>{draft.location}</span> : null}
              {draft.email ? <span>{draft.email}</span> : null}
              {draft.phone ? <span>{draft.phone}</span> : null}
            </div>
          )}
        </div>
      ) : (
        <div className={`${c.band} px-5 py-6 border-b-2 border-black dark:border-white`}>
          <div className="text-xs font-extrabold uppercase tracking-widest text-white/80">{draft.template_id}</div>
          {fullName && (
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
              {fullName}
            </h2>
          )}
          {draft.headline && (
            <p className="mt-1 font-bold text-white/80">{draft.headline}</p>
          )}
          {hasContact && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-white/70">
              {draft.location && <span>{draft.location}</span>}
              {draft.email && <span>{draft.email}</span>}
              {draft.phone && <span>{draft.phone}</span>}
            </div>
          )}
        </div>
      )}

      {draft.professional_summary && (
        <div
          className={`mx-5 mt-5 border-2 border-black dark:border-white p-4 ${
            t.variant === "minimal" ? "bg-[#f5f0eb] dark:bg-[#2a2a2a]" : `${c.bg}`
          }`}
        >
          <div className="text-xs font-extrabold uppercase tracking-widest mb-2 text-black dark:text-white">
            Professional Summary
          </div>
          <p className="text-sm font-bold leading-relaxed text-black/80 dark:text-white/80">{draft.professional_summary}</p>
        </div>
      )}

      <div className="mx-5 mt-5 pb-5">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className={`text-xs font-extrabold uppercase tracking-wider border-b-2 border-black dark:border-white pb-1 ${
              t.variant === "minimal" ? "text-black/50 dark:text-white/50" : c.text
            }`}>
              Experience
            </h3>
            {(draft.experiences ?? []).slice(0, 3).map((exp, idx) => (
              <div key={idx} className={t.variant !== "minimal" ? `border-l-4 border-black dark:border-white pl-3` : ""}>
                <div className="font-extrabold text-black dark:text-white">{exp.role || ""}</div>
                <div className="text-sm font-bold text-black/60 dark:text-white/60">{exp.company || ""}</div>
                {exp.summary && (
                  <div className="mt-1 text-sm font-bold text-black/70 dark:text-white/70">{exp.summary}</div>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <div>
              <h3 className={`text-xs font-extrabold uppercase tracking-wider border-b-2 border-black dark:border-white pb-1 ${
                t.variant === "minimal" ? "text-black/50 dark:text-white/50" : c.text
              }`}>
                Education
              </h3>
              <div className="mt-3 space-y-3">
                {(draft.educations ?? []).slice(0, 2).map((edu, idx) => (
                  <div key={idx}>
                    <div className="font-extrabold text-black dark:text-white">{edu.school || ""}</div>
                    <div className="text-sm font-bold text-black/60 dark:text-white/60">
                      {[edu.degree, edu.field_of_study].filter(Boolean).join(" - ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className={`text-xs font-extrabold uppercase tracking-wider border-b-2 border-black dark:border-white pb-1 ${
                t.variant === "minimal" ? "text-black/50 dark:text-white/50" : c.text
              }`}>
                Skills
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(draft.skills ?? []).filter((x) => x.skill.trim()).slice(0, 12).map((s, idx) => (
                  <span
                    key={idx}
                    className={`text-xs font-extrabold uppercase tracking-tight border-2 ${c.badgeBorder} ${c.badge} px-2 py-1 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#fff]`}
                  >
                    {s.skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ResumePreview;
