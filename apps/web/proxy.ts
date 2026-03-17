import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export { default } from 'next-auth/middleware';

export const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password', '/delegate/register'];
export const openRoutes = ['/delegate/register', '/delegate/invite'];

const BASIC_USER = 'sentinel-user';
const BASIC_PASS = 'sentinel-napa-tech-123';

export async function proxy(req: NextRequest) {
  const { nextUrl, headers } = req;
  const { pathname, origin, search } = nextUrl;

  // Register Protection
  if (pathname === '/register') {
    const auth = headers.get('authorization');

    if (!auth) {
      return new NextResponse('Auth required', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="Register"',
        },
      });
    }

    const [, encoded] = auth.split(' ');
    const decoded = Buffer.from(encoded ?? '', 'base64').toString();
    const [user, pass] = decoded.split(':');

    if (user !== BASIC_USER || pass !== BASIC_PASS) {
      return new NextResponse('Unauthorized', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="Register"',
        },
      });
    }
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const callbackUrl = `${pathname}${search}`;
  const loginUrl = new URL('/login', origin);
  loginUrl.searchParams.set('callbackUrl', callbackUrl);

  if (openRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  if (!token) {
    if (authRoutes.includes(pathname)) {
      return NextResponse.next();
    }
    return NextResponse.redirect(loginUrl);
  }

  if (authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL('/', origin));
  }

  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|images|favicon.ico).*)'] };
