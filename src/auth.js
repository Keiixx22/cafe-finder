import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { isTokenUsable, SESSION_MAX_AGE_SECONDS } from "@/lib/auth-shared";

/** Error kredensial dengan kode khusus agar bisa dipetakan di halaman login. */
class LoginError extends CredentialsSignin {
  constructor(code) {
    super();
    this.code = code;
  }
}

function buildProviders() {
  const providers = [
    Credentials({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        remember: { label: "Remember me", type: "checkbox" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) throw new LoginError("credentials");

        const { email, password, remember } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });

        // Bandingkan hash meski user tidak ditemukan agar waktu respons konsisten.
        const valid = user?.passwordHash
          ? await bcrypt.compare(password, user.passwordHash)
          : false;

        if (!user || !valid) throw new LoginError("credentials");
        if (user.status === "SUSPENDED") throw new LoginError("suspended");
        if (user.status === "BANNED") throw new LoginError("banned");

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          status: user.status,
          remember: remember !== false,
        };
      },
    }),
  ];

  // Google Provider opsional — aktif hanya jika kredensial tersedia.
  if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
    providers.push(
      Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
        allowDangerousEmailAccountLinking: false,
      })
    );
  }

  return providers;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: buildProviders(),
  callbacks: {
    async jwt({ token, user }) {
      // Saat sign-in: simpan role, status, dan preferensi "remember me".
      if (user) {
        token.role = String(user.role || "USER").toLowerCase();
        token.status = String(user.status || "ACTIVE").toLowerCase();
        token.remember = user.remember !== false;
        token.loginAt = Date.now();
      }

      if (!token.sub) return token;
      if (!isTokenUsable(token)) return null;

      // Sinkronkan ulang data user dari database supaya perubahan role /
      // suspend / ban langsung berlaku tanpa menunggu token kedaluwarsa.
      try {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { id: true, name: true, email: true, image: true, role: true, status: true },
        });

        if (!dbUser || dbUser.status !== "ACTIVE") return null;

        token.role = dbUser.role.toLowerCase();
        token.status = dbUser.status.toLowerCase();
        token.name = dbUser.name ?? token.name;
        token.email = dbUser.email ?? token.email;
        token.picture = dbUser.image ?? null;
      } catch (error) {
        console.error("[auth] gagal menyinkronkan user:", error);
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub;
        session.user.role = token.role;
        session.user.status = token.status;
      }
      return session;
    },
  },
});
