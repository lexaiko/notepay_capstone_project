import Link from "next/link";

export default function ForgotPasswordCard() {
  return (
    <div className="w-full max-w-[390px] text-center">

      {/* Logo */}
      <div className="flex flex-col items-center mb-8">

        <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-white flex items-center justify-center text-2xl shadow-sm">
          💳
        </div>

        <h1 className="text-3xl font-bold mt-4 text-slate-900">
          Forgot Password
        </h1>

        <p className="text-slate-500 mt-2">
          Masukkan email untuk reset password akunmu
        </p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-8">

        <form className="space-y-5">

          {/* Email */}
          <div className="text-left">
            <label className="block mb-2 text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition-all duration-300 focus:ring-2 focus:ring-slate-300"
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 transition-all duration-300 text-white py-3 rounded-2xl font-medium"
          >
            Send Reset Link
          </button>
        </form>

        {/* Back */}
        <p className="text-slate-500 mt-6 text-sm">

          <Link
            href="/login"
            className="text-emerald-600 font-medium hover:text-emerald-700"
          >
            ← Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}