import jsPDF from "jspdf";
import type { ResumeDraft } from "@/types/resume";

type Rgb = [number, number, number];

type TemplateDef = {
  primary: Rgb;
  light: Rgb;
  dark: Rgb;
  muted: Rgb;
  text: Rgb;
  textMuted: Rgb;
  border: Rgb;
};

const TEMPLATES: Record<string, TemplateDef> = {
  modern_1: {
    primary: [139, 92, 246],
    light: [237, 233, 254],
    dark: [76, 29, 149],
    muted: [167, 139, 250],
    text: [30, 30, 30],
    textMuted: [80, 80, 80],
    border: [196, 181, 253],
  },
  modern_2: {
    primary: [6, 182, 212],
    light: [236, 254, 255],
    dark: [22, 78, 99],
    muted: [34, 211, 238],
    text: [30, 30, 30],
    textMuted: [80, 80, 80],
    border: [165, 243, 252],
  },
  modern_3: {
    primary: [113, 113, 122],
    light: [244, 244, 245],
    dark: [39, 39, 42],
    muted: [161, 161, 170],
    text: [30, 30, 30],
    textMuted: [100, 100, 100],
    border: [212, 212, 216],
  },
};

function cls(lines: (string | null | undefined)[]): string {
  return lines.filter(Boolean).join(" ");
}

function uppercase(text: string): string {
  return text.toUpperCase();
}

