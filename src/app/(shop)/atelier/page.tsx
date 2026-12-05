import { permanentRedirect } from "next/navigation";

// The Atelier's story now lives on the About page.
export default function AtelierPage() {
  permanentRedirect("/about");
}
