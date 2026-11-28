import { ALL_CLASSES, SubjectData } from '../../types';

export const bahasaIndonesiaSubject: SubjectData = {
  slug: 'bahasa-indonesia',
  name: 'Bahasa Indonesia',
  shortName: 'B. Indonesia',
  category: 'wajib',
  classes: ALL_CLASSES,
  iconName: 'BookOpen',
  sourceNote: 'Kisi-kisi & latihan soal diambil dari berkas kelas XI-B (SOAL LATIHAN ASAS XI SISWA). Cocokkan kembali dengan arahan guru kelasmu.',
  kisiKisi: [
    {
      id: 'bin-k1',
      code: 'BIN-01',
      topic: 'Berita Inovasi & Analisis Unsur 5W+1H',
      indicator: 'Mengidentifikasi karakteristik berita inovasi yang informatif sekaligus menghibur serta menganalisis unsur Who, What, When, Where, Why, dan How.'
    },
    {
      id: 'bin-k2',
      code: 'BIN-02',
      topic: 'Kaidah Kebahasaan Teks Berita',
      indicator: 'Membedakan kata kerja material, kata kerja mental, konjungsi temporal, serta mengubah kalimat langsung menjadi kalimat tidak langsung.'
    },
    {
      id: 'bin-k3',
      code: 'BIN-03',
      topic: 'Verifikasi Fakta, Teras & Penutup Berita',
      indicator: 'Menilai kelengkapan sumber faktual, menyusun teras berita efektif, dan merevisi bagian penutup berita agar tetap objektif.'
    },
    {
      id: 'bin-k4',
      code: 'BIN-04',
      topic: 'Vlog Informatif & Teknik Penyajian',
      indicator: 'Mengevaluasi penyajian vlog edukatif agar memadukan visual menarik dengan kejelasan informasi waktu, lokasi, dan proses.'
    },
    {
      id: 'bin-k5',
      code: 'BIN-05',
      topic: 'Cerpen Sejarah, Konflik Batin & Majas',
      indicator: 'Mengembangkan konflik batin/sosial cerpen secara realistis serta menganalisis majas personifikasi dalam penggambaran suasana.'
    },
    {
      id: 'bin-k6',
      code: 'BIN-06',
      topic: 'Teks Resensi Evaluatif & Ide Pokok Pangan Lokal',
      indicator: 'Menilai keunggulan/kelemahan karya tanpa spoiler akhir cerita serta menentukan ide pokok, ide penjelas, dan simpulan paragraf.'
    }
  ],
  chapters: [
    {
      id: 'bin-bab-01',
      code: 'BAB-01',
      title: 'Berita Inovasi, 5W+1H & Kaidah Kebahasaan',
      summary: 'Cara membedakan berita umum dan berita inovasi yang menghibur tanpa mengorbankan faktualitas serta penggunaan kaidah kebahasaan berita.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Berita Inovasi vs Berita Umum',
          content:
            'Berita umum menekankan laporan faktual peristiwa (waktu, lokasi, biaya, pihak berwenang). Berita inovasi yang menghibur memadukan penjelasan fungsi, tujuan, dan manfaat produk dengan peristiwa unik atau humor nyata saat demonstrasi, tanpa menambah cerita fiksi.',
          points: [
            'Unsur Why menjawab alasan atau tujuan dikembangkannya inovasi (misalnya: mengurangi pewarna sintetis atau menghemat air).',
            'Kalimat tidak langsung menggunakan kata penghubung "bahwa" dan mengubah kata ganti orang ("kami" menjadi "mereka") serta kata tunjuk ("ini" menjadi "tersebut").'
          ]
        },
        {
          type: 'cause-effect',
          title: 'Kaidah Kebahasaan & Verifikasi Fakta',
          content: 'Pemetaan ciri kebahasaan dan standar verifikasi naskah berita:',
          points: [
            'Kata kerja material menunjukkan tindakan fisik nyata (mengirimkan sinyal, menguji alat), sedangkan kata kerja mental menunjukkan respons batin (terkejut, berharap, mengagumi).',
            'Konjungsi temporal (setelah, sebelum, ketika) menandai urutan waktu proses kerja alat.',
            'Sebab: Klaim keunggulan produk (misal bioplastik cepat terurai) belum punya hasil uji -> Akibat: Wajib verifikasi lewat wawancara narasumber & data pengujian sebelum dipublikasikan.'
          ]
        },
        {
          type: 'example',
          title: 'Contoh Perubahan Kalimat Langsung -> Tidak Langsung',
          content:
            'Kalimat langsung: "Kami merancang robot ini agar mampu membedakan sampah organik dan anorganik secara otomatis," kata ketua tim.',
          answer:
            'Bentuk tidak langsung baku: Ketua tim mengatakan bahwa mereka merancang robot tersebut agar mampu membedakan sampah organik dan anorganik secara otomatis.'
        }
      ]
    },
    {
      id: 'bin-bab-02',
      code: 'BAB-02',
      title: 'Vlog Informatif, Cerpen & Majas Personifikasi',
      summary: 'Prinsip penyajian vlog pembelajaran yang seimbang serta pengembangan konflik batin, kritik sosial, dan majas pada cerpen.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Vlog Informatif & Cerpen Realistis',
          content:
            'Vlog edukatif tidak boleh hanya mengandalkan musik keras dan transisi efek; ia wajib memuat penjelasan waktu, tempat, aktivitas, dan tahapan proses. Dalam cerpen, pengembangan konflik batin atau kritik sosial harus tetap realistis melalui pergulatan emosi dan tindakan nyata tokoh.',
          points: [
            'Majas personifikasi memberikan sifat atau tindakan manusia kepada benda mati atau gejala alam (contoh: "angin pagi memukuli jendela").',
            'Cerpen berlatar sejarah (seperti pembacaan Proklamasi di Pegangsaan Timur 56) memunculkan suasana haru karena menjadi titik balik pembebasan bangsa.'
          ]
        }
      ]
    },
    {
      id: 'bin-bab-03',
      code: 'BAB-03',
      title: 'Teks Resensi Evaluatif & Ide Pokok Paragraf',
      summary: 'Menulis ulasan buku/film secara berimbang tanpa membocorkan akhir cerita serta membedah ide pokok dan kalimat penjelas.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Resensi Berkualitas & Ide Pokok',
          content:
            'Resensi yang baik bukan sekadar sinopsis panjang dari awal hingga akhir (spoiler). Resensi wajib meringkas alur pada bagian penting, menilai keunggulan dan kelemahan unsur pembangun karya (sinematografi, sudut pandang, penokohan) dengan bukti, dan menjaga kejutan akhir cerita.',
          points: [
            'Ide pokok merupakan gagasan utama yang menaungi arah argumentasi seluruh paragraf (misalnya: pentingnya penguatan dan diversifikasi pangan lokal).',
            'Ide penjelas memaparkan rincian potensi wilayah, hambatan teknologi pengolahan, atau faktor budaya konsumsi masyarakat.'
          ]
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'bin-q1',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-01',
      question:
        'Robot bernama JamuBot dirancang mahasiswa untuk memperkenalkan jamu tradisional di Pasar Gede Solo. Uniknya, robot tersebut mampu berpantun dan sempat salah menyebut nama jamu sehingga membuat pedagang tertawa. Karakteristik yang paling menonjol dari kutipan berita tersebut sebagai berita inovasi yang menghibur adalah...',
      options: [
        'Mengutamakan penjelasan ilmiah mendalam tanpa melibatkan pengalaman emosional pembaca.',
        'Menggabungkan informasi mengenai penemuan teknologi dengan unsur humor dan peristiwa unik yang menarik perhatian pembaca.',
        'Menonjolkan pendapat pribadi penulis dengan bahasa persuasif dan subjektif.',
        'Mengutamakan kronologi terperinci dengan menghilangkan seluruh unsur kreativitas.',
        'Mengembangkan cerita fiksi dengan menambahkan tokoh dan konflik rekaan.'
      ],
      correctIndex: 1,
      explanation:
        'Berita inovasi yang menghibur tetap menyampaikan fakta penemuan teknologi, tetapi dikemas dengan peristiwa unik dan humor nyata yang terjadi saat demonstrasi.'
    },
    {
      id: 'bin-q2',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-01',
      question:
        'Sekelompok mahasiswa UNNES memperkenalkan mesin pembuat batik otomatis berbasis limbah kopi pada Rabu (14/10/2026). Mesin ini dirancang untuk membantu perajin menghasilkan motif konsisten sekaligus mengurangi pewarna sintetis. Unsur "why" (mengapa) yang tepat dari teks tersebut adalah...',
      options: [
        'Karena mahasiswa ingin memperkenalkan mesin batik dalam pameran kampus.',
        'Karena mesin tersebut dikembangkan untuk membantu perajin menghasilkan motif konsisten dan mengurangi penggunaan pewarna sintetis.',
        'Karena mahasiswa memperkenalkan mesin pada Rabu, 14 Oktober 2026.',
        'Karena mesin dirancang memakai limbah kopi di sekitar kampus.',
        'Karena demonstrasi mesin menghasilkan motif mirip cangkir kopi.'
      ],
      correctIndex: 1,
      explanation:
        'Unsur "why" menjelaskan tujuan atau alasan dibuatnya inovasi, yaitu membantu perajin menghasilkan motif konsisten dan mengurangi pewarna sintetis.'
    },
    {
      id: 'bin-q3',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-02',
      question:
        'Perhatikan kalimat: "Ketika alat pendeteksi banjir itu diuji, sensor langsung mengirimkan sinyal. Ketua tim mengaku terkejut dan berharap inovasi itu membantu masyarakat." Analisis kaidah kebahasaan yang paling tepat adalah...',
      options: [
        'Kata diuji merupakan kata kerja mental, terkejut kata kerja material, dan berharap konjungsi temporal.',
        'Kata mengirimkan merupakan kata kerja mental, mengaku kata kerja material, dan beberapa detik keterangan tempat.',
        'Kata terkejut dan berharap menunjukkan respons mental, sedangkan mengirimkan menunjukkan tindakan atau proses material.',
        'Kata langsung merupakan kata kerja mental dan membantu merupakan konjungsi temporal.',
        'Kata ketika merupakan kata kerja material dan mengaku merupakan konjungsi sebab.'
      ],
      correctIndex: 2,
      explanation:
        'Kata "terkejut" dan "berharap" merupakan verba mental (perasaan/pikiran), sedangkan "mengirimkan" adalah verba material (tindakan fisik).'
    },
    {
      id: 'bin-q4',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-02',
      question:
        'Kalimat langsung: "Kami merancang robot ini agar mampu membedakan sampah organik dan anorganik secara otomatis," kata ketua tim. Bentuk kalimat tidak langsung yang paling tepat adalah...',
      options: [
        'Ketua tim mengatakan, "Kami merancang robot tersebut agar mampu membedakan sampah organik dan anorganik secara otomatis."',
        'Ketua tim mengatakan mereka merancang robot ini, "agar mampu membedakan sampah secara otomatis."',
        'Ketua tim mengatakan bahwa kami merancang robot ini agar mampu membedakan sampah organik dan anorganik secara otomatis.',
        'Ketua tim mengatakan bahwa mereka merancang robot tersebut agar mampu membedakan sampah organik dan anorganik secara otomatis.',
        'Ketua tim mengatakan bahwa robot tersebut dirancang mereka agar mampu membedakan sampah organik dan anorganik secara otomatis?'
      ],
      correctIndex: 3,
      explanation:
        'Kalimat tidak langsung memakai konjungsi "bahwa", mengubah pronomina "kami" menjadi "mereka", mengubah "ini" menjadi "tersebut", dan diakhiri tanda titik.'
    },
    {
      id: 'bin-q5',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-03',
      question:
        'Untuk menyusun berita inovasi bioplastik kulit singkong yang menyebutkan klaim "terurai lebih cepat dari plastik konvensional" namun belum disertai hasil uji, langkah paling tepat agar berita tetap faktual adalah...',
      options: [
        'Menggunakan seluruh unggahan media sosial karena semakin banyak sumber berarti semakin benar.',
        'Mengutamakan video viral daripada penjelasan narasumber ahli.',
        'Menggabungkan semua informasi tanpa membedakan fakta teruji dan opini.',
        'Hanya memakai pernyataan pengembang produk sebagai satu-satunya sumber.',
        'Memverifikasi informasi melalui wawancara, dokumentasi pengujian, dan sumber tepercaya sebelum mencantumkan klaim keunggulan produk.'
      ],
      correctIndex: 4,
      explanation:
        'Prinsip jurnalistik mewajibkan verifikasi fakta dan bukti pengujian sebelum memuat klaim keunggulan sebuah inovasi.'
    },
    {
      id: 'bin-q6',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-05',
      question:
        'Pada bagian awal cerpen tertulis kalimat "angin pagi yang deras dan dingin memukuli jendela". Alasan paling tepat penggunaan majas personifikasi pada ungkapan tersebut adalah...',
      options: [
        'Angin digambarkan melalui perbandingan ukuran dengan benda lain.',
        'Keadaan pagi disampaikan memakai kata bermakna berlawanan.',
        'Suasana dingin diperkuat melalui pengulangan bunyi.',
        'Angin diberi tindakan menyerupai perilaku manusia, yaitu melakukan kegiatan memukul.',
        'Keadaan jendela digambarkan secara berlebihan.'
      ],
      correctIndex: 3,
      explanation:
        'Personifikasi adalah majas yang melekatkan sifat atau tindakan makhluk hidup/manusia (memukuli) kepada benda mati atau unsur alam (angin).'
    },
    {
      id: 'bin-q7',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-06',
      question:
        'Seorang siswa menulis resensi film dengan menceritakan alur lengkap dari awal hingga akhir cerita (termasuk akhir kejutan), namun tidak mengulas sinematografi maupun akting. Revisi paling tepat adalah...',
      options: [
        'Mempertahankan sinopsis lengkap dan menambah dialog adegan film.',
        'Menghilangkan identitas film agar terasa lebih bebas.',
        'Meringkas alur pada bagian penting, menilai aspek film berdasarkan bukti, serta menghindari pengungkapan bagian akhir yang menentukan.',
        'Mengganti penilaian pribadi dengan komentar penonton lain.',
        'Hanya menambahkan daftar pemeran tanpa mengubah isi ulasan.'
      ],
      correctIndex: 2,
      explanation:
        'Teks resensi berfungsi memberi informasi sekaligus evaluasi karya berdasarkan bukti unsur pembangunnya tanpa membocorkan akhir cerita.'
    },
    {
      id: 'bin-q8',
      type: 'mcq',
      points: 10,
      kisiCode: 'BIN-06',
      question:
        'Paragraf membahas bahwa penguatan produksi pangan lokal (sagu di Papua, sorgum di Nusa Tenggara, singkong/jagung di Jawa) sangat strategis untuk ketahanan pangan nasional, meski masih terkendala teknologi dan pasar. Ide pokok yang paling tepat adalah...',
      options: [
        'Keberagaman geografis Indonesia sebagai negara kepulauan.',
        'Pentingnya penguatan produksi pangan lokal untuk menjaga ketahanan pangan nasional.',
        'Keterbatasan teknologi pertanian di daerah pedesaan.',
        'Pengembangan industri pengolahan pangan di perkotaan.',
        'Ketergantungan masyarakat terhadap bahan pangan impor.'
      ],
      correctIndex: 1,
      explanation:
        'Kalimat utama di awal paragraf menegaskan pentingnya penguatan produksi pangan lokal, sementara contoh komoditas dan hambatan adalah ide penjelasnya.'
    },
    {
      id: 'bin-q9',
      type: 'tf',
      points: 10,
      kisiCode: 'BIN-01',
      question:
        'PERNYATAAN BENAR / SALAH: Berita inovasi yang menghibur diperbolehkan menambahkan dialog atau kejadian fiksi asalkan membuat pembaca tertawa.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      explanation:
        'Salah. Meskipun menghibur, teks berita tetap terikat prinsip faktualitas dan objektivitas sehingga kejadian unik yang ditulis harus benar-benar terjadi saat demonstrasi.'
    },
    {
      id: 'bin-q10',
      type: 'tf',
      points: 10,
      kisiCode: 'BIN-04',
      question:
        'PERNYATAAN BENAR / SALAH: Dalam pembuatan vlog bertema kebersihan sekolah atau pemanfaatan sampah, efek visual dan musik keras lebih diutamakan daripada penjelasan waktu, tempat, dan proses kegiatan.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      explanation:
        'Salah. Vlog informatif harus menampilkan kegiatan disertai penjelasan waktu, tempat, aktivitas, dan tahapan proses yang relevan dengan tujuan pembelajaran.'
    },
    {
      id: 'bin-q11',
      type: 'tf',
      points: 10,
      kisiCode: 'BIN-06',
      question:
        'PERNYATAAN BENAR / SALAH: Resensi novel seperti "Laut Bercerita" dinilai berkualitas sebagai teks evaluatif jika menyampaikan keunggulan sekaligus kelemahan karya disertai alasan yang merujuk langsung pada unsur pembangun novel.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. Penilaian objektif pada keunggulan (kekuatan suasana emosional) dan kelemahan (kompleksitas perpindahan sudut pandang) membuat resensi bersifat evaluatif.'
    },
    {
      id: 'bin-q12',
      type: 'tf',
      points: 10,
      kisiCode: 'BIN-03',
      question:
        'PERNYATAAN BENAR / SALAH: Ketika terdapat perbedaan jadwal penyelesaian proyek antara laporan awal pemerintah dan berita portal lokal, langkah pertama wartawan sebelum menulis berita lanjutan adalah memverifikasi kesesuaian jadwal tersebut.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. Fakta yang bertentangan antarsumber wajib diverifikasi terlebih dahulu agar berita lanjutan tetap akurat dan dapat dipertanggungjawabkan.'
    }
  ],
  tips: [
    'Untuk soal teks panjang (berita/cerpen/resensi), selalu baca kalimat pertanyaan dan opsi kunci terlebih dahulu sebelum membaca wacana.',
    'Bedakan verba mental (mengaku, berharap, kagum) dengan verba material (mengirimkan, merakit, menguji).',
    'Dalam mengubah kalimat langsung ke tidak langsung, cek perubahan kata ganti ("kami" -> "mereka") dan tanda baca titik di akhir kalimat.',
    'Dalam soal resensi, opsi yang memuji tanpa bukti atau menyarankan spoiler akhir cerita hampir selalu salah.'
  ]
};
