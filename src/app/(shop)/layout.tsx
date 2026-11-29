import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="announce">Complimentary engraving · Delivered in the Dea box · Lifetime care</div>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
