import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { safeInternalPath } from "@/lib/auth-shared";

export const metadata = {
  title: "Masuk — RuangKafe",
  description: "Masuk ke akun RuangKafe untuk mengelola kafe favoritmu atau dashboard admin.",
};

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value || "";
}

export default async function LoginPage({ searchParams }) {
  const params = (await searchParams) || {};
  const callbackUrl = safeInternalPath(firstParam(params.callbackUrl));
  const initialError = firstParam(params.error);
  const notice = firstParam(params.registered) === "1" ? "registered" : "";
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );

  return (
    <AuthShell>
      <LoginForm
        callbackUrl={callbackUrl}
        initialError={initialError}
        notice={notice}
        googleEnabled={googleEnabled}
        showDemo={process.env.NODE_ENV !== "production"}
      />
    </AuthShell>
  );
}
