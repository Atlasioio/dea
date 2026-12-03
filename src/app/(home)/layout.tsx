import { Footer } from "@/components/Footer";

// The home page is the Voyage: it brings its own navigation, so no shop header here.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main>{children}</main>
      <Footer />
    </>
  );
}
