import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";

import { sendRequest } from "./utils/api";
import {
  InActiveAccountError,
  InvalidEmailPasswordError,
} from "./utils/errors";

interface BackendAuthResponse {
  data?: {
    user?: {
      _id: string;
      name: string;
      email: string;
      role: string;
    };
    access_token?: string;
    refresh_token?: string;
    access_expire?: number;
  };
}

const providers = [
  Credentials({
    credentials: {
      email: {},
      password: {},
    },
    authorize: async (credentials) => {
      try {
        const response = await sendRequest<BackendAuthResponse>({
          method: "POST",
          url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/login`,
          body: {
            email: String(credentials.email),
            password: String(credentials.password),
          },
        });

        const user = response.data?.user;
        const accessToken = response?.data?.access_token;
        if (!user || !accessToken) throw new InvalidEmailPasswordError();

        return {
          id: user._id?.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          access_token: accessToken,
          refresh_token: response?.data?.refresh_token,
          access_expire: response?.data?.access_expire,
        };
      } catch (error) {
        if (error instanceof InvalidEmailPasswordError) throw error;
        const message = error instanceof Error ? error.message : "";
        if (/not active|chưa được kích hoạt/i.test(message)) {
          throw new InActiveAccountError();
        }
        throw new InvalidEmailPasswordError();
      }
    },
  }),
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : []),
  ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
    ? [
        Facebook({
          clientId: process.env.FACEBOOK_CLIENT_ID,
          clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
        }),
      ]
    : []),
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers,
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user && account?.type === "oauth") {
        if (
          (account.provider !== "google" && account.provider !== "facebook") ||
          !account.access_token
        ) {
          throw new Error("The selected sign-in provider is not supported.");
        }

        const response = await sendRequest<BackendAuthResponse>({
          method: "POST",
          url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/oauth`,
          body: {
            provider: account.provider,
            access_token: account.access_token,
          },
        });
        const backendUser = response.data?.user;
        const accessToken = response.data?.access_token;
        if (!backendUser || !accessToken) {
          throw new Error("The account service returned an invalid response.");
        }

        token.access_token = accessToken;
        token.refresh_token = response?.data?.refresh_token;
        token.access_expire = response?.data?.access_expire;
        token.user = {
          id: backendUser._id,
          name: backendUser.name,
          email: backendUser.email,
          role: backendUser.role,
        };
      } else if (user) {
        const credentialsUser = user as typeof user & {
          access_token?: string;
          refresh_token?: string;
          access_expire?: number;
          role?: string;
        };
        token.access_token = credentialsUser.access_token;
        token.refresh_token = credentialsUser.refresh_token;
        token.access_expire = credentialsUser.access_expire;
        token.user = {
          id: credentialsUser.id,
          name: credentialsUser.name || "",
          email: credentialsUser.email,
          role: credentialsUser.role,
        };
      }

      return token;
    },
    async session({ session, token }) {
      if (token.user) {
        session.user = token.user as typeof session.user;
      }
      session.access_token = token.access_token as string | undefined;
      session.refresh_token = token.refresh_token as string | undefined;
      session.access_expire = token.access_expire as number | undefined;
      return session;
    },
  },
});
