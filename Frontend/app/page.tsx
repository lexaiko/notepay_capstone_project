// app/page.tsx → route "/"
// Halaman publik (landing page).
// TODO: Tambah cek session Supabase di sini — redirect ke /dashboard jika sudah login.

import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import Testimonials from "@/components/landing/Testimonials";
import Stats from "@/components/landing/Stats";
import Footer from "@/components/landing/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NotePay — Catatan Keuangan Otomatis dari Foto Struk",
  description:
    "Foto struk belanjamu, AI kami baca otomatis. Pantau pengeluaran, kelola budget, dan dapatkan saran keuangan personal. Gratis untuk Gen Z Indonesia.",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Testimonials />
      <Stats />
      <Footer />
    </div>
  );
}
