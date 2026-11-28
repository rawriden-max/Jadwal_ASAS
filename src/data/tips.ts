export interface GeneralTipSection {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  items: {
    id: string;
    label: string;
    detail: string;
  }[];
}

export const GENERAL_ASAS_TIPS: GeneralTipSection[] = [
  {
    id: 'protokol-h1',
    code: 'TIP-01',
    title: 'Protokol H-1 & Pagi Hari',
    subtitle: 'Checklist persiapan singkat sebelum memasuki ruang ujian ASAS.',
    badge: 'Persiapan',
    items: [
      {
        id: 'h1-sleep',
        label: 'Stop SKS pukul 22.00 WIB, tidur minimal 7 jam',
        detail: 'Memori jangka pendek butuh fase tidur REM untuk konsolidasi konsep dan rumus.'
      },
      {
        id: 'h1-formula',
        label: 'Review ringkasan inti & rumus KaTeX selama 20 menit',
        detail: 'Fokus hanya pada indikator kisi-kisi yang masih belum dicentang, bukan membaca seluruh buku paket.'
      },
      {
        id: 'h1-schedule',
        label: 'Cek jadwal sesi & ruang kelas (07:45 / 09:45 / 13:00 WIB)',
        detail: 'Siapkan kartu peserta, perangkat ujian terisi penuh, dan alat tulis cadangan sejak malam hari.'
      },
      {
        id: 'h1-morning',
        label: 'Sarapan ringan & hidrasi 30 menit sebelum sesi pertama',
        detail: 'Hindari makan terlalu berat agar fokus tidak turun saat mengerjakan soal literasi panjang.'
      }
    ]
  },
  {
    id: 'time-management',
    code: 'TIP-02',
    title: 'Taktik Manajemen Waktu (90 Menit / Sesi)',
    subtitle: 'Pembagian blok waktu agar semua nomor terjamah tanpa panik di menit akhir.',
    badge: '90 Menit',
    items: [
      {
        id: 'tm-pass1',
        label: 'Menit 00-25 | Sapu bersih soal hafalan & konsep langsung',
        detail: 'Kerjakan soal yang bisa dijawab di bawah 30 detik. Jika ragu atau butuh hitungan panjang, tandai ragu-ragu lalu lewati.'
      },
      {
        id: 'tm-pass2',
        label: 'Menit 25-70 | Eksekusi soal hitungan, analisis & bacaan panjang',
        detail: 'Gunakan waktu inti untuk soal Matematika, Fisika, Kimia, Ekonomi, dan wacana analitis secara berurutan.'
      },
      {
        id: 'tm-pass3',
        label: 'Menit 70-80 | Selesaikan soal yang ditandai ragu-ragu',
        detail: 'Bandingkan opsi yang tersisa dengan prinsip eliminasi dan cek ulang satuan atau tanda negatif.'
      },
      {
        id: 'tm-pass4',
        label: 'Menit 80-90 | Audit Peta Soal & sinkronisasi jawaban',
        detail: 'Pastikan seluruh nomor berstatus terjawab sebelum waktu sesi habis dan tombol kumpulkan ditekan.'
      }
    ]
  },
  {
    id: 'elimination',
    code: 'TIP-03',
    title: 'Teknik Eliminasi & Anti-Blank',
    subtitle: 'Cara membedah soal HOTS, stimulus panjang, dan kondisi pikiran mendadak buntu.',
    badge: 'Taktik Soal',
    items: [
      {
        id: 'el-question-first',
        label: 'Baca kalimat pertanyaan terlebih dahulu sebelum wacana',
        detail: 'Untuk soal literasi Bahasa Indonesia, Inggris, Arab, atau Sosiologi, identifikasi kata tanya inti agar mata langsung memindai informasi relevan.'
      },
      {
        id: 'el-wrong-options',
        label: 'Coret 2-3 pengecoh ekstrem secara sistematis',
        detail: 'Opsi yang memakai kata mutlak ("selalu", "tidak pernah") atau menyalahi konsep sebab-akibat dasar biasanya adalah pengecoh.'
      },
      {
        id: 'el-unit-check',
        label: 'Cek dimensi satuan & orde besar pada soal eksakta',
        detail: 'Sering kali dua opsi langsung gugur hanya dengan mengecek apakah satuan hasil akhir (kg, m/s, mol, atau %) masuk akal.'
      },
      {
        id: 'el-reset',
        label: 'Aturan 45 detik saat blank: tarik napas & lompat nomor',
        detail: 'Jangan bertahan lebih dari 45 detik pada satu nomor buntu. Mengerjakan soal lain memicu asosiasi memori secara tidak sadar.'
      }
    ]
  }
];
