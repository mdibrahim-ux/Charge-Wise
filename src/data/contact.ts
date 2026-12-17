/** Public contact details shown in the footer and on the 404 page. Override with VITE_CONTACT_* env vars. */
const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

export const CONTACT = {
  email: env.VITE_CONTACT_EMAIL || "hello@chargewise.in",
  phone: env.VITE_CONTACT_PHONE || "+91 80 4718 2290",
  /** India's single emergency number (ERSS) — real and toll-free. */
  emergency: "112",
  city: "Bengaluru, Karnataka",
};

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
export const mailHref = (email: string, subject?: string) =>
  `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
