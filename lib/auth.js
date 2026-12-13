import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import prisma from '@/lib/prisma';

const hashCode = (code) => createHash('sha256').update(code).digest('hex');
const unconsumedChallengeFilter = {
  OR: [{ consumedAt: null }, { consumedAt: { isSet: false } }],
};

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !(await bcrypt.compare(password, user.password))) return null;

        return {
          id: user.id,
          name: `${user.firstname} ${user.lastname}`.trim(),
          email: user.email,
          role: user.role,
          authMethod: 'password',
        };
      },
    }),
    CredentialsProvider({
      id: 'email-otp',
      name: 'Email verification code',
      credentials: {
        email: { label: 'Email', type: 'email' },
        code: { label: 'Verification code', type: 'text' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const code = credentials?.code?.trim();
        if (!email || !/^\d{6}$/.test(code || '')) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn('OTP sign-in rejected: email missing or code is not six digits.');
          }
          return null;
        }

        const now = new Date();
        const challenge = await prisma.emailOtp.findFirst({
          where: {
            email,
            ...unconsumedChallengeFilter,
            expiresAt: { gt: now },
            attempts: { lt: 5 },
          },
          orderBy: { createdAt: 'desc' },
        });
        if (!challenge) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn('OTP sign-in rejected: no active challenge matched the submitted email.');
          }
          return null;
        }

        const expectedHash = Buffer.from(challenge.codeHash, 'hex');
        const receivedHash = Buffer.from(hashCode(code), 'hex');
        if (
          expectedHash.length !== receivedHash.length ||
          !timingSafeEqual(expectedHash, receivedHash)
        ) {
          await prisma.emailOtp.updateMany({
            where: {
              id: challenge.id,
              ...unconsumedChallengeFilter,
              attempts: { lt: 5 },
            },
            data: { attempts: { increment: 1 } },
          });
          if (process.env.NODE_ENV !== 'production') {
            console.warn('OTP sign-in rejected: code did not match the active challenge.');
          }
          return null;
        }

        const user = await prisma.$transaction(async (transaction) => {
          const claimed = await transaction.emailOtp.updateMany({
            where: {
              id: challenge.id,
              codeHash: expectedHash.toString('hex'),
              ...unconsumedChallengeFilter,
              expiresAt: { gt: now },
              attempts: { lt: 5 },
            },
            data: { consumedAt: now },
          });
          if (claimed.count !== 1) {
            if (process.env.NODE_ENV !== 'production') {
              console.warn('OTP sign-in rejected: challenge expired, was consumed, or exceeded attempt limit.');
            }
            return null;
          }

          const existingUser = await transaction.user.findUnique({ where: { email } });
          if (challenge.purpose === 'login') return existingUser;

          if (existingUser) {
            return transaction.user.update({
              where: { id: existingUser.id },
              data: {
                firstname: challenge.firstname,
                lastname: challenge.lastname,
                phone: challenge.phone,
                address: challenge.address,
              },
            });
          }

          return transaction.user.create({
            data: {
              firstname: challenge.firstname,
              lastname: challenge.lastname,
              email,
              password: await bcrypt.hash(randomBytes(32).toString('hex'), 10),
              phone: challenge.phone,
              address: challenge.address,
              role: 'customer',
              lat: 0,
              lng: 0,
            },
          });
        });

        if (!user) return null;
        return {
          id: user.id,
          name: `${user.firstname} ${user.lastname}`.trim(),
          email: user.email,
          role: user.role,
          authMethod: 'email-otp',
        };
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.authMethod = user.authMethod;
        token.emailOtpVerifiedAt = user.authMethod === 'email-otp' ? Date.now() : null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.authMethod = token.authMethod;
        session.user.emailOtpVerifiedAt = token.emailOtpVerifiedAt;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
