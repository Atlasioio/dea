import { NextResponse, type NextRequest } from "next/server";

// While the coming-soon page is on, visiting /preview lets this browser see the real site
// (it remembers for 30 days). /preview?off shows the coming-soon page again.
export function GET(req: NextRequest) {
  const off = req.nextUrl.searchParams.has("off");
  const res = NextResponse.redirect(new URL(off ? "/coming-soon" : "/", req.url));
  if (off) res.cookies.delete("dea-preview");
  else res.cookies.set("dea-preview", "1", { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" });
  return res;
}
