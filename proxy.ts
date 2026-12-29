import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLang, isLang } from "@/lib/langs";
import { supabaseEnv } from "@/lib/supabase/server";

/** Ajoute la langue aux adresses qui n'en ont pas, renouvelle la session et protège les espaces privés. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, lang, area] = pathname.split("/");

  if (!isLang(lang)) {
    const saved = request.cookies.get("lang")?.value;
    const accepted = request.headers.get("accept-language")?.slice(0, 2);
    const found = [saved, accepted].find((l) => l !== undefined && isLang(l)) ?? defaultLang;
    const url = request.nextUrl.clone();
    url.pathname = `/${found}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const isPrivate = area === "espace" || area === "admin" || area === "formateur";
  const isEntry = area === "connexion" || area === "inscription";
  if (!isPrivate && !isEntry && !pathname.endsWith("/achat")) return NextResponse.next();

  let response = NextResponse.next({ request });
  const env = supabaseEnv();
  let signedIn = false;
  if (env) {
    const supabase = createServerClient(env.url, env.key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list, headers) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    });
    signedIn = Boolean((await supabase.auth.getClaims()).data?.claims);
  }

  const target = isPrivate && !signedIn ? "connexion" : isEntry && signedIn ? "espace" : null;
  if (!target) return response;
  const redirect = NextResponse.redirect(new URL(`/${lang}/${target}`, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
