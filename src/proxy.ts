import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isAdminRequestAuthenticated } from '@/lib/admin-auth';
import { LANG_COOKIE, blogCounterpartPath, resolveLang } from '@/lib/i18n';

const ADMIN_PUBLIC_PATHS = [
  '/admin/login',
  '/api/admin/login',
  '/api/admin/logout',
  '/api/admin/fetch-reviews',
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip session refresh on auth callback (PKCE code exchange handles its own cookies)
  if (pathname === '/auth/callback') {
    return NextResponse.next();
  }

  // --- Language entry points (i18n Phase 1) ---
  // Only `/blog` and `/blog/*` redirect: Japanese visitors (cookie, else
  // Accept-Language) go to the /ja counterpart. `/` passes through — the
  // Japanese top page is Phase 2. No cookie is ever set here; only the
  // LanguageSwitcher writes it.
  const languageRedirect = getLanguageRedirect(request);
  if (languageRedirect) return languageRedirect;

  // --- Supabase session refresh (all routes) ---
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the session JWT (important for keeping auth alive)
  await supabase.auth.getUser();

  // --- Admin HMAC protection ---
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (!ADMIN_PUBLIC_PATHS.some((p) => pathname === p)) {
      if (!isAdminRequestAuthenticated(request)) {
        if (pathname.startsWith('/api/admin')) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
    }
  }

  return response;
}

function getLanguageRedirect(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  if (pathname !== '/blog' && !pathname.startsWith('/blog/')) return null;

  const lang = resolveLang(
    request.cookies.get(LANG_COOKIE)?.value,
    request.headers.get('accept-language')
  );
  if (lang !== 'ja') return null;

  const target = blogCounterpartPath(pathname, 'ja');
  if (!target) return null;
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