export async function exportResumeToPDF(draft: ResumeDraft, filename = "resume.pdf"): Promise<void> {
  const pdf = new jsPDF("p", "mm", "a4");
  const pageW = 210;
  const margin = 20;
  const maxW = pageW - margin * 2;
  let y = margin;

  const tid = draft.template_id ?? "modern_1";
  const t = TEMPLATES[tid] ?? TEMPLATES.modern_1;
  const isMinimal = tid === "modern_3";

  function wrap(text: string, maxWidth?: number): string[] {
    const mw = maxWidth ?? maxW;
    const lines: string[] = [];
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (pdf.getTextWidth(test) > mw) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function writeText(text: string, size: number, color: Rgb, font: "helvetica" | "times" = "helvetica", style: "normal" | "bold" | "italic" = "normal") {
    pdf.setFontSize(size);
    pdf.setFont(font, style);
    pdf.setTextColor(...color);
  }

  function textAt(text: string, x: number, yPos: number) {
    pdf.text(text, x, yPos);
  }

  function drawParagraph(text: string, size: number, color: Rgb, spacing = 4, maxWidth?: number) {
    const lines = wrap(text, maxWidth);
    writeText(text, size, color);
    for (const l of lines) {
      if (y > 282) { pdf.addPage(); y = margin; }
      pdf.text(l, margin, y);
      y += spacing;
    }
    y += 1;
  }

  function drawSectionTitle(title: string) {
    if (y > 275) { pdf.addPage(); y = margin; }

    if (isMinimal) {
      writeText(title, 8, t.textMuted, "helvetica", "bold");
      textAt(uppercase(title), margin, y);
      y += 3;
      pdf.setDrawColor(...t.border);
      pdf.setLineWidth(0.5);
      pdf.line(margin, y, pageW - margin, y);
      y += 4;
    } else if (tid === "modern_2") {
      writeText(title, 7, t.primary, "helvetica", "bold");
      textAt(uppercase(title), margin, y);
      y += 5;
      pdf.setDrawColor(...t.muted);
      pdf.setLineWidth(0.3);
      pdf.line(margin, y, pageW - margin, y);
      y += 4;
    } else {
      pdf.setDrawColor(...t.border);
      pdf.setLineWidth(0.3);
      pdf.line(margin, y, pageW - margin, y);
      y += 3;
      writeText(title, 9, t.dark, "helvetica", "bold");
      textAt(title, margin, y);
      y += 5;
    }
  }

  // ════════════════════════════════════════
  //  HEADER
  // ════════════════════════════════════════
  const fullName = cls([draft.first_name, draft.last_name]);
  const contactParts = [draft.location, draft.email, draft.phone].filter(Boolean);

  if (tid === "modern_1") {
    // Violet band
    const bandH = fullName ? 32 : 20;
    pdf.setFillColor(...t.primary);
    pdf.rect(0, 0, pageW, bandH, "F");
    y = 10;

    if (fullName) {
      writeText(fullName, 20, [255, 255, 255], "helvetica", "bold");
      textAt(fullName, margin, y);
      y += 7;
    }
    if (draft.headline) {
      writeText(draft.headline, 9, [255, 255, 255]);
      textAt(draft.headline, margin, y);
      y += 5;
    }
    if (contactParts.length > 0) {
      writeText(contactParts.join("  |  "), 8, t.muted);
      textAt(contactParts.join("  |  "), margin, y);
      y += 3;
    }
    y = bandH + 8;
  } else if (tid === "modern_2") {
    // Full-width cyan header
    const bandH = fullName ? 38 : 24;
    pdf.setFillColor(...t.dark);
    pdf.rect(0, 0, pageW, bandH, "F");
    y = 12;

    if (fullName) {
      writeText(fullName, 22, [255, 255, 255], "helvetica", "bold");
      textAt(fullName, margin, y);
      y += 8;
    }
    if (draft.headline) {
      writeText(draft.headline, 10, [255, 255, 255]);
      textAt(draft.headline, margin, y);
      y += 5;
    }
    if (contactParts.length > 0) {
      writeText(contactParts.join("  |  "), 8, t.muted);
      textAt(contactParts.join("  |  "), margin, y);
      y += 3;
    }
    y = bandH + 8;
  } else {
    // minimal
    if (fullName) {
      writeText(fullName, 24, t.text, "helvetica", "bold");
      textAt(fullName, margin, y);
      y += 8;
    }
    if (draft.headline) {
      writeText(draft.headline, 10, t.textMuted);
      textAt(draft.headline, margin, y);
      y += 5;
    }
    if (contactParts.length > 0) {
      writeText(contactParts.join("  ·  "), 8, [161, 161, 170]);
      textAt(contactParts.join("  ·  "), margin, y);
      y += 8;
    }
    // Thin separator
    pdf.setDrawColor(...t.border);
    pdf.setLineWidth(0.3);
    pdf.line(margin, y, pageW - margin, y);
    y += 6;
  }

  // ════════════════════════════════════════
  //  PROFESSIONAL SUMMARY
  // ════════════════════════════════════════
  if (draft.professional_summary) {
    if (tid === "modern_1") {
      // Box with violet background
      const summaryLines = wrap(draft.professional_summary);
      const boxPad = 4;
      const lineH = 4;
      const boxH = summaryLines.length * lineH + boxPad * 2;
      const boxY = y - 1;
      pdf.setFillColor(...t.light);
      pdf.setDrawColor(...t.border);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(margin, boxY, maxW, boxH, 2, 2, "DF");
      pdf.setTextColor(...t.dark);
      pdf.setFontSize(7.5);
      pdf.setFont("helvetica", "bold");
      pdf.text(uppercase("Professional Summary"), margin + boxPad, boxY + 4);
      pdf.setTextColor(...t.textMuted);
      pdf.setFont("helvetica", "normal");
      let sy = boxY + 9;
      for (const l of summaryLines) {
        pdf.text(l, margin + boxPad, sy);
        sy += lineH;
      }
      y = boxY + boxH + 6;
    } else if (tid === "modern_2") {
      drawSectionTitle("Professional Summary");
      drawParagraph(draft.professional_summary, 8.5, t.textMuted, 3.5);
    } else {
      drawSectionTitle("Professional Summary");
      drawParagraph(draft.professional_summary, 8.5, t.textMuted, 3.5);
    }
  }

  // ════════════════════════════════════════
  //  EXPERIENCE
  // ════════════════════════════════════════
  if (draft.experiences && draft.experiences.length > 0) {
    drawSectionTitle("Experience");

    for (const exp of draft.experiences) {
      if (!exp.company && !exp.role) continue;
      if (y > 270) { pdf.addPage(); y = margin; }

      if (tid === "modern_1") {
        // Left violet bar
        const expY = y;
        const expText = cls([exp.role, exp.company ? `— ${exp.company}` : ""]);
        pdf.setDrawColor(...t.primary);
        pdf.setLineWidth(1.2);
        pdf.line(margin, expY - 2, margin, expY + 3);
        writeText(expText, 9, t.text, "helvetica", "bold");
        textAt(expText, margin + 4, y);
        y += 4.5;

        if (exp.summary) {
          drawParagraph(exp.summary, 8, t.textMuted, 3, maxW - 4);
        }
        y += 2;
      } else if (tid === "modern_2") {
        writeText(exp.role || "", 9, t.text, "helvetica", "bold");
        textAt(exp.role || "", margin, y);
        if (exp.company) {
          const cw = pdf.getTextWidth(exp.role || "");
          writeText(exp.company, 9, t.primary, "helvetica", "normal");
          textAt(exp.company, margin + cw + 2, y);
        }
        y += 4.5;
        if (exp.summary) {
          drawParagraph(exp.summary, 8, t.textMuted, 3);
        }
        y += 2;
      } else {
        writeText(exp.role || "", 9, t.text, "helvetica", "bold");
        textAt(exp.role || "", margin, y);
        if (exp.company) {
          writeText(exp.company, 8, t.textMuted);
          textAt(exp.company, margin + pdf.getTextWidth(exp.role || "") + 2, y);
        }
        y += 4;
        if (exp.summary) {
          drawParagraph(exp.summary, 8, t.textMuted, 3);
        }
        y += 1;
      }
    }
  }

  // ════════════════════════════════════════
  //  EDUCATION
  // ════════════════════════════════════════
  if (draft.educations && draft.educations.length > 0) {
    drawSectionTitle("Education");

    for (const edu of draft.educations) {
      if (!edu.school) continue;
      if (y > 270) { pdf.addPage(); y = margin; }

      if (tid === "modern_1") {
        pdf.setDrawColor(...t.primary);
        pdf.setLineWidth(1.2);
        pdf.line(margin, y - 2, margin, y + 3);
        writeText(edu.school, 9, t.text, "helvetica", "bold");
        textAt(edu.school, margin + 4, y);
        y += 4.5;
        const deg = cls([edu.degree, edu.field_of_study]);
        if (deg) {
          writeText(deg, 8, t.textMuted);
          textAt(deg, margin + 4, y);
          y += 3.5;
        }
      } else if (tid === "modern_2") {
        writeText(edu.school, 9, t.text, "helvetica", "bold");
        textAt(edu.school, margin, y);
        y += 4.5;
        const deg = cls([edu.degree, edu.field_of_study]);
        if (deg) {
          writeText(deg, 8, t.primary);
          textAt(deg, margin, y);
          y += 3.5;
        }
      } else {
        writeText(edu.school, 9, t.text, "helvetica", "bold");
        textAt(edu.school, margin, y);
        y += 4;
        const deg = cls([edu.degree, edu.field_of_study]);
        if (deg) {
          writeText(deg, 8, t.textMuted);
          textAt(deg, margin, y);
          y += 3.5;
        }
      }
      y += 2;
    }
  }

  // ════════════════════════════════════════
  //  SKILLS
  // ════════════════════════════════════════
  const skillList = (draft.skills ?? []).filter((s) => s.skill.trim());
  if (skillList.length > 0) {
    drawSectionTitle("Skills");

    if (tid === "modern_1") {
      // Badge-style skills
      const badgePadX = 3;
      const badgePadY = 1.5;
      const badgeR = 1.5;
      const badgeGap = 2;
      const lineH = 4;
      let cx = margin;
      let cy = y;

      for (const s of skillList) {
        const tw = pdf.getTextWidth(s.skill);
        const bw = tw + badgePadX * 2 + 2;
        const bh = lineH + badgePadY * 2;

        if (cx + bw > pageW - margin) {
          cx = margin;
          cy += bh + badgeGap;
        }

        pdf.setFillColor(...t.light);
        pdf.setDrawColor(...t.border);
        pdf.roundedRect(cx, cy - bh + 1, bw, bh, badgeR, badgeR, "DF");
        writeText(s.skill, 7, t.dark);
        textAt(s.skill, cx + badgePadX + 1, cy);
        cx += bw + badgeGap;
      }
      y = cy + 4;
    } else if (tid === "modern_2") {
      // Inline comma-separated
      const skillsStr = skillList.map((s) => s.skill).join(", ");
      drawParagraph(skillsStr, 8, t.textMuted, 3);
    } else {
      // Comma-separated for minimal
      const skillsStr = skillList.map((s) => s.skill).join(", ");
      drawParagraph(skillsStr, 8, t.textMuted, 3);
    }
  }

  pdf.save(filename);
}
