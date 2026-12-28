import { NextResponse, type NextRequest } from "next/server";
import { defaultLang, isLang } from "@/lib/langs";

/** Ajoute la langue aux adresses qui n'en ont pas : / devient /fr, /ht ou /en. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLang(pathname.split("/")[1])) return NextResponse.next();

  const saved = request.cookies.get("lang")?.value;
  const accepted = request.headers.get("accept-language")?.slice(0, 2);
  const lang = [saved, accepted].find((l) => l !== undefined && isLang(l)) ?? defaultLang;

  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
