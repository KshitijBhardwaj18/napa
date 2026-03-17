import { verifyToken } from '@/helpers/validation.helpers';
import { AuthOptions, User } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

const credentialsProvider = CredentialsProvider({
  name: 'credentials',
  credentials: {
    token: { label: 'Token', type: 'text' },
  },
  async authorize(credentials: { token: string } | undefined): Promise<User | null> {
    try {
      if (!credentials?.token) {
        return null;
      }
      const payload = await verifyToken(credentials.token);
      if (payload) {
        return {
          id: payload.id as string,
          email: payload.email as string,
          firstName: payload.firstName as string,
          lastName: payload.lastName as string,
          phoneNumber: payload.phoneNumber as string,
          token: credentials.token,
        };
      }
      return null;
    } catch (error) {
      console.error(error);
      return null;
    }
  },
});

export const authOptions: AuthOptions = {
  providers: [credentialsProvider],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (trigger === 'update' && session?.user) {
        return { ...token, ...session.user };
      }
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.firstName = user.firstName as string;
        token.lastName = user.lastName as string;
        token.phoneNumber = user.phoneNumber as string;
        token.token = user.token;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.firstName = token.firstName as string;
        session.user.lastName = token.lastName as string;
        session.user.phoneNumber = token.phoneNumber as string;
        session.user.token = token.token as string;
      }
      return session;
    },
    async redirect({ url }) {
      return url;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
};
