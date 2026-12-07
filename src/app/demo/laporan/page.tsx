import LaporanClient from "@/app/laporan/laporan-client";
import { FinancialAnalysisResult } from "@/lib/services/analytics-service";

export const metadata = {
  title: 'Laporan Keuangan Demo • Dompi',
  description: 'Analisis dan indikator kesehatan finansial Dompi (Demo Showcase)',
};

export default function DemoLaporanPage() {
  const mockAnalysis: FinancialAnalysisResult = {
    periodeLabel: 'Bulan Ini (Oktober 2026)',
    totalPemasukan: 16050000,
    totalPengeluaran: 3478000,
    arusKasBersih: 12572000,
    rasioTabunganPersen: 78.3,
    rataRataPengeluaranHarian: 112193,
    jumlahHariDalamPeriode: 31,
    totalTransaksi: 14,
    kategoriPengeluaran: [
      { kategori: 'Investasi', nominal: 1500000, persentase: 43.1, jumlahTransaksi: 1 },
      { kategori: 'Belanja', nominal: 425000, persentase: 12.2, jumlahTransaksi: 1 },
      { kategori: 'Transportasi', nominal: 430000, persentase: 12.4, jumlahTransaksi: 2 },
      { kategori: 'Tagihan', nominal: 320000, persentase: 9.2, jumlahTransaksi: 1 },
      { kategori: 'Pendidikan', nominal: 250000, persentase: 7.2, jumlahTransaksi: 1 },
      { kategori: 'Makanan & Minuman', nominal: 213000, persentase: 6.1, jumlahTransaksi: 3 },
      { kategori: 'Hiburan', nominal: 200000, persentase: 5.8, jumlahTransaksi: 1 },
      { kategori: 'Langganan', nominal: 165000, persentase: 4.7, jumlahTransaksi: 1 },
    ],
    kategoriPemasukan: [
      { kategori: 'Gaji', nominal: 14500000, persentase: 90.3, jumlahTransaksi: 1 },
      { kategori: 'Freelance', nominal: 1200000, persentase: 7.5, jumlahTransaksi: 1 },
      { kategori: 'Investasi', nominal: 350000, persentase: 2.2, jumlahTransaksi: 1 },
    ],
    posTerboros: [
      { kategori: 'Investasi & Tabungan Masa Depan', nominal: 1500000, persentase: 43.1 },
      { kategori: 'Belanja Kebutuhan Pokok', nominal: 425000, persentase: 12.2 },
      { kategori: 'Transportasi & Servis', nominal: 430000, persentase: 12.4 },
    ],
    transaksiTerbesar: [
      { id: 11, tanggal: '2026-10-27', kategori: 'Investasi', nominal: 1500000, deskripsi: 'Top-up Reksadana pasar uang', dompet: 'Bank BCA' },
      { id: 13, tanggal: '2026-10-30', kategori: 'Belanja', nominal: 425000, deskripsi: 'Belanja mingguan supermarket', dompet: 'Bank BCA' },
      { id: 4, tanggal: '2026-10-12', kategori: 'Tagihan', nominal: 320000, deskripsi: 'Tagihan listrik PLN bulanan', dompet: 'Bank BCA' },
    ],
    perbandinganBulanSebelumnya: {
      periodeSebelumnyaLabel: 'Bulan Lalu',
      pengeluaranSebelumnya: 4120000,
      pemasukanSebelumnya: 15200000,
      deltaPengeluaranNominal: -642000,
      deltaPengeluaranPersen: -15.6,
      trenPengeluaran: 'turun',
    },
    ringkasanDompet: {
      totalSaldoTerkini: 24372000,
      rincian: [
        { nama: 'Bank BCA', tipe: 'Bank', saldo: 19865000, persentaseDariTotal: 81.5 },
        { nama: 'Reksadana', tipe: 'Investasi', saldo: 3000000, persentaseDariTotal: 12.3 },
        { nama: 'GoPay', tipe: 'e-Wallet', saldo: 887000, persentaseDariTotal: 3.6 },
        { nama: 'Dompet Tunai', tipe: 'Tunai', saldo: 620000, persentaseDariTotal: 2.5 },
      ],
    },
    trenHarian: [
      { tanggal: '2026-10-01', label: '01/10', pemasukan: 350000, pengeluaran: 0 },
      { tanggal: '2026-10-05', label: '05/10', pemasukan: 0, pengeluaran: 200000 },
      { tanggal: '2026-10-10', label: '10/10', pemasukan: 0, pengeluaran: 250000 },
      { tanggal: '2026-10-12', label: '12/10', pemasukan: 0, pengeluaran: 320000 },
      { tanggal: '2026-10-15', label: '15/10', pemasukan: 0, pengeluaran: 28000 },
      { tanggal: '2026-10-18', label: '18/10', pemasukan: 0, pengeluaran: 280000 },
      { tanggal: '2026-10-20', label: '20/10', pemasukan: 1200000, pengeluaran: 0 },
      { tanggal: '2026-10-22', label: '22/10', pemasukan: 0, pengeluaran: 65000 },
      { tanggal: '2026-10-24', label: '24/10', pemasukan: 0, pengeluaran: 150000 },
      { tanggal: '2026-10-25', label: '25/10', pemasukan: 14500000, pengeluaran: 0 },
      { tanggal: '2026-10-27', label: '27/10', pemasukan: 0, pengeluaran: 1500000 },
      { tanggal: '2026-10-28', label: '28/10', pemasukan: 0, pengeluaran: 165000 },
      { tanggal: '2026-10-30', label: '30/10', pemasukan: 0, pengeluaran: 425000 },
      { tanggal: '2026-10-31', label: '31/10', pemasukan: 0, pengeluaran: 120000 },
    ],
  };

  return (
    <LaporanClient
      initialAnalysis={mockAnalysis}
      userEmail="demo@dompi.app"
    />
  );
}
