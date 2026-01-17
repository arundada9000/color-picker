import { Studio } from "@/components/studio/Studio";
import { appLd, crumbs, JsonLd, pageMeta, personLd } from "@/lib/meta";

export const metadata = pageMeta({ title: "Color Picker Studio", description: "Open a picture and pick any pixel. Get HEX, RGB, HSL, OKLCH and CMYK, pull out a palette, mix, make shades, check contrast and export. Runs on your device.", path: "/studio/", image: "studio" });
export default function Page() {
  return (
    <>
      <JsonLd data={[appLd, personLd, crumbs(["Studio", "/studio/"])]} />
      <Studio />
    </>
  );
}
