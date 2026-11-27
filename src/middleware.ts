import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;
    const role = (token as any)?.role;

    // 1. Protection de l'espace Admin (/admin)
    if (pathname.startsWith('/admin')) {
      if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
        return NextResponse.redirect(new URL('/connexion?error=unauthorized', req.url));
      }
    }

    // 1b. Protection de l'espace Pastoral (/pasteur)
    if (pathname.startsWith('/pasteur')) {
      if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
        return NextResponse.redirect(new URL('/connexion?error=unauthorized', req.url));
      }
    }

    // 1c. Protection de l'espace Logistique (/logistique)
    if (pathname.startsWith('/logistique')) {
      const isLogistics = (token as any)?.isLogisticsManager;
      if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY' && !isLogistics) {
        return NextResponse.redirect(new URL('/connexion?error=unauthorized', req.url));
      }
    }

    // 2. Protection de l'espace Secrétariat (/secretariat)
    if (pathname.startsWith('/secretariat')) {
      if (
        role !== 'ADMIN' &&
        role !== 'PASTOR_COUNCIL' &&
        role !== 'SECRETARY' &&
        role !== 'CHILDREN_SECRETARY'
      ) {
        return NextResponse.redirect(new URL('/connexion?error=unauthorized', req.url));
      }
    }

    // 3. Protection de l'espace Responsable de Ministère (/ministere)
    if (pathname.startsWith('/ministere')) {
      if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'MINISTRY_LEADER') {
        return NextResponse.redirect(new URL('/connexion?error=unauthorized', req.url));
      }
    }

    // 4. Espace membre (/espace-membre) : tout utilisateur authentifié
    if (pathname.startsWith('/espace-membre')) {
      if (!token) {
        return NextResponse.redirect(new URL('/connexion', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Les routes publiques ne nécessitent pas de token
        const publicPaths = ['/', '/connexion', '/api/auth'];
        if (publicPaths.some((p) => req.nextUrl.pathname === p || req.nextUrl.pathname.startsWith('/api/auth'))) {
          return true;
        }
        // Toute autre route interne protégée nécessite un token
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    '/admin/:path*',
    '/pasteur/:path*',
    '/logistique/:path*',
    '/secretariat/:path*',
    '/ministere/:path*',
    '/espace-membre/:path*',
  ],
};
