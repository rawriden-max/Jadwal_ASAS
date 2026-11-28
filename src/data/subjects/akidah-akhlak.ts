import { ALL_CLASSES, SubjectData } from '../../types';

export const akidahAkhlakSubject: SubjectData = {
  slug: 'akidah-akhlak',
  name: 'Akidah Akhlak',
  shortName: 'Akidah',
  category: 'pai',
  classes: ALL_CLASSES,
  iconName: 'HeartHandshake',
  sourceNote: 'Kisi-kisi berasal dari berkas Bu Idawati (mencakup akhlak tercela, birrul walidain, adab guru, riyadah & penyucian jiwa, serta kisah Ashabul Kahfi). Perhatikan kemungkinan penyesuaian oleh guru kelasmu.',
  kisiKisi: [
    {
      id: 'aki-k1',
      code: 'AKI-01',
      topic: 'Hubbud Dunia & Hubbusy Syahawat',
      indicator: 'Menjelaskan pengertian, bahaya, makna hadis cinta dunia sebagai pangkal kejahatan, serta cara mengendalikan syahwat duniawi.'
    },
    {
      id: 'aki-k2',
      code: 'AKI-02',
      topic: 'Hasad, Ujub, Sombong & Ananiah',
      indicator: 'Membedakan pengertian dan dampak sosial sifat hasad (iri dengki), ujub (kagum diri), sombong (takabbur), dan ananiah (egois) beserta cara menghindarinya.'
    },
    {
      id: 'aki-k3',
      code: 'AKI-03',
      topic: 'Licik, Tamak & Qana\'ah',
      indicator: 'Mengidentifikasi ciri dan akibat sifat licik dan tamak (serakah) serta memahami qana\'ah sebagai lawan sifat tamak.'
    },
    {
      id: 'aki-k4',
      code: 'AKI-04',
      topic: 'Zalim & Diskriminasi',
      indicator: 'Menjelaskan pengertian, dalil larangan, contoh perilaku zalim (termasuk pemimpin tidak adil/perusakan fasilitas umum) serta diskriminasi.'
    },
    {
      id: 'aki-k5',
      code: 'AKI-05',
      topic: 'Birrul Walidain (Berbakti kepada Orang Tua)',
      indicator: 'Menjelaskan kandungan QS Luqman: 14 (masa penyapihan 2 tahun), larangan berkata kasar ("ah"), kisah Alqamah, batas ketaatan, dan sikap pada orang tua beda agama/lansia.'
    },
    {
      id: 'aki-k6',
      code: 'AKI-06',
      topic: 'Adab Menghormati Guru',
      indicator: 'Menentukan adab saat guru berbicara, cara menasihati/menegur santun, sikap terhadap tugas sulit, dan penghormatan di luar sekolah.'
    },
    {
      id: 'aki-k7',
      code: 'AKI-07',
      topic: 'Riyadah, Mujahadah an-Nafs & Munajat',
      indicator: 'Menjelaskan tujuan latihan jiwa (riyadah) dan mujahadah an-nafs sebagai perjuangan lebih berat daripada melawan musuh fisik dalam membentengi hawa nafsu.'
    },
    {
      id: 'aki-k8',
      code: 'AKI-08',
      topic: 'Tazkiyatun Nafs: Takhalli, Tahalli & Tajalli',
      indicator: 'Menjelaskan tiga tahapan penyucian jiwa: mengosongkan diri dari akhlak tercela (takhalli), menghiasi akhlak terpuji (tahalli), dan tersingkapnya cahaya ilahi (tajalli).'
    },
    {
      id: 'aki-k9',
      code: 'AKI-09',
      topic: 'Nilai Keimanan Kisah Ashabul Kahfi',
      indicator: 'Menjelaskan kondisi gua, hakikat kisah Al-Qur\'an, keteguhan istiqamah menjaga tauhid, serta tanda kebesaran Allah dalam kisah Ashabul Kahfi.'
    },
    {
      id: 'aki-k10',
      code: 'AKI-10',
      topic: 'Tauhid, Tawakal, Ikhtiar & QS Al-\'Ankabut: 60',
      indicator: 'Menghubungkan tauhid dengan kebahagiaan dunia-akhirat serta implementasi tawakal dan ikhtiar terhadap rezeki (QS Al-\'Ankabut: 60).'
    }
  ],
  chapters: [
    {
      id: 'aki-bab-01',
      code: 'BAB-01',
      title: 'Penyakit Hati, Zalim & Diskriminasi',
      summary: 'Pemetaan akhlak tercela (hubbud dunia, hasad, ujub, sombong, licik, tamak, ananiah, zalim, diskriminasi) dan penawarnya.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: 7 Penyakit Hati & Lawan Terpujinya',
          content:
            'Hadis Nabi menegaskan "Hubbud dunia ra\'su kulli khati\'ah" (cinta dunia secara berlebihan adalah pangkal segala kesalahan). Untuk menyembuhkannya dibutuhkan latihan jiwa dan qana\'ah.',
          points: [
            'Hasad: Merasa tidak senang melihat nikmat orang lain dan berharap nikmat itu hilang.',
            'Ujub vs Sombong: Ujub adalah membanggakan diri sendiri secara batin, sedangkan sombong (takabbur) menolak kebenaran dan merendahkan orang lain.',
            'Ananiah: Sifat egois yang hanya mementingkan diri sendiri tanpa peduli hak orang lain.',
            'Tamak & Licik: Serakah menumpuk harta tanpa batas (lawannya Qana\'ah, yaitu rela dan merasa cukup atas pemberian Allah) serta suka menipu dengan tipu muslihat.',
            'Zalim & Diskriminasi: Meletakkan sesuatu tidak pada tempatnya/aniaya dan memperlakukan orang secara tidak adil berdasarkan status, fisik, atau suku.'
          ]
        }
      ]
    },
    {
      id: 'aki-bab-02',
      code: 'BAB-02',
      title: 'Birrul Walidain, Adab kepada Guru & Penyucian Jiwa',
      summary: 'Kandungan QS Luqman: 14, kisah Alqamah, batas ketaatan, etika murid ke guru, serta tahapan takhalli-tahalli-tajalli.',
      blocks: [
        {
          type: 'concept',
          title: 'Birrul Walidain & Batas Ketaatan',
          content:
            'QS Luqman ayat 14 mengingatkan pengorbanan ibu yang mengandung dalam keadaan lemah bertambah lemah dan masa penyapihannya selama dua tahun. Al-Qur\'an melarang sekadar berkata "ah" (uff) kepada orang tua.',
          points: [
            'Kisah Alqamah: Menunjukkan bahwa kemurkaan ibu dapat menghalangi kemudahan lisan mengucap syahadat menjelang wafat hingga sang ibu memaafkannya.',
            'Batas ketaatan: Wajib berbakti dan berbuat baik kepada orang tua meskipun berbeda agama dalam urusan dunia, namun dilarang menaati perintah syirik/maksiat kepada Allah.',
            'Adab kepada guru: Menyimak saat guru bicara, menegur kekeliruan secara sopan empat mata, tekun mengerjakan tugas sulit, dan tetap hormat meski di luar sekolah.'
          ]
        },
        {
          type: 'cause-effect',
          title: 'Tahapan Tazkiyatun Nafs & Riyadah',
          content: 'Mujahadah an-nafs (jihad melawan hawa nafsu) adalah perjuangan batin terbesar:',
          points: [
            '1. Takhalli -> Mengosongkan/membersihkan hati dari sifat tercela (hasad, ujub, riya, tamak).',
            '2. Tahalli -> Mengisi dan menghiasi hati dengan akhlak terpuji (sabar, ikhlas, qana\'ah, tawakal).',
            '3. Tajalli -> Tersingkapnya ketenangan batin dan kedekatan cahaya makrifat kepada Allah.'
          ]
        }
      ]
    },
    {
      id: 'aki-bab-03',
      code: 'BAB-03',
      title: 'Keteladanan Ashabul Kahfi, Tauhid & Tawakal',
      summary: 'Nilai istiqamah iman para pemuda Ashabul Kahfi di gua, kekuasaan Allah, serta ikhtiar dan tawakal mencari rezeki.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti: Ashabul Kahfi & QS Al-\'Ankabut: 60',
          content:
            'Kisah Ashabul Kahfi (bukan dongeng, melainkan peristiwa nyata sejarah keimanan dalam Al-Qur\'an) menceritakan tujuh pemuda yang mengasingkan diri ke dalam gua demi mempertahankan akidah tauhid dari raja diktator Diqyanus.',
          points: [
            'Allah menidurkan mereka selama 309 tahun Qamariyah di dalam gua yang menghadap ke utara/terlindung sinar matahari langsung sebagai bukti kekuasaan Allah membangkitkan manusia.',
            'QS Al-\'Ankabut ayat 60 mengajarkan bahwa Allah menjamin rezeki seluruh makhluk (seperti burung yang tidak membawa bekal); tugas manusia adalah berikhtiar maksimal lalu bertawakal.'
          ]
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'aki-q1',
      type: 'mcq',
      points: 10,
      kisiCode: 'AKI-01',
      question:
        'Makna hadis yang menyatakan "Hubbud dunia ra\'su kulli khati\'ah" berkaitan dengan bahaya cinta dunia yang berlebihan adalah...',
      options: [
        'Mencintai harta membuat seseorang otomatis diasingkan masyarakat.',
        'Cinta dunia secara berlebihan menjadi pangkal/sumber dari berbagai perbuatan dosa dan kejahatan.',
        'Umat Islam dilarang bekerja keras untuk meraih kesejahteraan ekonomi.',
        'Kekayaan dunia selalu menghalangi seseorang masuk masjid.',
        'Harta benda hanya diperuntukkan bagi pemimpin negara.'
      ],
      correctIndex: 1,
      explanation:
        'Hubbud dunia yang berlebihan mendorong seseorang menghalalkan segala cara (tamak, licik, zalim) sehingga disebut pangkal segala kejahatan.'
    },
    {
      id: 'aki-q2',
      type: 'mcq',
      points: 10,
      kisiCode: 'AKI-03',
      question:
        'Sifat merasa cukup, rela menerima, dan bersyukur atas bagian rezeki dari Allah setelah berusaha semaksimal mungkin sebagai penawar sifat tamak disebut...',
      options: ['Ananiah', 'Ujub', 'Qana\'ah', 'Takhalli', 'Hasad'],
      correctIndex: 2,
      explanation:
        'Qana\'ah adalah sikap rela dan merasa cukup atas pemberian Allah, sehingga hati terbebas dari sifat tamak dan serakah.'
    },
    {
      id: 'aki-q3',
      type: 'mcq',
      points: 10,
      kisiCode: 'AKI-05',
      question:
        'Berdasarkan kandungan QS Luqman ayat 14, berapakah masa penyapihan anak oleh ibunya yang disebutkan secara tegas dalam ayat tersebut?',
      options: ['6 bulan', '1 tahun', '18 bulan', '2 tahun', '3 tahun'],
      correctIndex: 3,
      explanation:
        'Dalam QS Luqman ayat 14 tertulis "wa fishaluhu fi \'amaini", yang artinya masa penyapihannya adalah dalam dua tahun.'
    },
    {
      id: 'aki-q4',
      type: 'mcq',
      points: 10,
      kisiCode: 'AKI-05',
      question:
        'Apabila orang tua yang berbeda agama mengajak atau memerintahkan anaknya berbuat kemusyrikan, sikap seorang anak muslim yang sesuai ajaran Al-Qur\'an adalah...',
      options: [
        'Tetap menaati perintah tersebut demi menjaga perasaan orang tua.',
        'Memutus tali silaturahmi dan meninggalkan rumah tanpa berpamitan.',
        'Menolak ajakan kemusyrikan dengan cara halus dan tetap bergaul serta berbuat baik dalam urusan dunia.',
        'Membantah dengan kata-kata kasar agar orang tua segera sadar.',
        'Mengabaikan kebutuhan hidup orang tua saat sudah lanjut usia.'
      ],
      correctIndex: 2,
      explanation:
        'Sesuai QS Luqman ayat 15, larangan taat hanya pada perintah maksiat/syirik, sementara bakti dan pergaulan baik (ma\'ruf) di dunia tetap wajib dijaga.'
    },
    {
      id: 'aki-q5',
      type: 'mcq',
      points: 10,
      kisiCode: 'AKI-08',
      question:
        'Dalam tahapan penyucian jiwa (tazkiyatun nafs), proses mengosongkan dan membersihkan diri terlebih dahulu dari segala akhlak tercela disebut...',
      options: ['Tahalli', 'Tajalli', 'Takhalli', 'Munajat', 'Tawakal'],
      correctIndex: 2,
      explanation:
        'Urutan penyucian jiwa: Takhalli (mengosongkan sifat tercela) -> Tahalli (menghiasi dengan sifat terpuji) -> Tajalli (terbukanya cahaya ketuhanan).'
    },
    {
      id: 'aki-q6',
      type: 'mcq',
      points: 10,
      kisiCode: 'AKI-09',
      question:
        'Keteladanan utama yang dapat diambil dari kisah para pemuda Ashabul Kahfi ketika menghadapi tekanan penguasa zalim yang memaksa menyembah berhala adalah...',
      options: [
        'Menyerah pada kondisi agar tetap mendapatkan jabatan istana.',
        'Keteguhan sikap istiqamah dalam mempertahankan akidah tauhid dan tawakal kepada Allah.',
        'Menghindari seluruh kegiatan sosial sepanjang hidup tanpa sebab.',
        'Mengutamakan pengumpulan harta sebelum mengasingkan diri.',
        'Menganggap kisah Al-Qur\'an sekadar cerita hiburan semata.'
      ],
      correctIndex: 1,
      explanation:
        'Pemuda Ashabul Kahfi menunjukkan keteguhan tauhid dan istiqamah dalam menjaga keimanan meski harus meninggalkan kemewahan hidupnya.'
    },
    {
      id: 'aki-q7',
      type: 'tf',
      points: 10,
      kisiCode: 'AKI-07',
      question:
        'PERNYATAAN BENAR / SALAH: Perjuangan melawan hawa nafsu (mujahadah an-nafs) disebut dalam ajaran Islam sebagai perjuangan yang lebih berat daripada menghadapi musuh fisik di medan perang.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. Melawan hawa nafsu merupakan perjuangan batin terus-menerus (jihadun nafs) yang berlangsung sepanjang hidup manusia.'
    },
    {
      id: 'aki-q8',
      type: 'tf',
      points: 10,
      kisiCode: 'AKI-04',
      question:
        'PERNYATAAN BENAR / SALAH: Mengucilkan teman yang memiliki keterbatasan fisik atau merusak fasilitas umum sekolah termasuk ke dalam bentuk perilaku zalim dan diskriminatif yang dilarang Islam.',
      options: ['Benar', 'Salah'],
      correctIndex: 0,
      explanation:
        'Benar. Mengucilkan orang karena fisik adalah diskriminasi, dan merusak hak publik/fasilitas umum adalah bentuk kezaliman sosial.'
    }
  ],
  tips: [
    'Bedakan istilah penyucian jiwa dengan huruf awal: TaKHaLLI (Kosongkan/buang buruk), TaHaLLI (Hiasi yang baik), TaJaLLI (Jelas cahaya ilahi).',
    'Hafalkan QS Luqman: 14-15 tentang pengorbanan ibu (penyapihan 2 tahun) dan batas ketaatan kepada orang tua.',
    'Bedakan Ujub (bangga diri dalam hati) vs Sombong/Takabbur (merendahkan orang lain & menolak kebenaran) vs Ananiah (egois).',
    'Pahami kisah Alqamah (bakti ibu) dan Ashabul Kahfi (istiqamah tauhid) karena sering keluar dalam soal studi kasus.'
  ]
};
