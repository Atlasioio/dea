import { Footer } from "@/components/Footer";
import { PageWash } from "@/components/PageWash";
import { SiteNav } from "@/components/SiteNav";
import { PageMain } from "@/components/PageMain";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="inner">
      <PageWash />
      <SiteNav />
      <PageMain>{children}</PageMain>
      <Footer />
    </div>
  );
}
