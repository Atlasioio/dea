import { Footer } from "@/components/Footer";
import { SiteNav } from "@/components/SiteNav";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
