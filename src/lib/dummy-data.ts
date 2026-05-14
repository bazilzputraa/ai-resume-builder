import type { ResumeDraft } from "@/types/resume";

export function createDummyResume(): ResumeDraft {
  return {
    title: "My Resume",
    template_id: "modern_1",
    theme_mode: "dark",
    first_name: "Alex",
    last_name: "Febrian",
    headline: "Full-Stack Developer & UI/UX Enthusiast",
    location: "Jakarta, Indonesia",
    website: "https://alexfebrian.dev",
    phone: "+62 812-3456-7890",
    email: "alex@example.com",
    professional_summary:
      "Profil: Alex Febrian. Headline: Full-Stack Developer & UI/UX Enthusiast. Berdomisili di Jakarta, Indonesia. Fokus pada peran Frontend Developer & UI/UX Designer. Kuat dalam konteks profesional di TechCorp & StartupXYZ. Keunggulan utama: analitis, eksekusi terukur, dan komunikasi yang jelas. mendukung perjalanan karier melalui React, TypeScript, Tailwind CSS, Node.js, PostgreSQL. Terbuka untuk peluang yang menuntut impact, kolaborasi, dan pertumbuhan berkelanjutan.",
    experiences: [
      {
        company: "TechCorp Indonesia",
        role: "Frontend Developer",
        location: "Jakarta",
        start_date: "2022-01",
        end_date: "",
        is_current: true,
        summary:
          "Membangun dashboard analytics real-time dengan React, TypeScript, dan Tailwind CSS. Mengoptimalkan bundle size hingga 40% dan meningkatkan skor Lighthouse dari 65 ke 92.",
      },
      {
        company: "StartupXYZ",
        role: "UI/UX Designer & Developer",
        location: "Remote",
        start_date: "2020-06",
        end_date: "2021-12",
        is_current: false,
        summary:
          "Merancang dan mengimplementasikan design system yang digunakan oleh 3 produk. Memimpin user research dan usability testing dengan 50+ partisipan.",
      },
      {
        company: "Digital Agency",
        role: "Junior Web Developer",
        location: "Bandung",
        start_date: "2019-03",
        end_date: "2020-05",
        is_current: false,
        summary:
          "Mengembangkan 15+ website klien menggunakan Next.js dan WordPress. Berkolaborasi dengan tim kreatif untuk memastikan konsistensi visual.",
      },
    ],
    educations: [
      {
        school: "Universitas Indonesia",
        degree: "Sarjana Komputer",
        field_of_study: "Ilmu Komputer",
        location: "Depok",
        start_date: "2015",
        end_date: "2019",
        grade: "3.78",
      },
      {
        school: "SMA Negeri 1 Jakarta",
        degree: "IPA",
        field_of_study: "",
        location: "Jakarta",
        start_date: "2012",
        end_date: "2015",
        grade: "",
      },
    ],
    skills: [
      { skill: "React", level: "Advanced", category: "Frontend" },
      { skill: "TypeScript", level: "Advanced", category: "Frontend" },
      { skill: "Next.js", level: "Advanced", category: "Frontend" },
      { skill: "Tailwind CSS", level: "Advanced", category: "Frontend" },
      { skill: "Node.js", level: "Intermediate", category: "Backend" },
      { skill: "PostgreSQL", level: "Intermediate", category: "Backend" },
      { skill: "Figma", level: "Intermediate", category: "Design" },
      { skill: "Git", level: "Advanced", category: "Tools" },
      { skill: "Docker", level: "Intermediate", category: "Tools" },
      { skill: "Supabase", level: "Intermediate", category: "Backend" },
    ],
  };
}
