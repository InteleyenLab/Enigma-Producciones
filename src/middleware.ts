import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getMarkdownForPath } from "@/lib/markdown-pages";

const LINK_HEADER =
  '</llms.txt>; rel="llms-txt"; type="text/plain", </llms.txt>; rel="alternate"; type="text/markdown"; title="LLM Context", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

export function middleware(request: NextRequest) {
  const accept = (request.headers.get("accept") || "").toLowerCase();
  const formatParam = request.nextUrl.searchParams.get("format");
  const isRsc =
    request.headers.has("rsc") || request.nextUrl.searchParams.has("_rsc");

  if (!isRsc && (accept.includes("text/markdown") || formatParam === "markdown")) {
    const markdown = getMarkdownForPath(request.nextUrl.pathname);
    return new NextResponse(markdown, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        "Cache-Control": "public, max-age=3600",
        Link: LINK_HEADER,
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set("Link", LINK_HEADER);
  response.headers.append("Vary", "Accept");
  return response;
}

export const config = {
  matcher: [
    "/",
    "/servicios",
    "/servicios/:slug*",
    "/nosotros",
    "/about",
    "/galeria",
    "/cotizador",
    "/contacto",
  ],
};
