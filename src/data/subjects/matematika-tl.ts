import { SubjectData } from '../../types';

export const matematikaTlSubject: SubjectData = {
  slug: 'matematika-tl',
  name: 'Matematika Tingkat Lanjut',
  shortName: 'Mat. TL',
  category: 'pilihan-sains',
  classes: ['XI-A', 'XI-B', 'XI-C'],
  iconName: 'Sigma',
  sourceNote: 'Ringkasan dan soal disusun dari modul Matematika Tingkat Lanjut Kelas XI (Polinomial, Matriks, Transformasi Geometri, Vektor). Sesuaikan kembali dengan kisi-kisi guru pengampu kelasmu.',
  kisiKisi: [
    {
      id: 'mtl-k1',
      code: 'MTL-01',
      topic: 'Konsep Dasar Polinomial',
      indicator: 'Menentukan derajat polinomial, koefisien suku, suku tetap (konstanta), serta nilai fungsi f(a) melalui substitusi langsung.'
    },
    {
      id: 'mtl-k2',
      code: 'MTL-02',
      topic: 'Pembagian Polinomial (Metode Horner)',
      indicator: 'Menentukan hasil bagi H(x) dan sisa pembagian S menggunakan skema Horner untuk pembagi linear (ax+b) dan pembagi kuadrat.'
    },
    {
      id: 'mtl-k3',
      code: 'MTL-03',
      topic: 'Faktor, Akar & Teorema Sisa',
      indicator: 'Mencari akar rasional dari pembagi suku tetap, menjalankan Horner bertingkat, dan menentukan sisa pembagian berbentuk px + q.'
    },
    {
      id: 'mtl-k4',
      code: 'MTL-04',
      topic: 'Hubungan Vieta pada Polinomial',
      indicator: 'Menghitung jumlah akar, hasil kali akar, dan parameter pada persamaan kubik dengan syarat khusus (misalnya dua akar saling berlawanan tanda).'
    },
    {
      id: 'mtl-k5',
      code: 'MTL-05',
      topic: 'Matriks, Transpose & Matriks Singular',
      indicator: 'Menentukan ordo matriks, kesamaan matriks transpose, serta syarat matriks singular (determinan sama dengan nol).'
    },
    {
      id: 'mtl-k6',
      code: 'MTL-06',
      topic: 'Determinan 3x3 (Sarrus), Invers & Cramer',
      indicator: 'Menghitung determinan matriks 3x3 dengan metode Sarrus, menyelesaikan persamaan AC = B dengan invers 2x2, dan menerapkan aturan Cramer.'
    },
    {
      id: 'mtl-k7',
      code: 'MTL-07',
      topic: 'Transformasi Geometri & Luas Bayangan',
      indicator: 'Menentukan bayangan koordinat akibat translasi, refleksi, rotasi pusat (a, b), matriks transformasi, serta perubahan luas bayangan.'
    },
    {
      id: 'mtl-k8',
      code: 'MTL-08',
      topic: 'Vektor, Pembagian Ruas & Proyeksi',
      indicator: 'Menyatakan vektor posisi AB = B - A, komponen i/j/k, pembagian ruas garis AP:PB = m:n, syarat tegak lurus, dan proyeksi skalar.'
    }
  ],
  chapters: [
    {
      id: 'mtl-bab-01',
      code: 'BAB-01',
      title: 'Polinomial, Skema Horner, Teorema Sisa & Vieta',
      summary: 'Konsep derajat dan konstanta polinomial, pembagian Horner linear/kuadrat, sistem sisa px+q, hingga rumus Vieta derajat tiga.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Derajat, Suku Tetap & Pembagian Horner',
          content:
            'Derajat polinomial adalah pangkat tertinggi variabel $x$. Suku tetap (konstanta) adalah suku tanpa variabel $x$ yang nilainya sama dengan $f(0)$. Pada metode Horner, susun koefisien dari pangkat tertinggi ke terendah (isi $0$ untuk suku yang hilang).',
          points: [
            'Untuk pembagi linear $(ax + b)$, pembuat nolnya adalah $x = -\\frac{b}{a}$. Jika $a \\neq 1$, hasil bagi akhir dari skema Horner wajib dibagi lagi dengan $a$.',
            'Hubungan dasar: $P(x) = (ax + b) \\cdot H(x) + S$, dengan $S = P(-\\frac{b}{a})$.'
          ]
        },
        {
          type: 'formula',
          title: 'Rumus Teorema Sisa Kuadrat & Hubungan Vieta Kubik',
          content: 'Jika $f(x)$ dibagi $(x-a)(x-b)$ bersisa $px+q$, serta hubungan akar $ax^3+bx^2+cx+d=0$:',
          formula:
            'S(x) = px + q \\;\\Rightarrow\\; \\begin{cases} p a + q = f(a) \\\\ p b + q = f(b) \\end{cases} \\qquad x_1+x_2+x_3=-\\frac{b}{a}, \\quad x_1 x_2 x_3=-\\frac{d}{a}'
        },
        {
          type: 'cause-effect',
          title: 'Trik Akar Saling Berlawanan Tanda',
          content: 'Jika dua akar persamaan kubik saling berlawanan tanda ($x_1 = -x_2$):',
          points: [
            'Jumlah keduanya nol ($x_1 + x_2 = 0$), sehingga akar ketiga langsung didapat: $x_3 = -\\frac{b}{a}$.',
            'Substitusikan $x_3$ ke persamaan asli untuk menentukan parameter atau nilai $d$, lalu cari $x_1, x_2$ dari $x_1 \\cdot x_2 = -x_2^2$.'
          ]
        },
        {
          type: 'example',
          title: 'Contoh Sisa Pembagian Kuadrat',
          content:
            'Diketahui $f(x)$ dibagi $(x-4)$ bersisa $16$ dan dibagi $(x-2)$ bersisa $6$. Tentukan sisa pembagian $f(x)$ oleh $x^2 - 6x + 8$.',
          answer:
            'Faktorkan $x^2-6x+8 = (x-4)(x-2)$. Misal sisa $px+q$: $4p+q=16$ dan $2p+q=6$. Eliminasi memberi $2p=10 \\Rightarrow p=5$ dan $q=-4$. Jadi sisanya $5x - 4$.'
        }
      ]
    },
    {
      id: 'mtl-bab-02',
      code: 'BAB-02',
      title: 'Matriks, Determinan Sarrus, Invers & Aturan Cramer',
      summary: 'Ordo baris x kolom, matriks transpose, syarat matriks singular, determinan 3x3 Sarrus, invers 2x2, dan solusi SPLDV.',
      blocks: [
        {
          type: 'concept',
          title: 'Ordo, Transpose & Matriks Singular',
          content:
            'Matriks berordo $m \\times n$ memiliki $m$ baris mendatar dan $n$ kolom tegak. Transpose $A^T$ menukar baris menjadi kolom. Dua matriks sama jika ordonya sama dan elemen seposisinya bernilai sama ($A^T = B^T \\iff A = B$).',
          points: [
            'Matriks singular adalah matriks persegi dengan determinan bernilai nol ($\\det A = 0$), sehingga tidak memiliki invers.'
          ]
        },
        {
          type: 'formula',
          title: 'Invers 2x2, Persamaan Matriks & Sarrus 3x3',
          content: 'Rumus invers matriks $2 \\times 2$, penyelesaian $AC = B$, dan determinan Sarrus:',
          formula:
            'A^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}, \\quad AC = B \\Rightarrow C = A^{-1}B, \\quad \\det A_{3\\times 3} = (aei+bfg+cdh)-(ceg+afh+bdi)'
        }
      ]
    },
    {
      id: 'mtl-bab-03',
      code: 'BAB-03',
      title: 'Transformasi Geometri & Pengaruh terhadap Luas',
      summary: 'Translasi, refleksi, rotasi pusat (a, b), transformasi matriks linear, serta perubahan luas bayangan.',
      blocks: [
        {
          type: 'formula',
          title: 'Ringkasan Transformasi & Luas Bayangan',
          content: 'Rumus koordinat bayangan dan luas bangun hasil transformasi:',
          formula:
            'P\' = P + \\begin{pmatrix} a \\\\ b \\end{pmatrix}, \\quad R_O(90^\\circ): (x,y)\\to(-y,x), \\quad L\'_{\\text{dilatasi}} = k^2 \\cdot L, \\quad L\'_{\\text{matriks}} = |\\det M| \\cdot L'
        },
        {
          type: 'cause-effect',
          title: 'Rotasi Pusat (a, b) & Kekekalan Luas',
          content: 'Hal krusial yang sering keluar di soal transformasi:',
          points: [
            'Rotasi pusat $(a, b)$: geser titik asal menjadi $(x-a, y-b)$, kalikan matriks rotasi $R(\\theta)$, lalu tambahkan kembali $(a, b)$.',
            'Translasi, refleksi, dan rotasi menjaga luas tetap sama ($L\' = L$). Hanya dilatasi ($k^2 L$) dan matriks ($|\\det M| L$) yang mengubah luas.'
          ]
        }
      ]
    },
    {
      id: 'mtl-bab-04',
      code: 'BAB-04',
      title: 'Vektor Posisi, Pembagian Ruas & Proyeksi',
      summary: 'Notasi vektor AB = B - A, komponen i/j/k, pembagian ruas m:n, hasil kali titik tegak lurus, dan panjang vektor.',
      blocks: [
        {
          type: 'formula',
          title: 'Rumus Inti Vektor Ruang',
          content: 'Rumus pembagian ruas $AP : PB = m : n$, syarat tegak lurus, dan proyeksi skalar:',
          formula:
            '\\overrightarrow{AB} = B - A, \\quad \\vec{p} = \\frac{n\\vec{a} + m\\vec{b}}{m+n}, \\quad \\vec{A} \\perp \\vec{B} \\iff \\vec{A}\\cdot\\vec{B}=0, \\quad \\text{Proyeksi} = \\frac{\\vec{A}\\cdot\\vec{B}}{|\\vec{B}|}'
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'mtl-q1',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-01',
      question:
        'Diketahui polinomial $P(x) = 3x^5 + 7x^3 + x^8 - x^7 + 8$. Derajat dan suku tetap (konstanta) dari polinomial tersebut berturut-turut adalah...',
      options: ['5 dan 8', '7 dan 3', '8 dan 8', '8 dan 3', '5 dan -1'],
      correctIndex: 2,
      explanation:
        'Pangkat tertinggi variabel $x$ adalah $x^8$ (derajat 8), dan suku tanpa variabel $x$ adalah $+8$.'
    },
    {
      id: 'mtl-q2',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-02',
      question:
        'Pada pembagian polinomial $P(x)$ oleh $(4x - 1)$ menggunakan skema Horner, nilai pembuat nol pembagi yang dipakai pada bagan Horner adalah...',
      options: ['$x = 4$', '$x = -4$', '$x = \\frac{1}{4}$', '$x = -\\frac{1}{4}$', '$x = 1$'],
      correctIndex: 2,
      explanation:
        'Pembuat nol dari $4x - 1 = 0$ adalah $x = \\frac{1}{4}$. Ingat pula hasil bagi akhir wajib dibagi dengan koefisien $4$.'
    },
    {
      id: 'mtl-q3',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-03',
      question:
        'Suatu polinomial $f(x)$ jika dibagi $(x - 2)$ bersisa $10$ dan jika dibagi $(x - 4)$ bersisa $6$. Sisa pembagian $f(x)$ oleh $x^2 - 6x + 8$ adalah...',
      options: ['$-2x + 14$', '$2x + 6$', '$-2x + 6$', '$5x - 4$', '$2x - 14$'],
      correctIndex: 0,
      explanation:
        'Faktor pembagi adalah $(x-2)(x-4)$. Dengan $2p+q=10$ dan $4p+q=6$, diperoleh $2p=-4 \\Rightarrow p=-2$ dan $q=14$, sehingga sisanya $-2x + 14$.'
    },
    {
      id: 'mtl-q4',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-04',
      question:
        'Persamaan kubik $x^3 - 2x^2 - 9x + 18 = 0$ memiliki dua akar yang saling berlawanan tanda ($x_1 = -x_2$). Ketiga akar persamaan tersebut adalah...',
      options: ['-2, 2, dan 3', '-3, 3, dan 2', '-3, 3, dan -2', '-1, 1, dan 2', '-9, 9, dan 2'],
      correctIndex: 1,
      explanation:
        'Dari Vieta, $x_1+x_2+x_3 = 2$. Karena $x_1+x_2=0$, maka $x_3 = 2$. Hasil kali $x_1 x_2 x_3 = -18 \\Rightarrow -x_2^2(2) = -18 \\Rightarrow x_2 = 3, x_1 = -3$.'
    },
    {
      id: 'mtl-q5',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-06',
      question:
        'Diketahui matriks $A = \\begin{pmatrix} 2 & 3 \\\\ 1 & 2 \\end{pmatrix}$ dan persamaan $A \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 13000 \\\\ 8000 \\end{pmatrix}$. Nilai $x$ dan $y$ berturut-turut adalah...',
      options: ['3000 dan 2000', '2000 dan 3000', '2500 dan 2500', '4000 dan 2000', '1500 dan 3500'],
      correctIndex: 1,
      explanation:
        '$\\det A = 4 - 3 = 1$, sehingga $A^{-1} = \\begin{pmatrix} 2 & -3 \\\\ -1 & 2 \\end{pmatrix}$. Maka $x = 26000 - 24000 = 2000$ dan $y = -13000 + 16000 = 3000$.'
    },
    {
      id: 'mtl-q6',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-07',
      question:
        'Titik $P(2, 3)$ digeser oleh vektor translasi $t = \\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$, kemudian hasilnya dicerminkan terhadap sumbu $X$. Koordinat bayangan akhir titik $P$ adalah...',
      options: ['$(6, 5)$', '$(-6, 5)$', '$(6, -5)$', '$(5, 6)$', '$(-6, -5)$'],
      correctIndex: 2,
      explanation:
        'Translasi: $(2+4, 3+2) = (6, 5)$. Pencerminan terhadap sumbu $X$ mengubah $(x, y)$ menjadi $(x, -y)$, sehingga hasilnya $(6, -5)$.'
    },
    {
      id: 'mtl-q7',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-07',
      question:
        'Sebuah segitiga memiliki luas $L = 3$ satuan luas. Jika segitiga tersebut didilatasi dengan faktor skala $k = 2$, kemudian ditransformasikan lagi oleh matriks dengan determinan $5$, maka luas bayangan akhirnya adalah...',
      options: ['$12$', '$15$', '$30$', '$60$', '$75$'],
      correctIndex: 3,
      explanation:
        'Setelah dilatasi $k=2$: $L_1 = 2^2 \\times 3 = 12$. Setelah matriks $|\\det M| = 5$: $L_2 = 5 \\times 12 = 60$.'
    },
    {
      id: 'mtl-q8',
      type: 'mcq',
      points: 10,
      kisiCode: 'MTL-08',
      question:
        'Diketahui vektor $\\vec{A} = (x, -1, 1)$ dan $\\vec{B} = (4, 2, -6)$ saling tegak lurus. Nilai $x$ yang memenuhi adalah...',
      options: ['$1$', '$2$', '$3$', '$4$', '$-2$'],
      correctIndex: 1,
      explanation:
        'Syarat tegak lurus adalah $\\vec{A} \\cdot \\vec{B} = 0 \\Rightarrow 4x + (-1)(2) + (1)(-6) = 0 \\Rightarrow 4x - 8 = 0 \\Rightarrow x = 2$.'
    },
    {
      id: 'mtl-q9',
      type: 'tf',
      points: 10,
      kisiCode: 'MTL-05',
      question:
        'PERNYATAAN BENAR / SALAH: Jika sebuah matriks persegi bersifat singular ($\\det A = 0$), maka matriks tersebut tetap memiliki invers asalkan elemen diagonal utamanya bukan nol.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      explanation:
        'Salah. Matriks dengan determinan sama dengan nol disebut matriks singular dan mutlak tidak memiliki invers karena pembagian dengan $0$ tidak terdefinisi.'
    },
    {
      id: 'mtl-q10',
      type: 'tf',
      points: 10,
      kisiCode: 'MTL-08',
      question:
        'PERNYATAAN BENAR / SALAH: Jika titik $A(1, 2, 0)$ adalah titik pangkal dan $B(3, 2, 5)$ adalah titik ujung, maka vektor $\\overrightarrow{AB}$ dalam bentuk vektor satuan adalah $2\\hat{i} + 5\\hat{k}$.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. $\\overrightarrow{AB} = B - A = (3-1, 2-2, 5-0) = (2, 0, 5) = 2\\hat{i} + 5\\hat{k}$ (komponen $\\hat{j}$ bernilai nol).'
    }
  ],
  tips: [
    'Saat memakai metode Horner, selalu cek suku yang hilang (misal $x^2$ tidak ada) dan isi koefisiennya dengan angka 0.',
    'Jika pembagi polinomial berbentuk $(ax + b)$ dengan $a \\neq 1$, jangan lupa membagi koefisien hasil bagi dengan $a$.',
    'Pada soal luas bayangan transformasi, translasi/refleksi/rotasi tidak pernah mengubah luas; fokus hitung hanya $k^2$ (dilatasi) dan $|\\det M|$.',
    'Untuk dua akar berlawanan tanda pada kubik, langsung pakai $x_3 = -b/a$ dari Vieta agar hemat waktu hitung.'
  ]
};
