import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { adminLogin, saveAdminSession } from "~/lib/admin-api";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Masuk Dashboard Admin | Amanah Selaras Karya" }];
}

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await adminLogin(username.trim(), password);
    setLoading(false);

    if (res.error || !res.data) {
      setError(
        res.error ||
          "Login gagal. Pastikan plugin WordPress aktif dan akun memiliki akses admin."
      );
      return;
    }

    saveAdminSession(res.data.token, res.data.user);
    navigate("/admin", { replace: true });
  };

  const handlePreviewMode = () => {
    saveAdminSession("PREVIEW_MODE", {
      id: 0,
      name: "Admin Pratinjau",
      email: "Mode Pratinjau UI",
      isPreview: true,
    });
    navigate("/admin", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-seafoam-soft px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-seafoam/60 bg-surface shadow-lg md:grid-cols-12">
        {/* Left Deep Petrol Panel (matching FigCraft 05 Admin) */}
        <div className="flex flex-col justify-between bg-petrol p-8 text-canvas md:col-span-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-canvas p-1">
                <img
                  src="/images/logo-ask-icon.png"
                  alt="Logo Amanah Selaras Karya"
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <span className="text-xs font-semibold tracking-wider text-seafoam-light">
                AMANAH SELARAS KARYA ADMIN
              </span>
            </div>

            <div className="mt-5 h-0.5 w-10 bg-crimson" />

            <h1 className="mt-5 font-serif text-2xl font-medium leading-snug text-white">
              Kelola Portofolio & Konten Publik dengan Presisi
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-seafoam-light">
              Pusat kendali katalog properti, permintaan survei lokasi, dan
              layanan titip jual Amanah Selaras Karya.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-lg border border-seafoam/30">
            <img
              src="/images/property-5.jpg"
              alt="Pratinjau properti Amanah Selaras Karya"
              width={512}
              height={382}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center p-8 sm:p-10 md:col-span-7">
          <h2 className="font-serif text-2xl font-medium text-petrol">
            Masuk ke Dashboard
          </h2>
          <p className="mt-1 text-xs text-petrol-muted">
            Gunakan akun administrator WordPress Anda untuk melanjutkan.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="adm-user"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Username atau Email WordPress *
              </label>
              <input
                id="adm-user"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 text-sm text-petrol"
              />
            </div>

            <div>
              <label
                htmlFor="adm-pass"
                className="mb-1.5 block text-xs font-semibold text-petrol-muted"
              >
                Kata Sandi *
              </label>
              <div className="relative">
                <input
                  id="adm-pass"
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-11 w-full rounded border border-seafoam/60 bg-canvas px-3.5 pr-11 text-sm text-petrol"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={
                    showPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  className="absolute right-1 top-1/2 inline-flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center text-petrol-muted hover:text-petrol"
                >
                  {showPw ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded border border-crimson/30 bg-canvas p-3 text-xs text-crimson"
              >
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
            </Button>
          </form>

          <div className="mt-5 space-y-3 border-t border-seafoam/40 pt-5 text-center">
            <Button
              type="button"
              variant="outline"
              onClick={handlePreviewMode}
              className="w-full"
            >
              Buka Mode Pratinjau UI (Tanpa Login WP)
            </Button>
            <div>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center text-xs font-medium text-petrol-muted hover:text-petrol hover:underline"
              >
                Kembali ke Website Publik
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
