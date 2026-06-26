import TransactionsClient from "@/components/transactions/TransactionsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Riwayat Transaksi — NotePay",
};

export default function TransactionsPage() {
  return <TransactionsClient />;
}
