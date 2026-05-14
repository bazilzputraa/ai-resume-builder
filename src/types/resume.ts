export type TemplateId = "modern_1" | "modern_2" | "modern_3";

export type ProfessionalThemeMode = "dark" | "light";

export type Experience = {
  id?: string;
  company: string;
  role: string;
  location?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current?: boolean;
  summary?: string | null;
};

export type Education = {
  id?: string;
  school: string;
  degree?: string | null;
  field_of_study?: string | null;
  location?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  grade?: string | null;
};

export type Skill = {
  id?: string;
  skill: string;
  level?: string | null;
  category?: string | null;
};

export type ResumeProfile = {
  first_name?: string | null;
  last_name?: string | null;
  headline?: string | null;
  location?: string | null;
  website?: string | null;
  phone?: string | null;
  email?: string | null;
  professional_summary?: string | null;
};

export type ResumeDraft = ResumeProfile & {
  title?: string;
  template_id?: TemplateId;
  theme_mode?: ProfessionalThemeMode;
  experiences?: Experience[];
  educations?: Education[];
  skills?: Skill[];
};

