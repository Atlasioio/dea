import { Footer } from "@/components/Footer";
import { PageWash } from "@/components/PageWash";
import { SiteNav } from "@/components/SiteNav";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="inner">
      <PageWash />
      <SiteNav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
