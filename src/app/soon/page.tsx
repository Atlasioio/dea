import type { Metadata } from "next";
import Image from "next/image";
import { Showcase } from "@/components/Showcase";
import { WaitlistForm } from "@/components/WaitlistForm";
import { SITE } from "@/config/site";
import { LIFESTYLE } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Launching soon",
  description:
    "Dea is launching soon: six guardians, folded into 18k gold and finished by hand. Join the waitlist for first access.",
};

const SOCIAL_LABELS: Record<keyof typeof SITE.social, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  pinterest: "Pinterest",
};

export default function SoonPage() {
  const socials = (Object.keys(SITE.social) as (keyof typeof SITE.social)[]).filter((k) => SITE.social[k]);

  return (
    <main className="soon">
      <div className="soon-copy">
        <header className="soon-top">
          <span className="wordmark" style={{ paddingLeft: 0 }}>
            DEA
          </span>
          <a href="#waitlist" className="soon-top-cta">
            Join waitlist
          </a>
        </header>

        <div className="soon-hero">
          <span className="eyebrow">{SITE.launchLine}</span>
          <h1 className="display soon-title">
            We’re launching
            <br />
            <em className="shimmer">soon.</em>
          </h1>
          <p className="lede">
            Six guardians, one for each country, folded into 18k gold and finished by hand. With a hidden line inside
            that only you will read.
          </p>
          <WaitlistForm />
        </div>

        <footer className="soon-foot">
          <div className="soon-wip">
            <div className="plate soon-wip-img">
              <Image src={LIFESTYLE.atelier} alt="A goldsmith finishing a faceted gold piece" fill sizes="96px" />
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="serif" style={{ fontSize: 22 }}>
                Work in progress
              </span>
              <span className="muted" style={{ fontSize: 13 }}>
                {SITE.social.instagram ? (
                  <a href={SITE.social.instagram} style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
                    Follow the making of the first guardians
                  </a>
                ) : (
                  "Follow the making of the first guardians, soon on Instagram."
                )}
              </span>
            </div>
          </div>
          <div className="soon-links">
            {socials.map((k) => (
              <a key={k} href={SITE.social[k]}>
                {SOCIAL_LABELS[k]}
              </a>
            ))}
            <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
          </div>
        </footer>
      </div>
      <Showcase />
    </main>
  );
}
