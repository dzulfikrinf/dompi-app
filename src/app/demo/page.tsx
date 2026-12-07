import DashboardUI from "@/components/dashboard-ui";

export const metadata = {
  title: 'Beranda Demo • Dompi',
  description: 'Neo-dashboard finansial cerdas Dompi (Demo Showcase)',
};

export default function DemoPage() {
  const currentMonth = "2026-10";

  const wallets = [
    { id: 1, nama: "Bank BCA", tipe: "Bank", saldo_awal: 8000000 },
    { id: 2, nama: "GoPay", tipe: "e-Wallet", saldo_awal: 500000 },
    { id: 3, nama: "Dompet Tunai", tipe: "Tunai", saldo_awal: 300000 },
    { id: 4, nama: "Reksadana", tipe: "Investasi", saldo_awal: 3000000 },
  ];

  const transactions = [
    { id: 14, tanggal: `${currentMonth}-31`, kategori: "Makanan & Minuman", nominal: 120000, tipe: "Pengeluaran" as const, dompet: "GoPay", deskripsi: "Makan malam resto" },
    { id: 13, tanggal: `${currentMonth}-30`, kategori: "Belanja", nominal: 425000, tipe: "Pengeluaran" as const, dompet: "Bank BCA", deskripsi: "Belanja mingguan supermarket" },
    { id: 12, tanggal: `${currentMonth}-28`, kategori: "Langganan", nominal: 165000, tipe: "Pengeluaran" as const, dompet: "Bank BCA", deskripsi: "Langganan Cloud & AI tooling" },
    { id: 11, tanggal: `${currentMonth}-27`, kategori: "Investasi", nominal: 1500000, tipe: "Pengeluaran" as const, dompet: "Bank BCA", deskripsi: "Top-up Reksadana pasar uang" },
    { id: 10, tanggal: `${currentMonth}-25`, kategori: "Gaji", nominal: 14500000, tipe: "Pemasukan" as const, dompet: "Bank BCA", deskripsi: "Gaji engineering bulanan" },
    { id: 9, tanggal: `${currentMonth}-24`, kategori: "Transportasi", nominal: 150000, tipe: "Pengeluaran" as const, dompet: "Dompet Tunai", deskripsi: "Bensin motor mingguan" },
    { id: 8, tanggal: `${currentMonth}-22`, kategori: "Makanan & Minuman", nominal: 65000, tipe: "Pengeluaran" as const, dompet: "GoPay", deskripsi: "Kopi & working space" },
    { id: 7, tanggal: `${currentMonth}-20`, kategori: "Freelance", nominal: 1200000, tipe: "Pemasukan" as const, dompet: "Bank BCA", deskripsi: "Honor coaching coding" },
    { id: 6, tanggal: `${currentMonth}-18`, kategori: "Transportasi", nominal: 280000, tipe: "Pengeluaran" as const, dompet: "Dompet Tunai", deskripsi: "Servis motor berkala" },
    { id: 5, tanggal: `${currentMonth}-15`, kategori: "Makanan & Minuman", nominal: 28000, tipe: "Pengeluaran" as const, dompet: "GoPay", deskripsi: "Makan siang nasi padang" },
    { id: 4, tanggal: `${currentMonth}-12`, kategori: "Tagihan", nominal: 320000, tipe: "Pengeluaran" as const, dompet: "Bank BCA", deskripsi: "Tagihan listrik PLN bulanan" },
    { id: 3, tanggal: `${currentMonth}-10`, kategori: "Pendidikan", nominal: 250000, tipe: "Pengeluaran" as const, dompet: "Bank BCA", deskripsi: "Buku tech & referensi" },
    { id: 2, tanggal: `${currentMonth}-05`, kategori: "Hiburan", nominal: 200000, tipe: "Pengeluaran" as const, dompet: "GoPay", deskripsi: "Nonton bioskop & jajan" },
    { id: 1, tanggal: `${currentMonth}-01`, kategori: "Investasi", nominal: 350000, tipe: "Pemasukan" as const, dompet: "Bank BCA", deskripsi: "Dividen & imbal hasil" },
  ];

  return (
    <DashboardUI
      data={transactions}
      wallets={wallets}
      userEmail="demo@dompi.app"
    />
  );
}
