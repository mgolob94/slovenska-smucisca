import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";

/** Povezava na isto stran v drugem jeziku. */
export function LanguageLink({ locale, slug }: { locale: Locale; slug?: string }) {
  const other: Locale = locale === "en" ? "sl" : "en";
  return (
    <Link href={href(other, slug)} hrefLang={other} lang={other} prefetch={false} className="underline">
      {other === "en" ? "English" : "Slovenščina"}
    </Link>
  );
}
