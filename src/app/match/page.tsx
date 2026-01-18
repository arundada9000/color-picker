import Link from "next/link";
import { MatchGame } from "@/components/match/MatchGame";
import { PageHead } from "@/components/site/PageHead";
import { crumbs, JsonLd, pageMeta, personLd } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";

const description = "A free daily color mixing game. Copy today's color with five pots of paint and six looks. Everyone gets the same pan, and practice never runs out.";
export const metadata = pageMeta({ title: "Match the Pan, a daily color game", description, path: "/match/", image: "match" });
export default function Page() {
  return (
    <div className="wrap match-page">
      <JsonLd data={[{ "@type": ["VideoGame", "WebApplication"], name: "Match the Pan", url: `${SITE_URL}/match/`, description, image: `${SITE_URL}/og/match.png`, applicationCategory: "GameApplication", operatingSystem: "Any", genre: "Puzzle", playMode: "SinglePlayer", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: { "@id": personLd["@id"] } }, personLd, crumbs(["Match the Pan", "/match/"])]} />
      <PageHead title="Match the Pan" />
      <MatchGame />
      <p className="hint center" style={{ marginTop: "3rem" }}>New here? <Link href="/blog/how-to-play-match-the-pan/" className="link">How to play, and get good at it</Link></p>
    </div>
  );
}
