import ScanClient from "@/components/scan/ScanClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scan Struk — NotePay",
  description: "Upload foto struk dan biarkan AI mengekstrak data belanja kamu.",
};

export default function ScanPage() {
  return <ScanClient />;
}
