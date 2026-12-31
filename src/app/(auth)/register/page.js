import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { safeInternalPath } from "@/lib/auth-shared";

export const metadata = {
  title: "Daftar — RuangKafe",
  description: "Buat akun RuangKafe untuk menyimpan koleksi kafe dan menulis ulasan.",
};

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value || "";
}

export default async function RegisterPage({ searchParams }) {
  const params = (await searchParams) || {};
  const callbackUrl = safeInternalPath(firstParam(params.callbackUrl));

  return (
    <AuthShell>
      <RegisterForm callbackUrl={callbackUrl} />
    </AuthShell>
  );
}
