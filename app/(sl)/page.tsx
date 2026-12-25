import { HomePage } from "@/components/home-page";
import { getResorts } from "@/lib/resorts";
import { homeMetadata } from "@/lib/seo";

export const metadata = homeMetadata("sl", getResorts("sl").length);

export default function Page() {
  return <HomePage locale="sl" />;
}
