import { SubjectData } from '../../types';

export const kimiaSubject: SubjectData = {
  slug: 'kimia',
  name: 'Kimia',
  shortName: 'Kimia',
  category: 'pilihan-sains',
  classes: ['XI-A', 'XI-B', 'XI-C'],
  iconName: 'FlaskConical',
  sourceNote: 'Kisi-kisi disusun berdasarkan daftar topik resmi Kimia kelas XI (Stoikiometri, Ikatan Kimia & VSEPR, Termokimia, Laju Reaksi). Cocokkan kembali dengan guru kelasmu.',
  kisiKisi: [
    {
      id: 'kim-k1',
      code: 'KIM-01',
      topic: 'Stoikiometri Reaksi & Konsep Mol',
      indicator: 'Menghitung jumlah mol, massa, volume gas (STP/non-STP), pereaksi pembatas, dan kadar zat dalam persamaan reaksi setara.'
    },
    {
      id: 'kim-k2',
      code: 'KIM-02',
      topic: 'Jenis Ikatan Kimia (Ion, Kovalen, Logam)',
      indicator: 'Membedakan pembentukan ikatan ion (serah terima elektron) dan ikatan kovalen (pemakaian pasangan elektron bersama).'
    },
    {
      id: 'kim-k3',
      code: 'KIM-03',
      topic: 'Struktur Lewis & Aturan Oktet',
      indicator: 'Menggambarkan konfigurasi elektron valensi dalam struktur Lewis serta menentukan jumlah PEI dan PEB pada atom pusat.'
    },
    {
      id: 'kim-k4',
      code: 'KIM-04',
      topic: 'Kepolaran Ikatan (Polar & Nonpolar)',
      indicator: 'Menganalisis kepolaran molekul berdasarkan perbedaan keelektronegatifan dan simetri molekul / keberadaan PEB.'
    },
    {
      id: 'kim-k5',
      code: 'KIM-05',
      topic: 'Bentuk Molekul (Teori VSEPR)',
      indicator: 'Meramalkan geometri molekul (Linear, Trigonal Planar, Tetrahedral, Piramida Trigonal, Bengkok/V, Oktahedral) dari domain elektron.'
    },
    {
      id: 'kim-k6',
      code: 'KIM-06',
      topic: 'Reaksi Eksoterm & Endoterm',
      indicator: 'Membedakan perpindahan kalor sistem-lingkungan serta tanda perubahan entalpi pada reaksi eksoterm dan endoterm.'
    },
    {
      id: 'kim-k7',
      code: 'KIM-07',
      topic: 'Diagram Tingkat Energi',
      indicator: 'Membaca arah panah dan menghitung nilai perubahan entalpi berdasarkan diagram tingkat energi entalpi reaktan vs produk.'
    },
    {
      id: 'kim-k8',
      code: 'KIM-08',
      topic: 'Jenis-Jenis Perubahan Entalpi Standar',
      indicator: 'Mengidentifikasi persamaan termokimia untuk $\\Delta H_f^\\circ$, $\\Delta H_d^\\circ$, dan $\\Delta H_c^\\circ$.'
    },
    {
      id: 'kim-k9',
      code: 'KIM-09',
      topic: 'Kalor Reaksi & Persamaan Termokimia',
      indicator: 'Menghitung kalor reaksi melalui kalorimetri ($q = m \\cdot c \\cdot \\Delta T$) dan mengonversinya ke $\\Delta H$ per mol.'
    },
    {
      id: 'kim-k10',
      code: 'KIM-10',
      topic: 'Penentuan Delta H (Hukum Hess & Energi Ikatan) & Laju Reaksi',
      indicator: 'Menentukan $\\Delta H$ memakai Hukum Hess, data $\\Delta H_f^\\circ$, energi ikatan rata-rata, serta menentukan orde reaksi dan faktor laju reaksi.'
    }
  ],
  chapters: [
    {
      id: 'kim-bab-01',
      code: 'BAB-01',
      title: 'Stoikiometri & Konsep Mol',
      summary: 'Hubungan mol dengan massa, jumlah partikel, volume STP, serta penentuan pereaksi pembatas.',
      blocks: [
        {
          type: 'formula',
          title: 'Konversi Dasar Mol & Pereaksi Pembatas',
          content: 'Rumus jembatan mol dan aturan mencari pereaksi pembatas:',
          formula:
            'n = \\frac{m}{M_r} = \\frac{V_{\\text{STP}}}{22{,}4} = \\frac{X}{6{,}02 \\times 10^{23}}, \\qquad \\text{Pembatas} = \\min\\left(\\frac{n_{\\text{awal}}}{\\text{koefisien}}\\right)'
        }
      ]
    },
    {
      id: 'kim-bab-02',
      code: 'BAB-02',
      title: 'Ikatan Kimia, Struktur Lewis, Kepolaran & VSEPR',
      summary: 'Pembentukan ikatan ion/kovalen, cara membaca struktur Lewis, syarat molekul polar/nonpolar, dan tabel bentuk molekul VSEPR.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Lewis, Kepolaran & Domain Elektron',
          content:
            'Ikatan ion terjadi antara logam dan nonlogam melalui serah terima elektron, sedangkan kovalen terjadi antar nonlogam dengan pemakaian elektron bersama. Molekul bersifat polar jika momen dipol tidak saling meniadakan (umumnya ada PEB di atom pusat atau ligan berbeda).',
          points: [
            '$AX_2$ (2 PEI, 0 PEB): Linear ($180^\\circ$), nonpolar jika atom ujung sama (contoh: $CO_2$, $BeCl_2$).',
            '$AX_3$ (3 PEI, 0 PEB): Trigonal planar ($120^\\circ$, contoh $BF_3$).',
            '$AX_4$ (4 PEI, 0 PEB): Tetrahedral ($109{,}5^\\circ$, contoh $CH_4$).',
            '$AX_3E$ (3 PEI, 1 PEB): Piramida trigonal (polar, contoh $NH_3$).',
            '$AX_2E_2$ (2 PEI, 2 PEB): Bentuk V / bengkok (polar, contoh $H_2O$).'
          ]
        }
      ]
    },
    {
      id: 'kim-bab-03',
      code: 'BAB-03',
      title: 'Termokimia, Kalorimetri & Penentuan Delta H',
      summary: 'Eksoterm vs endoterm, diagram tingkat energi, persamaan termokimia, kalorimetri, Hukum Hess, dan energi ikatan.',
      blocks: [
        {
          type: 'cause-effect',
          title: 'Eksoterm vs Endoterm & Diagram Energi',
          content: 'Perbedaan arah kalor dan pembacaan diagram tingkat energi:',
          points: [
            'Eksoterm: Sistem melepas kalor ke lingkungan (suhu lingkungan naik), $H_{\\text{produk}} < H_{\\text{reaktan}}$, sehingga $\\Delta H < 0$ (bernilai negatif).',
            'Endoterm: Sistem menyerap kalor dari lingkungan (suhu lingkungan turun), $H_{\\text{produk}} > H_{\\text{reaktan}}$, sehingga $\\Delta H > 0$ (bernilai positif).'
          ]
        },
        {
          type: 'formula',
          title: 'Tiga Rumus Utama Penentuan Perubahan Entalpi',
          content: 'Kalorimetri, entalpi pembentukan standar ($\\Delta H_f^\\circ$), dan energi ikatan ($D$):',
          formula:
            '\\Delta H = -\\frac{q}{n}, \\; q = m c \\Delta T \\quad | \\quad \\Delta H = \\sum \\Delta H_f^\\circ(\\text{produk}) - \\sum \\Delta H_f^\\circ(\\text{reaktan}) \\quad | \\quad \\Delta H = \\sum D_{\\text{putus (kiri)}} - \\sum D_{\\text{bentuk (kanan)}}'
        }
      ]
    },
    {
      id: 'kim-bab-04',
      code: 'BAB-04',
      title: 'Laju Reaksi & Faktor yang Memengaruhi',
      summary: 'Persamaan hukum laju reaksi, penentuan orde reaksi dari data percobaan, teori tumbukan, dan efek katalis.',
      blocks: [
        {
          type: 'formula',
          title: 'Persamaan Laju & Orde Reaksi',
          content: 'Untuk reaksi $aA + bB \\to \\text{Produk}$, laju dirumuskan dari data eksperimen:',
          formula: 'v = k [A]^x [B]^y, \\qquad \\text{Orde Total} = x + y'
        },
        {
          type: 'concept',
          title: 'Empat Faktor Pemercepat Laju (Teori Tumbukan)',
          content: 'Laju reaksi meningkat apabila frekuensi tumbukan efektif bertambah atau energi aktivasi diturunkan:',
          points: [
            'Konsentrasi diperbesar -> jumlah partikel per volume bertambah.',
            'Luas permukaan diperbesar (serbuk vs kepingan) -> bidang sentuh tumbukan makin luas.',
            'Suhu dinaikkan -> energi kinetik partikel melampaui energi aktivasi ($E_a$).',
            'Katalis ditambahkan -> membuka jalur reaksi alternatif dengan energi aktivasi ($E_a$) lebih rendah tanpa ikut habis bereaksi.'
          ]
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'kim-q1',
      type: 'mcq',
      points: 10,
      kisiCode: 'KIM-01',
      question:
        'Sebanyak $5{,}4$ gram logam aluminium ($A_r\\text{ Al} = 27$) direaksikan dengan larutan $HCl$ berlebih menurut reaksi: $2Al(s) + 6HCl(aq) \\to 2AlCl_3(aq) + 3H_2(g)$. Volume gas $H_2$ yang dihasilkan pada keadaan STP ($22{,}4$ L/mol) adalah...',
      options: ['$3{,}36$ L', '$4{,}48$ L', '$6{,}72$ L', '$11{,}2$ L', '$22{,}4$ L'],
      correctIndex: 2,
      explanation:
        'Mol $Al = 5{,}4 / 27 = 0{,}2$ mol. Dari perbandingan koefisien $3:2$, mol $H_2 = \\frac{3}{2} \\times 0{,}2 = 0{,}3$ mol. Volume STP $= 0{,}3 \\times 22{,}4 = 6{,}72$ L.'
    },
    {
      id: 'kim-q2',
      type: 'mcq',
      points: 10,
      kisiCode: 'KIM-05',
      question:
        'Diketahui nomor atom pusat $_7N$ dan $_1H$ membentuk molekul amonia ($NH_3$). Berdasarkan teori VSEPR, jumlah pasangan elektron ikatan (PEI), pasangan elektron bebas (PEB), dan bentuk molekul $NH_3$ berturut-turut adalah...',
      options: [
        '3 PEI, 0 PEB, Trigonal planar',
        '3 PEI, 1 PEB, Piramida trigonal',
        '2 PEI, 2 PEB, Bentuk V',
        '4 PEI, 0 PEB, Tetrahedral',
        '3 PEI, 2 PEB, Bentuk T'
      ],
      correctIndex: 1,
      explanation:
        'Nitrogen (golongan VA) punya 5 elektron valensi. Sebanyak 3 elektron dipakai berikatan dengan 3 atom H (3 PEI) dan tersisa 1 pasang elektron bebas (1 PEB), tipe $AX_3E$ = Piramida trigonal.'
    },
    {
      id: 'kim-q3',
      type: 'mcq',
      points: 10,
      kisiCode: 'KIM-04',
      question:
        'Di antara molekul berikut: $CH_4$, $CO_2$, $BF_3$, $H_2O$, dan $CCl_4$, manakah yang bersifat polar karena memiliki pasangan elektron bebas (PEB) pada atom pusat dan struktur tidak simetris?',
      options: ['$CH_4$', '$CO_2$', '$BF_3$', '$H_2O$', '$CCl_4$'],
      correctIndex: 3,
      explanation:
        '$H_2O$ ($AX_2E_2$) memiliki 2 PEB pada atom oksigen sehingga bentuknya bengkok (tidak simetris) dan menghasilkan resultan momen dipol tidak nol (polar).'
    },
    {
      id: 'kim-q4',
      type: 'mcq',
      points: 10,
      kisiCode: 'KIM-09',
      question:
        'Dalam kalorimeter, pelarutan $0{,}1$ mol NaOH dalam $100$ g air menyebabkan suhu naik dari $25^\\circ\\text{C}$ menjadi $35^\\circ\\text{C}$ ($c = 4{,}2\\text{ J/g}\\cdot^\\circ\\text{C}$). Besarnya $\\Delta H$ pelarutan per mol NaOH adalah...',
      options: ['$-4{,}2$ kJ/mol', '$+4{,}2$ kJ/mol', '$-42$ kJ/mol', '$+42$ kJ/mol', '$-420$ kJ/mol'],
      correctIndex: 2,
      explanation:
        'Kalor diserap larutan $q = m c \\Delta T = 100 \\times 4{,}2 \\times 10 = 4200\\text{ J} = 4{,}2$ kJ. Karena suhu naik (eksoterm), $\\Delta H = -\\frac{4{,}2\\text{ kJ}}{0{,}1\\text{ mol}} = -42$ kJ/mol.'
    },
    {
      id: 'kim-q5',
      type: 'mcq',
      points: 10,
      kisiCode: 'KIM-10',
      question:
        'Jika diketahui $\\Delta H_f^\\circ$ gas $CH_4 = -75$ kJ/mol, $CO_2 = -394$ kJ/mol, dan $H_2O(l) = -286$ kJ/mol, maka $\\Delta H$ pembakaran $CH_4(g) + 2O_2(g) \\to CO_2(g) + 2H_2O(l)$ adalah...',
      options: ['$-891$ kJ', '$+891$ kJ', '$-605$ kJ', '$-755$ kJ', '$-1041$ kJ'],
      correctIndex: 0,
      explanation:
        '$\\Delta H = [(-394) + 2(-286)] - [(-75) + 0] = -966 + 75 = -891$ kJ (ingat $\\Delta H_f^\\circ$ unsur bebas $O_2 = 0$).'
    },
    {
      id: 'kim-q6',
      type: 'mcq',
      points: 10,
      kisiCode: 'KIM-10',
      question:
        'Data percobaan reaksi $A + B \\to C$: saat $[A]$ tetap dan $[B]$ dinaikkan 2 kali, laju naik 4 kali. Saat $[B]$ tetap dan $[A]$ dinaikkan 3 kali, laju naik 3 kali. Persamaan laju reaksinya adalah...',
      options: [
        '$v = k[A][B]$',
        '$v = k[A]^2[B]$',
        '$v = k[A][B]^2$',
        '$v = k[A]^2[B]^2$',
        '$v = k[B]^2$'
      ],
      correctIndex: 2,
      explanation:
        'Orde $B$: $2^y = 4 \\Rightarrow y = 2$. Orde $A$: $3^x = 3 \\Rightarrow x = 1$. Maka $v = k[A][B]^2$.'
    },
    {
      id: 'kim-q7',
      type: 'tf',
      points: 10,
      kisiCode: 'KIM-06',
      question:
        'PERNYATAAN BENAR / SALAH: Pada reaksi endoterm, sistem melepaskan kalor ke lingkungan sehingga suhu di sekitar wadah reaksi terasa lebih panas dan nilai $\\Delta H$ bertanda negatif.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      explanation:
        'Salah. Ciri tersebut milik reaksi eksoterm. Pada reaksi endoterm, sistem menyerap kalor dari lingkungan (suhu lingkungan turun) dan $\\Delta H$ bertanda positif.'
    },
    {
      id: 'kim-q8',
      type: 'tf',
      points: 10,
      kisiCode: 'KIM-10',
      question:
        'PERNYATAAN BENAR / SALAH: Pada perhitungan perubahan entalpi memakai data energi ikatan rata-rata, rumusnya adalah total energi ikatan reaktan (kiri) dikurangi total energi ikatan produk (kanan).',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. Jangan tertukar dengan $\\Delta H_f^\\circ$: energi ikatan menggunakan Kiri minus Kanan ($\\sum D_{\\text{putus}} - \\sum D_{\\text{bentuk}}$), sedangkan $\\Delta H_f^\\circ$ memakai Kanan minus Kiri.'
    }
  ],
  tips: [
    'Hafalkan perbedaan arah rumus Termokimia: $\\Delta H_f^\\circ$ = Kanan - Kiri (Produk - Reaktan), sedangkan Energi Ikatan = Kiri - Kanan (Putus - Bentuk).',
    'Jangan lupa $\\Delta H_f^\\circ$ unsur bebas seperti $O_2$, $N_2$, dan $H_2$ selalu bernilai 0.',
    'Cek apakah molekul punya PEB pada atom pusat; keberadaan 1 atau 2 PEB (seperti $NH_3$, $H_2O$) hampir selalu membuat molekul menjadi polar.',
    'Pada soal laju reaksi, bandingkan dua baris percobaan yang salah satu konsentrasinya dibuat tetap.'
  ]
};
