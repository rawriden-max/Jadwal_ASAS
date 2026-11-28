import { ALL_CLASSES, SubjectData } from '../../types';

export const fikihSubject: SubjectData = {
  slug: 'fikih',
  name: 'Fikih',
  shortName: 'Fikih',
  category: 'pai',
  classes: ALL_CLASSES,
  iconName: 'Scale',
  sourceNote: 'Kisi-kisi disusun dari berkas ASAS_XI_FIKIH_Kisi-Kisi (50 Indikator PG, kelas 11A-11D). Sesuaikan kembali dengan catatan guru pengampu kelasmu.',
  kisiKisi: [
    {
      id: 'fik-k1',
      code: 'FIK-01',
      topic: 'Peradilan Islam (Qadha), Hakim & Alat Bukti',
      indicator: 'Menganalisis tujuan peradilan Islam, makna etimologis peradilan, tugas dan syarat hakim (qadhi), pandangan Imam Hanafi soal hakim wanita, serta alat bukti sah.'
    },
    {
      id: 'fik-k2',
      code: 'FIK-02',
      topic: 'Etika Hakim, Asas Praduga Tak Bersalah & Saksi',
      indicator: 'Menentukan prosedur gugatan tanpa bukti, kondisi psikologis hakim (larangan memutus saat marah/lapar), asas praduga tidak bersalah, serta kriteria saksi yang ditolak.'
    },
    {
      id: 'fik-k3',
      code: 'FIK-03',
      topic: 'Istilah Peradilan & Hukuman Ta\'zir',
      indicator: 'Membedakan istilah qadhi (hakim), mudda\'i (penggugat), mudda\'a \'alaih (tergugat), mudda\'a bih (materi perkara), dan jenis hukuman ta\'zir.'
    },
    {
      id: 'fik-k4',
      code: 'FIK-04',
      topic: 'Jinayah & Klasifikasi Pembunuhan',
      indicator: 'Mengklasifikasikan pembunuhan disengaja (qatl al-\'amd), seperti disengaja (syibhul \'amd), dan tersalah (khata\') beserta dalil Al-Qur\'an.'
    },
    {
      id: 'fik-k5',
      code: 'FIK-05',
      topic: 'Qishas, Diyat & Pembunuhan Berkelompok',
      indicator: 'Menjelaskan hukum qishas jiwa/anggota badan (QS Al-Maidah: 45), qishas sekelompok orang terhadap satu korban, dan besaran diyat pelukaan anggota tubuh.'
    },
    {
      id: 'fik-k6',
      code: 'FIK-06',
      topic: 'Pengertian Had, Zina & Hukuman Rajam/Jilid',
      indicator: 'Membedakan hukuman zina muhshan (rajam) dengan ghairu muhshan (100x jilid + pengasingan), syarat pemberlakuan rajam, dan hikmah pengharaman zina.'
    },
    {
      id: 'fik-k7',
      code: 'FIK-07',
      topic: 'Qadzaf & Khamr (Minuman Keras)',
      indicator: 'Menjelaskan sanksi qadzaf (menuduh zina tanpa 4 saksi = 80x jilid), dalil larangan khamr, dan syarat saksi dalam persidangan.'
    },
    {
      id: 'fik-k8',
      code: 'FIK-08',
      topic: 'Sariqah (Pencurian) & Nisab Imam Syafi\'i',
      indicator: 'Menentukan nisab pencurian menurut Imam Syafi\'i (seperempat dinar / sekitar 3,36 gram atau ketentuan gram emas standar mazhab), syarat serta gugurnya had potong tangan.'
    },
    {
      id: 'fik-k9',
      code: 'FIK-09',
      topic: 'Hirabah / Perampokan (QS Al-Maidah: 33)',
      indicator: 'Menentukan sanksi bertingkat pelaku perampokan yang mengambil harta, membunuh, atau keduanya sesuai QS Al-Maidah ayat 33.'
    },
    {
      id: 'fik-k10',
      code: 'FIK-10',
      topic: 'Kafarat (Puasa/Zhihar) & Etika Memerangi Bughat',
      indicator: 'Menentukan kafarat pelanggaran puasa Ramadhan/zhihar, makna istilah bughat (pemberontak), prosedur ajakan damai, larangan etika perang, dan pengembalian harta bughat.'
    }
  ],
  chapters: [
    {
      id: 'fik-bab-01',
      code: 'BAB-01',
      title: 'Peradilan Islam, Hakim, Saksi & Ta\'zir',
      summary: 'Tujuan peradilan, syarat dan etika hakim, prosedur gugatan tanpa bukti, serta hukuman ta\'zir.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Peradilan (Qadha) & Unsur Persidangan',
          content:
            'Secara bahasa, qadha berarti memutuskan atau menyelesaikan perkara. Lembaga peradilan bertugas menegakkan keadilan, melindungi hak individu, dan mencegah kesewenang-wenangan.',
          points: [
            'Istilah penting: Qadhi (hakim), Mudda\'i (penggugat), Mudda\'a \'Alaih (tergugat), Mudda\'a Bih (objek/materi perkara), Bayyinah (alat bukti: saksi, pengakuan/iqrar, sumpah).',
            'Pandangan Imam Abu Hanifah: Wanita boleh menjadi hakim pada perkara perdata/harta (selain perkara hudud dan qishas), sedangkan mayoritas jumhur melarang secara mutlak.',
            'Etika Hakim: Dilarang memutus perkara dalam keadaan marah hebat, sangat lapar/haus, atau emosi tidak stabil agar objektivitas terjaga.',
            'Gugatan tanpa bukti: Penggugat wajib mendatangkan bukti (bayyinah); jika tidak punya, terdakwa (mudda\'a \'alaih) dapat bersumpah untuk membebaskan diri (asas praduga tidak bersalah).'
          ]
        }
      ]
    },
    {
      id: 'fik-bab-02',
      code: 'BAB-02',
      title: 'Jinayah: Pembunuhan, Qishas, Diyat & Kafarat',
      summary: 'Tiga kategori pembunuhan, syarat qishas, besaran diyat mughallazhah/mukhaffafah serta diyat anggota tubuh, dan macam kafarat.',
      blocks: [
        {
          type: 'concept',
          title: 'Tiga Jenis Pembunuhan & Sanksinya',
          content: 'Penentuan hukuman pembunuhan bergantung pada niat pelaku dan alat yang digunakan:',
          points: [
            'Pembunuhan Sengaja (Qatl al-\'Amd): Niat membunuh memakai alat yang lazim mematikan -> Sanksi: Qishas (atau Diyat Mughallazhah jika dimaafkan wali korban).',
            'Seperti Sengaja (Syibhul \'Amd): Niat memukul/melukai dengan alat tidak lazim mematikan (misal lidi/tongkat kecil) namun korban wafat -> Diyat Mughallazhah + Kafarat.',
            'Tersalah (Khata\'): Tidak ada niat membunuh/melukai sama sekali (kecelakaan tak terduga) -> Diyat Mukhaffafah + Kafarat.',
            'Pembunuhan berkelompok terhadap satu orang: Menurut Umar bin Khattab dan jumhur ulama, seluruh pelaku yang terlibat langsung tetap dikenai hukum qishas.'
          ]
        },
        {
          type: 'cause-effect',
          title: 'Ketentuan Qishas Anggota Badan, Diyat & Kafarat',
          content: 'Aturan khusus luka anggota tubuh dan kafarat pelanggaran:',
          points: [
            'Qishas anggota badan (QS Al-Maidah: 45): Jiwa dibalas jiwa, mata dengan mata, hidung dengan hidung, telinga dengan telinga, gigi dengan gigi, luka pun ada qishasnya.',
            'Diyat melukai organ tunggal (misal hidung/lidah) atau sepasang organ (kedua mata/tangan) = 100 ekor unta (diyat kamilah); jika hanya 1 dari organ berpasangan = 50 ekor unta.',
            'Kafarat berhubungan suami-istri di siang hari bulan Ramadhan atau kafarat zhihar: (1) Memerdekakan budak, jika tak mampu (2) Puasa 2 bulan berturut-turut, jika tak mampu (3) Memberi makan 60 fakir miskin.'
          ]
        }
      ]
    },
    {
      id: 'fik-bab-03',
      code: 'BAB-03',
      title: 'Hudud (Zina, Qadzaf, Khamr, Mencuri, Hirabah) & Bughat',
      summary: 'Sanksi had yang telah ditetapkan nash Al-Qur\'an dan Sunnah serta tata cara menangani pemberontakan (bughat).',
      blocks: [
        {
          type: 'concept',
          title: 'Ringkasan Sanksi Hudud & Hirabah (Al-Maidah: 33)',
          content: 'Had berarti batas/ketentuan hukum yang sanksinya sudah baku dalam syariat:',
          points: [
            'Zina Muhshan (sudah pernah menikah sah): Rajam. Zina Ghairu Muhshan (belum menikah): Dera/jilid 100 kali + diasingkan 1 tahun.',
            'Qadzaf (menuduh orang baik berzina tanpa 4 saksi): Jilid 80 kali.',
            'Pencurian (Sariqah): Potong tangan jika barang tersimpan rapi, milik orang lain, bukan hak syubhat, dan mencapai nisab menurut Imam Syafi\'i sebesar 1/4 dinar emas (sekitar 3,36 gram emas murni).',
            'Hirabah (Perampokan, QS Al-Maidah: 33): Membunuh & merampas harta -> dihukum mati dan disalib; hanya membunuh -> dihukum mati; hanya merampas harta -> potong tangan dan kaki bersilang; hanya menakut-nakuti -> diasingkan/ta\'zir.'
          ]
        },
        {
          type: 'cause-effect',
          title: 'Prosedur & Etika Menghadapi Kaum Bughat',
          content: 'Bughat adalah kelompok bersenjata yang memberontak terhadap pemerintahan sah dengan takwil/alasan tertentu:',
          points: [
            'Langkah bertahap: Kirim utusan untuk berdialog dan menanyakan alasan -> Jika tetap menolak damai, beri peringatan -> Jika tetap menyerang, diperangi sebatas melumpuhkan.',
            'Etika perang bughat: Dilarang membunuh tawanan, dilarang mengejar yang melarikan diri, dilarang membunuh yang terluka, dan harta benda kaum bughat wajib dikembalikan setelah mereka kembali taat (tidak boleh dijadikan ghanimah).'
          ]
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'fik-q1',
      type: 'mcq',
      points: 10,
      kisiCode: 'FIK-01',
      question:
        'Terkait perbedaan pendapat ulama mengenai kebolehan wanita menjadi hakim (qadhi), bagaimana pandangan Imam Abu Hanifah?',
      options: [
        'Melarang wanita menjadi hakim dalam semua jenis perkara tanpa terkecuali.',
        'Membolehkan wanita menjadi hakim khusus pada perkara perdata/harta yang kesaksian wanita diterima, namun tidak pada perkara hudud dan qishas.',
        'Membolehkan wanita menjadi hakim khusus untuk perkara pidana hudud dan qishas saja.',
        'Mewajibkan seluruh hakim peradilan keluarga dijabat oleh hakim wanita.',
        'Menyerahkan seluruh keputusan peradilan kepada kesepakatan saksi tanpa hakim.'
      ],
      correctIndex: 1,
      explanation:
        'Imam Abu Hanifah membolehkan wanita menjadi hakim pada perkara di mana kesaksian wanita berlaku (seperti harta/perdata), tetapi mengecualikan perkara hudud dan qishas.'
    },
    {
      id: 'fik-q2',
      type: 'mcq',
      points: 10,
      kisiCode: 'FIK-02',
      question:
        'Apabila penggugat (mudda\'i) mengajukan gugatan ke pengadilan Islam tetapi sama sekali tidak mampu menghadirkan alat bukti (bayyinah), prosedur hukum yang dilakukan hakim sesuai asas praduga tidak bersalah adalah...',
      options: [
        'Langsung menghukum tergugat berdasarkan keyakinan pribadi hakim.',
        'Menolak gugatan dan meminta penggugat membayar diyat.',
        'Meminta tergugat (mudda\'a \'alaih) mengucapkan sumpah (yamin) bahwa ia tidak bersalah.',
        'Memaksa saksi keluarga penggugat untuk bersumpah.',
        'Mengubah status perkara menjadi hukuman ta\'zir otomatis.'
      ],
      correctIndex: 2,
      explanation:
        'Sesuai kaidah hadis: "Al-bayyinatu \'alal mudda\'i wal yaminu \'ala man ankara" (bukti bagi penggugat, dan sumpah bagi yang mengingkari/tergugat).'
    },
    {
      id: 'fik-q3',
      type: 'mcq',
      points: 10,
      kisiCode: 'FIK-04',
      question:
        'Seseorang berniat hanya memberi pelajaran kepada temannya dengan memukul memakai sandal tipis, tetapi temannya terjatuh dan meninggal dunia. Dalam hukum jinayah Islam, kasus ini diklasifikasikan sebagai...',
      options: [
        'Pembunuhan disengaja (Qatl al-\'Amd)',
        'Pembunuhan seperti sengaja (Syibhul \'Amd)',
        'Pembunuhan tersalah (Khata\')',
        'Hirabah',
        'Ta\'zir ringan'
      ],
      correctIndex: 1,
      explanation:
        'Ada kesengajaan memukul/melukai, namun alat yang dipakai tidak lazim mematikan sehingga disebut Syibhul \'Amd (seperti sengaja).'
    },
    {
      id: 'fik-q4',
      type: 'mcq',
      points: 10,
      kisiCode: 'FIK-05',
      question:
        'Seorang pelaku tindak pidana memotong kedua tangan korban secara sengaja, namun keluarga korban memaafkan qishas dan menuntut diyat. Besaran diyat yang wajib dibayarkan adalah...',
      options: [
        '25 ekor unta',
        '35 ekor unta',
        '50 ekor unta',
        '100 ekor unta (diyat kamilah)',
        '200 ekor unta'
      ],
      correctIndex: 3,
      explanation:
        'Menghilangkan fungsi kedua organ yang berpasangan di tubuh manusia (seperti kedua tangan, kedua mata, atau kedua kaki) mewajibkan diyat penuh sebesar 100 ekor unta.'
    },
    {
      id: 'fik-q5',
      type: 'mcq',
      points: 10,
      kisiCode: 'FIK-09',
      question:
        'Berdasarkan QS Al-Maidah ayat 33 tentang perampokan (hirabah), apabila perampok mengambil harta sekaligus membunuh korbannya, maka hukuman had yang ditetapkan adalah...',
      options: [
        'Dihukum jilid 80 kali dan dipenjara',
        'Dipaksa mengembalikan harta tanpa sanksi badan',
        'Dihukum mati dan disalib',
        'Dipotong satu tangan saja',
        'Diasingkan ke luar daerah selama 1 tahun'
      ],
      correctIndex: 2,
      explanation:
        'Dalam tafsir fikih atas QS Al-Maidah: 33, perampok yang membunuh sekaligus mengambil harta dikenai sanksi paling berat, yaitu dihukum mati dan disalib.'
    },
    {
      id: 'fik-q6',
      type: 'mcq',
      points: 10,
      kisiCode: 'FIK-10',
      question:
        'Setelah pasukan pemerintah berhasil menumpas pemberontakan kaum bughat dan mereka kembali tunduk, bagaimana ketentuan terhadap harta benda milik kaum bughat yang sempat tertinggal?',
      options: [
        'Dibagi sebagai ghanimah (harta rampasan perang) untuk pasukan pemerintah.',
        'Diserahkan seluruhnya kepada kas negara secara permanen.',
        'Wajib dikembalikan kepada kaum bughat karena mereka tetap berstatus muslim.',
        'Dimusnahkan agar tidak memicu pemberontakan ulang.',
        'Diberikan kepada saksi persidangan.'
      ],
      correctIndex: 2,
      explanation:
        'Kaum bughat tetap muslim sehingga harta mereka bukan ghanimah dan wajib dikembalikan setelah peperangan usai.'
    },
    {
      id: 'fik-q7',
      type: 'tf',
      points: 10,
      kisiCode: 'FIK-06',
      question:
        'PERNYATAAN BENAR / SALAH: Hukuman bagi pelaku zina ghairu muhshan (belum pernah menikah) adalah dicambuk/jilid sebanyak 100 kali dan diasingkan selama satu tahun.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. Sesuai QS An-Nur ayat 2 dan hadis Nabi, pelaku zina ghairu muhshan dikenai dera 100 kali serta taghrib (pengasingan) 1 tahun.'
    },
    {
      id: 'fik-q8',
      type: 'tf',
      points: 10,
      kisiCode: 'FIK-10',
      question:
        'PERNYATAAN BENAR / SALAH: Dalam etika memerangi kaum bughat, pasukan pemerintah diperbolehkan membunuh tawanan bughat dan mengejar pasukan bughat yang sudah melarikan diri dari medan perang.',
      options: ['Benar', 'Salah'],
      correctIndex: 1,
      explanation:
        'Salah. Tujuan memerangi bughat hanyalah mengembalikan mereka pada ketaatan, bukan membinasakan; sehingga tawanan, korban luka, dan yang melarikan diri dilarang dibunuh.'
    }
  ],
  tips: [
    'Bedakan istilah persidangan: Mudda\'i (penggugat), Mudda\'a \'Alaih (tergugat), Mudda\'a Bih (perkara), dan Qadhi (hakim).',
    'Kunci membedakan 3 jenis pembunuhan ada pada NIAT dan ALAT yang digunakan pelaku.',
    'Hafalkan pembagian sanksi Hirabah (QS Al-Maidah: 33) sesuai tingkat kejahatan: ambil harta vs membunuh vs keduanya.',
    'Pada materi Bughat, prinsip utamanya adalah rekonsiliasi: dialog dulu, tidak boleh membunuh tawanan, dan harta wajib dikembalikan.'
  ]
};
