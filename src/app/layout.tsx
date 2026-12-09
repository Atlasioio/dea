import type { Metadata } from "next";
// Serif: Cormorant Garamond (only the 500 weight, so every serif line uses it)
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
// Handwriting: the place's own name, signed in the corner of the home page painting
import "@fontsource/la-belle-aurore/400.css";
import "@fontsource/ma-shan-zheng/400.css";
import "@fontsource/inter-tight/400.css";
import "@fontsource/inter-tight/500.css";
import "@fontsource/inter-tight/600.css";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { SoundProvider } from "@/lib/sound";
import { StoreProvider } from "@/lib/store-context";
import { getStore } from "@/lib/commerce";

export const metadata: Metadata = {
  title: { default: "Dea — Every place has an emblem", template: "%s · Dea" },
  description:
    "Fine jewellery in 18k gold. Choose an emblem, its form and a hidden line engraved inside.",
};

// The Voyage always opens at the very top, so its intro plays from the start.
// Browsers restore the old scroll position on refresh; this runs before the first paint,
// turns that off while the Voyage is open (Voyage hands it back when you leave).
const startAtTop = `(function(){try{if(location.pathname!=="/"||location.hash)return;var h=history;h.scrollRestoration="manual";scrollTo(0,0);addEventListener("load",function(){scrollTo(0,0)},{once:true})}catch(e){}})();`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: startAtTop }} />
      </head>
      <body>
        <StoreProvider store={await getStore()}>
          <CartProvider>
            <SoundProvider>{children}</SoundProvider>
          </CartProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
