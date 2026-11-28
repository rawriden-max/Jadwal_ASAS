import { SubjectData } from '../../types';

export const informatikaSubject: SubjectData = {
  slug: 'informatika',
  name: 'Informatika',
  shortName: 'Informatika',
  category: 'pilihan-sains',
  classes: ['XI-A', 'XI-B', 'XI-C'],
  iconName: 'Code2',
  isDemo: true,
  kisiKisi: [
    {
      id: 'inf-k1',
      code: 'INF-01',
      topic: 'Berpikir Komputasional & Algoritma Pencarian',
      indicator: 'Menganalisis efisiensi kompleksitas waktu pencarian biner dan linear pada himpunan data terurut.'
    },
    {
      id: 'inf-k2',
      code: 'INF-02',
      topic: 'Struktur Data Dasar (Stack & Queue)',
      indicator: 'Menentukan hasil operasi push, pop, enqueue, dan dequeue pada tumpukan serta antrean.'
    },
    {
      id: 'inf-k3',
      code: 'INF-03',
      topic: 'Representasi Bilangan & Logika Gerbang',
      indicator: 'Mengonversi bilangan desimal ke biner dan mengevaluasi keluaran gerbang logika kombinasi.'
    }
  ],
  chapters: [
    {
      id: 'inf-bab-01',
      code: 'BAB-01',
      title: 'Algoritma Pencarian & Kompleksitas Waktu (Demo)',
      summary: 'Ringkasan konsep pencarian linear vs biner, hubungan prasyarat data terurut, rumus batas langkah maksimum, serta contoh penerapan soal.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Linear Search vs Binary Search',
          content:
            'Linear Search memeriksa elemen satu per satu dari indeks awal hingga target ditemukan. Binary Search membagi ruang pencarian menjadi dua bagian sama besar pada setiap iterasi dengan membandingkan target terhadap nilai tengah (mid).',
          points: [
            'Linear Search bekerja pada data acak maupun terurut, dengan kompleksitas rata-rata dan terburuk sebanding jumlah data.',
            'Binary Search wajib memakai data yang sudah terurut (ascending atau descending) sebelum pencarian dimulai.'
          ]
        },
        {
          type: 'cause-effect',
          title: 'Hubungan Sebab-Akibat',
          content: 'Mengapa pengurutan data menentukan efisiensi pencarian skala besar:',
          points: [
            'Sebab: Data diurutkan menaik terlebih dahulu -> Akibat: Setiap perbandingan di elemen tengah langsung membuang setengah sisa data.',
            'Sebab: Ukuran data N naik menjadi 1.024 elemen -> Akibat: Linear Search butuh hingga 1.024 langkah, sedangkan Binary Search maksimal hanya 10-11 langkah.'
          ]
        },
        {
          type: 'formula',
          title: 'Kotak Rumus: Kompleksitas & Jumlah Langkah Maksimum',
          content: 'Batas langkah maksimum Binary Search pada array berukuran n elemen terurut:',
          formula: 'T(n) = O(\\log_2 n), \\quad \\text{Langkah Maks} = \\lfloor \\log_2(n) \\rfloor + 1'
        },
        {
          type: 'example',
          title: 'Contoh Soal Ringkas',
          content:
            'Sebuah array terurut berisi $n = 64$ bilangan bulat. Berapa jumlah perbandingan maksimum yang dilakukan oleh algoritma Binary Search untuk memastikan suatu angka ada atau tidak di dalam array?',
          answer:
            'Gunakan rumus $\\lfloor \\log_2(64) \\rfloor + 1 = 6 + 1 = 7$ langkah perbandingan maksimum.'
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'inf-q1',
      question:
        'Sebuah larik (array) terurut menaik memiliki $n = 128$ elemen. Berapa batas langkah maksimum algoritma Binary Search (sesuai $\\lfloor \\log_2(n) \\rfloor + 1$) untuk menemukan atau memastikan ketiadaan sebuah nilai?',
      options: ['6 langkah', '7 langkah', '8 langkah', '64 langkah', '128 langkah'],
      correctIndex: 2,
      explanation:
        'Karena $2^7 = 128$, maka $\\lfloor \\log_2(128) \\rfloor + 1 = 7 + 1 = 8$ langkah perbandingan maksimum.',
      kisiCode: 'INF-01'
    },
    {
      id: 'inf-q2',
      question:
        'Struktur data Stack menerapkan prinsip LIFO (Last In, First Out). Jika dilakukan urutan operasi: push(10), push(25), pop(), push(40), push(55), pop(), maka elemen paling atas (top) saat ini adalah...',
      options: ['10', '25', '40', '55', 'Stack kosong'],
      correctIndex: 2,
      explanation:
        'Urutan isi stack: [10] -> [10, 25] -> pop 25 menjadi [10] -> [10, 40] -> [10, 40, 55] -> pop 55 menjadi [10, 40]. Elemen teratas adalah 40.',
      kisiCode: 'INF-02'
    },
    {
      id: 'inf-q3',
      question:
        'Hasil konversi bilangan desimal $45_{10}$ ke dalam sistem bilangan biner berbasis $2$ adalah...',
      options: ['101100', '101101', '110101', '101011', '110110'],
      correctIndex: 1,
      explanation:
        'Penjabaran pangkat 2: $45 = 32 + 8 + 4 + 1 = 1\\cdot2^5 + 0\\cdot2^4 + 1\\cdot2^3 + 1\\cdot2^2 + 0\\cdot2^1 + 1\\cdot2^0 = 101101_2$.',
      kisiCode: 'INF-03'
    }
  ],
  tips: [
    'Untuk soal Binary Search, selalu cek apakah data sudah terurut; jika belum terurut, algoritma tidak valid.',
    'Simulasikan Stack (LIFO) seperti tumpukan piring dari kanan ke kiri agar tidak tertukar saat membaca operasi push/pop.',
    'Hafalkan deret pangkat 2 (1, 2, 4, 8, 16, 32, 64, 128) untuk mempercepat konversi biner dan logaritma.'
  ]
};
