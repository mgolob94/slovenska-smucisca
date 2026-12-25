import { HomePage } from "@/components/home-page";
import { getResorts } from "@/lib/resorts";
import { homeMetadata } from "@/lib/seo";

export const metadata = homeMetadata("en", getResorts("en").length);

export default function Page() {
  return <HomePage locale="en" />;
}
