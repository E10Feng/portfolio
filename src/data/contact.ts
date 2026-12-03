export interface ContactLink {
  label: string;
  meta: string;
  display: string;
  href: string;
}

export const contactLinks: ContactLink[] = [
  { label: "Email", meta: "↗", display: "ethan.burr@gmail.com", href: "mailto:ethan.burr@gmail.com" },
  { label: "GitHub", meta: "↗", display: "github.com/E10Feng", href: "https://github.com/E10Feng" },
  {
    label: "LinkedIn",
    meta: "↗",
    display: "linkedin.com/in/ethan-feng",
    href: "https://linkedin.com/in/ethan-feng-604993221/",
  },
  { label: "Résumé", meta: "PDF", display: "Download the latest version", href: "/resume.pdf" },
];
