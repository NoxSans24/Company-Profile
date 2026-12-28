import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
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
    <div className="flex min-h-screen items-center justify-center bg-[#FFF7F5] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-[#EAE2DE] bg-white shadow-2xl shadow-[#18292F]/10 md:grid-cols-12 ask-page-enter">
        {/* Left Editorial Deep-Teal Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#1C4856] p-8 text-white sm:p-10 md:col-span-5">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#8CC7C3]/16 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center rounded-full bg-white px-4 py-2 shadow-xs">
              <img
                src="/images/logo-ask.png"
                alt="Logo PT Amanah Selaras Karya"
                width={140}
                height={36}
                className="h-7 w-auto object-contain"
              />
            </div>

            <p className="mt-7 font-editorial text-3xl leading-none text-[#8CC7C3]">
              Ruang Kerja Admin
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
              Kelola Portofolio & Konten Publik dengan Presisi
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-white/80">
              Pusat kendali katalog properti, permintaan survei lokasi, artikel,
              FAQ, dan layanan titip jual PT Amanah Selaras Karya.
            </p>
          </div>

          <div className="relative z-10 mt-8 overflow-hidden rounded-[22px] border border-white/20">
            <img
              src="/images/ask-hero.jpg"
              alt="Hunian modern Amanah Selaras Karya"
              width={640}
              height={400}
              fetchPriority="high"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center p-8 sm:p-12 md:col-span-7">
          <p className="font-editorial text-2xl leading-none text-[#2B687B]">
            Selamat Datang
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#18292F]">
            Masuk ke Dashboard
          </h2>
          <p className="mt-1.5 text-xs text-[#526770]">
            Gunakan akun administrator WordPress Anda untuk melanjutkan.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="adm-user"
                className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] px-4 text-sm text-[#18292F] placeholder:text-[#526770] focus:border-[#2B687B]"
              />
            </div>

            <div>
              <label
                htmlFor="adm-pass"
                className="mb-1.5 block text-xs font-semibold text-[#18292F]"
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
                  className="h-11 w-full rounded-full border border-[#E6DDD9] bg-[#FFF7F5] pl-4 pr-12 text-sm text-[#18292F] focus:border-[#2B687B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={
                    showPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  className="absolute right-0.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#526770] hover:bg-white hover:text-[#18292F]"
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
                className="rounded-2xl border border-[#F5C5C4] bg-[#FFF0EF] px-4 py-3 text-xs font-medium text-[#DB1B1A]"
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
              <span>{loading ? "Memverifikasi..." : "Masuk ke Dashboard"}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 space-y-3 border-t border-[#F0EAE7] pt-6 text-center">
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
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[#526770] hover:text-[#18292F]"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Kembali ke Website Publik</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
