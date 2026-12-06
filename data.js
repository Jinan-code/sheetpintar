/* Data materi dan latihan SheetPintar.
   Empat topik: Logika, Flowchart, Tipe Data, Variabel.
   Setiap topik memiliki 4 soal pilihan ganda. */

const TOPICS = [
  {
    id: 'logika',
    name: 'Logika',
    short: 'Kondisi, perbandingan, dan keputusan',
    intro:
      'Logika membantu program menentukan keputusan. Sebuah kondisi selalu bernilai TRUE atau FALSE, dan hasil itulah yang menentukan langkah berikutnya.',
    points: [
      {
        title: 'Kondisi bernilai TRUE atau FALSE',
        text: 'Contoh: 80 >= 75 bernilai TRUE, sedangkan 70 >= 75 bernilai FALSE. Hasil kondisi dipakai untuk memilih jalur program.',
      },
      {
        title: 'Operator perbandingan',
        text: '== (sama dengan), != (tidak sama), > (lebih dari), < (kurang dari), >= (lebih dari atau sama dengan), <= (kurang dari atau sama dengan). Gunakan == untuk membandingkan, bukan =.',
      },
      {
        title: 'Operator logika',
        text: 'AND bernilai TRUE hanya jika kedua kondisi TRUE. OR bernilai TRUE jika salah satu kondisi TRUE. NOT membalik nilai TRUE menjadi FALSE dan sebaliknya.',
      },
      {
        title: 'Perhatikan batas',
        text: '> 75 dan >= 75 berbeda untuk nilai 75. Nilai 75 tidak memenuhi > 75, tetapi memenuhi >= 75. Baca tanda perbandingan dengan teliti.',
      },
    ],
    example: {
      title: 'Contoh: menentukan kelulusan',
      steps: [
        'nilai = 80',
        'Syarat lulus: nilai >= 75',
        'Periksa: 80 >= 75 menghasilkan TRUE',
        'Karena kondisi TRUE, tampilkan "Lulus"',
      ],
      table: {
        caption: 'Hasil kondisi untuk beberapa nilai',
        headers: ['Nilai', 'Kondisi nilai >= 75', 'Keputusan'],
        rows: [
          ['70', 'FALSE', 'Tidak lulus'],
          ['75', 'TRUE', 'Lulus'],
          ['80', 'TRUE', 'Lulus'],
        ],
      },
      note: 'Nilai 75 tetap lulus karena tanda >= mengizinkan nilai yang sama dengan batas.',
    },
    mistakes: [
      'Menggunakan = (memberi nilai) ketika bermaksud membandingkan. Gunakan ==.',
      'Menganggap nilai 75 tidak lulus padahal syaratnya >= 75.',
      'Membaca AND seperti OR: AND menuntut kedua kondisi TRUE.',
      'Menganggap hasil kondisi berupa angka, padahal hasilnya TRUE atau FALSE.',
    ],
    questions: [
      {
        id: 'logika-1',
        text: 'nilai = 80. Syarat lulus adalah nilai >= 75. Keputusan yang dihasilkan adalah ...',
        options: [
          { key: 'A', text: '"Lulus"' },
          { key: 'B', text: '"Tidak lulus"' },
          { key: 'C', text: 'Error karena nilai terlalu besar' },
          { key: 'D', text: 'Lulus hanya jika nilai = 75' },
        ],
        answer: 'A',
        explanation:
          '80 >= 75 bernilai TRUE, sehingga cabang "Lulus" yang dijalankan. Nilai 80 memenuhi syarat minimal 75.',
      },
      {
        id: 'logika-2',
        text: 'umur = 17. Kondisi umur >= 17 bernilai ...',
        options: [
          { key: 'A', text: 'TRUE' },
          { key: 'B', text: 'FALSE' },
          { key: 'C', text: '17' },
          { key: 'D', text: 'Tidak dapat ditentukan' },
        ],
        answer: 'A',
        explanation:
          '17 >= 17 bernilai TRUE karena tanda >= mengizinkan nilai yang sama dengan batas. Jika syaratnya umur > 17, hasilnya baru FALSE.',
      },
      {
        id: 'logika-3',
        text: 'Kondisi (x > 5) AND (x < 10) bernilai TRUE jika x = ...',
        options: [
          { key: 'A', text: '4' },
          { key: 'B', text: '5' },
          { key: 'C', text: '8' },
          { key: 'D', text: '12' },
        ],
        answer: 'C',
        explanation:
          'Untuk x = 8, kedua kondisi TRUE: 8 > 5 dan 8 < 10. Untuk x = 5, kondisi pertama FALSE. Untuk x = 12, kondisi kedua FALSE. AND menuntut keduanya TRUE.',
      },
      {
        id: 'logika-4',
        text: 'stok = 0. Jika kondisi yang diperiksa adalah stok > 0, hasilnya ...',
        options: [
          { key: 'A', text: 'FALSE, artinya stok habis' },
          { key: 'B', text: 'TRUE, artinya stok tersedia' },
          { key: 'C', text: 'FALSE, artinya stok penuh' },
          { key: 'D', text: 'TRUE, artinya stok negatif' },
        ],
        answer: 'A',
        explanation:
          '0 > 0 bernilai FALSE, artinya tidak ada stok tersisa. Perhatikan bahwa stok >= 0 akan bernilai TRUE untuk kasus ini, sehingga pemilihan tanda perbandingan penting.',
      },
    ],
  },

  {
    id: 'flowchart',
    name: 'Flowchart',
    short: 'Simbol, urutan langkah, dan percabangan',
    intro:
      'Flowchart menggambarkan urutan langkah dan percabangan program dalam bentuk visual. Setiap simbol memiliki fungsi, dan panah menunjukkan arah alur.',
    points: [
      {
        title: 'Simbol memiliki fungsi khusus',
        text: 'Oval (terminator) untuk mulai/selesai, persegi panjang untuk proses, jajar genjang untuk input/output, belah ketupat untuk keputusan, dan panah untuk arah alur.',
      },
      {
        title: 'Keputusan selalu bercabang',
        text: 'Simbol belah ketupat menghasilkan cabang, umumnya berlabel Ya dan Tidak. Kedua cabang harus jelas menuju langkah yang berbeda.',
      },
      {
        title: 'Alur dibaca mengikuti panah',
        text: 'Umumnya dari atas ke bawah, tetapi arah tetap mengikuti panah. Setiap jalur sebaiknya berakhir pada simbol Selesai.',
      },
      {
        title: 'Urutan logis: input, proses, output',
        text: 'Data diterima terlebih dahulu, diolah, lalu ditampilkan. Menampilkan hasil sebelum menghitungnya adalah urutan yang keliru.',
      },
    ],
    flowchart: true,
    example: {
      title: 'Contoh: membaca flowchart kelulusan',
      steps: [
        'Alur dimulai dari simbol Mulai.',
        'Sistem menerima nilai melalui simbol input.',
        'Belah ketupat memeriksa: nilai >= 75?',
        'Jika Ya, tampilkan "Lulus". Jika Tidak, tampilkan "Belum lulus".',
        'Kedua cabang bertemu kembali dan berakhir di Selesai.',
      ],
      table: {
        caption: 'Fungsi simbol flowchart',
        headers: ['Simbol', 'Bentuk', 'Fungsi'],
        rows: [
          ['Terminator', 'Oval / kapsul', 'Mulai atau selesai'],
          ['Proses', 'Persegi panjang', 'Langkah perhitungan atau aksi'],
          ['Input/Output', 'Jajar genjang', 'Menerima atau menampilkan data'],
          ['Keputusan', 'Belah ketupat', 'Percabangan Ya/Tidak'],
          ['Garis alur', 'Panah', 'Arah langkah berikutnya'],
        ],
      },
    },
    mistakes: [
      'Menggunakan simbol proses untuk keputusan, padahal keputusan memakai belah ketupat.',
      'Membuat cabang Ya/Tidak tanpa label atau keduanya menuju langkah yang sama tanpa alasan.',
      'Lupa menarik panah sehingga alur tidak jelas arahnya.',
      'Menampilkan hasil sebelum proses perhitungan dilakukan.',
    ],
    questions: [
      {
        id: 'flowchart-1',
        text: 'Simbol belah ketupat pada flowchart digunakan untuk ...',
        options: [
          { key: 'A', text: 'Keputusan (percabangan)' },
          { key: 'B', text: 'Proses perhitungan' },
          { key: 'C', text: 'Input atau output' },
          { key: 'D', text: 'Mulai atau selesai' },
        ],
        answer: 'A',
        explanation:
          'Belah ketupat menandai keputusan, misalnya "nilai >= 75?", dengan cabang Ya dan Tidak.',
      },
      {
        id: 'flowchart-2',
        text: 'Pada flowchart cek kelulusan, cabang "Ya" dari keputusan nilai >= 75 menuju ke ...',
        options: [
          { key: 'A', text: 'Menampilkan "Lulus"' },
          { key: 'B', text: 'Menampilkan "Belum lulus"' },
          { key: 'C', text: 'Simbol Mulai' },
          { key: 'D', text: 'Simbol Input nilai' },
        ],
        answer: 'A',
        explanation:
          'Cabang Ya berarti kondisi terpenuhi (nilai memenuhi batas), sehingga hasil yang ditampilkan adalah "Lulus".',
      },
      {
        id: 'flowchart-3',
        text: 'Simbol jajar genjang (parallelogram) pada flowchart menunjukkan ...',
        options: [
          { key: 'A', text: 'Input atau output' },
          { key: 'B', text: 'Keputusan' },
          { key: 'C', text: 'Proses' },
          { key: 'D', text: 'Mulai atau selesai' },
        ],
        answer: 'A',
        explanation:
          'Jajar genjang dipakai untuk menerima data (input) atau menampilkan hasil (output).',
      },
      {
        id: 'flowchart-4',
        text: 'Urutan yang benar untuk flowchart menghitung luas persegi panjang adalah ...',
        options: [
          {
            key: 'A',
            text: 'Mulai -> Input panjang, lebar -> luas = panjang x lebar -> Tampilkan luas -> Selesai',
          },
          {
            key: 'B',
            text: 'Mulai -> Tampilkan luas -> luas = panjang x lebar -> Input panjang, lebar -> Selesai',
          },
          { key: 'C', text: 'Input panjang, lebar -> Mulai -> Selesai -> luas = panjang x lebar' },
          { key: 'D', text: 'Mulai -> luas = panjang x lebar -> Selesai -> Input panjang, lebar' },
        ],
        answer: 'A',
        explanation:
          'Data harus diterima sebelum dihitung, hasil dihitung sebelum ditampilkan, lalu alur diakhiri dengan Selesai.',
      },
    ],
  },

  {
    id: 'tipe-data',
    name: 'Tipe Data',
    short: 'Integer, Real, String, dan Boolean',
    intro:
      'Tipe data menjelaskan bentuk nilai yang ditangani program. Memilih tipe yang tepat membantu program mengolah dan menampilkan data dengan benar.',
    points: [
      {
        title: 'Integer',
        text: 'Bilangan bulat, misalnya 25, -3, atau 0. Cocok untuk jumlah siswa, umur, atau banyak barang.',
      },
      {
        title: 'Real (Float)',
        text: 'Bilangan desimal, misalnya 3.75 atau 0.5. Cocok untuk hasil pembagian, ukuran, atau harga pecahan.',
      },
      {
        title: 'String',
        text: 'Teks, ditulis dalam tanda kutip, misalnya "Sari" atau "123". Nama, alamat, dan kode huruf biasanya String.',
      },
      {
        title: 'Boolean',
        text: 'Hanya TRUE atau FALSE. Dipakai untuk menyimpan hasil kondisi, misalnya "sudahMembayar".',
      },
    ],
    example: {
      title: 'Contoh: menentukan tipe data nilai',
      steps: [
        'Lihat bentuk nilainya: angka bulat, angka desimal, teks, atau TRUE/FALSE.',
        'Periksa tanda kutip: "2026" adalah teks, sedangkan 2026 adalah angka.',
        'Pilih tipe yang paling menjelaskan isi data.',
      ],
      table: {
        caption: 'Contoh nilai dan tipe datanya',
        headers: ['Nilai', 'Tipe data', 'Alasan'],
        rows: [
          ['25', 'Integer', 'Bilangan bulat'],
          ['3.75', 'Real (Float)', 'Bilangan desimal'],
          ['"Sari"', 'String', 'Teks, diapit tanda kutip'],
          ['TRUE', 'Boolean', 'Nilai logika'],
          ['"2026"', 'String', 'Angka tetapi diapit tanda kutip'],
        ],
      },
      note: 'Nilai 123 berbeda dengan "123". Tanda kutip membuat nilainya menjadi teks.',
    },
    mistakes: [
      'Menganggap "123" sebagai angka, padahal tanda kutip membuatnya teks (String).',
      'Memakai Integer untuk menyimpan hasil desimal seperti 3.75.',
      'Menyimpan nama siswa sebagai angka atau Boolean.',
      'Mencampur angka dan teks dalam perhitungan tanpa mengubah tipenya terlebih dahulu.',
    ],
    questions: [
      {
        id: 'tipe-data-1',
        text: 'Nama siswa "Sari" paling sesuai disimpan sebagai tipe data ...',
        options: [
          { key: 'A', text: 'Integer' },
          { key: 'B', text: 'String' },
          { key: 'C', text: 'Boolean' },
          { key: 'D', text: 'Real' },
        ],
        answer: 'B',
        explanation:
          'Nama adalah teks, sehingga disimpan sebagai String dan biasanya diapit tanda kutip.',
      },
      {
        id: 'tipe-data-2',
        text: 'Hasil pembagian 7,5 : 2 = 3.75. Tipe data yang paling sesuai adalah ...',
        options: [
          { key: 'A', text: 'Integer' },
          { key: 'B', text: 'String' },
          { key: 'C', text: 'Boolean' },
          { key: 'D', text: 'Real (Float)' },
        ],
        answer: 'D',
        explanation:
          '3.75 adalah bilangan desimal, sehingga paling sesuai disimpan sebagai Real (Float), bukan Integer.',
      },
      {
        id: 'tipe-data-3',
        text: 'Variabel "sudahMembayar" berisi TRUE atau FALSE. Tipe datanya adalah ...',
        options: [
          { key: 'A', text: 'Boolean' },
          { key: 'B', text: 'Integer' },
          { key: 'C', text: 'String' },
          { key: 'D', text: 'Real' },
        ],
        answer: 'A',
        explanation: 'Nilai TRUE/FALSE adalah nilai logika, sehingga tipe datanya Boolean.',
      },
      {
        id: 'tipe-data-4',
        text: 'Manakah nilai yang bertipe Integer?',
        options: [
          { key: 'A', text: '"42"' },
          { key: 'B', text: '42' },
          { key: 'C', text: '4.2' },
          { key: 'D', text: '"empat puluh dua"' },
        ],
        answer: 'B',
        explanation:
          '42 adalah bilangan bulat tanpa tanda kutip. "42" bertanda kutip adalah String, sedangkan 4.2 adalah Real.',
      },
    ],
  },

  {
    id: 'variabel',
    name: 'Variabel',
    short: 'Menyimpan, memberi nilai, dan menggunakannya',
    intro:
      'Variabel memberi nama pada tempat penyimpanan nilai. Dengan nama yang jelas, program lebih mudah dibaca dan nilainya dapat dipakai kembali.',
    points: [
      {
        title: 'Variabel menyimpan nilai',
        text: 'Contoh: nilai = 80. Nilai 80 disimpan dengan nama nilai dan dapat dipakai lagi kapan saja.',
      },
      {
        title: 'Assignment memakai tanda =',
        text: 'Tanda = berarti "simpan nilai di kanan ke variabel di kiri", bukan "sama dengan". Perbandingan memakai ==.',
      },
      {
        title: 'Variabel dapat dihitung',
        text: 'total = harga * jumlah mengambil nilai dari variabel lain, menghitungnya, lalu menyimpan hasilnya.',
      },
      {
        title: 'Nama sebaiknya menjelaskan isi',
        text: 'nilaiUlangan lebih mudah dipahami daripada x atau data. Nilai variabel juga dapat berubah selama program berjalan.',
      },
    ],
    example: {
      title: 'Contoh: menghitung total belanja',
      steps: [
        'harga = 5000',
        'jumlah = 3',
        'total = harga * jumlah',
        'total berisi 5000 * 3 = 15000',
        'Tampilkan total -> 15000',
      ],
      table: {
        caption: 'Isi variabel setelah setiap langkah',
        headers: ['Langkah', 'harga', 'jumlah', 'total'],
        rows: [
          ['Awal', '-', '-', '-'],
          ['Setelah harga = 5000', '5000', '-', '-'],
          ['Setelah jumlah = 3', '5000', '3', '-'],
          ['Setelah total = harga * jumlah', '5000', '3', '15000'],
        ],
      },
      note: 'Perhatikan bahwa x = x + 5 bukan persamaan matematika yang mustahil, melainkan "ambil nilai lama, tambah 5, simpan kembali".',
    },
    mistakes: [
      'Menganggap variabel sebagai teks tetap yang tidak dapat berubah.',
      'Memakai nama tidak jelas (a, b, data) sehingga maksud program sulit dibaca.',
      'Memakai variabel sebelum diberi nilai.',
      'Mengira x = x + 5 salah secara matematika, padahal itu proses memperbarui nilai.',
    ],
    questions: [
      {
        id: 'variabel-1',
        text: 'harga = 5000; jumlah = 3; total = harga * jumlah. Nilai total adalah ...',
        options: [
          { key: 'A', text: '8000' },
          { key: 'B', text: '15000' },
          { key: 'C', text: '5003' },
          { key: 'D', text: '53' },
        ],
        answer: 'B',
        explanation:
          'total = 5000 * 3 = 15000. Variabel harga dan jumlah diambil nilainya, lalu dikalikan.',
      },
      {
        id: 'variabel-2',
        text: 'Nama variabel yang paling jelas untuk menyimpan nilai ulangan siswa adalah ...',
        options: [
          { key: 'A', text: 'x' },
          { key: 'B', text: 'nilaiUlangan' },
          { key: 'C', text: 'data' },
          { key: 'D', text: 'abc' },
        ],
        answer: 'B',
        explanation:
          'Nama variabel sebaiknya menjelaskan isi. nilaiUlangan lebih mudah dibaca daripada x, data, atau abc.',
      },
      {
        id: 'variabel-3',
        text: 'Perhatikan: x = 10; x = x + 5. Nilai x setelah kedua baris dijalankan adalah ...',
        options: [
          { key: 'A', text: '5' },
          { key: 'B', text: '10' },
          { key: 'C', text: '15' },
          { key: 'D', text: '105' },
        ],
        answer: 'C',
        explanation:
          'Baris kedua mengambil nilai x yang lama (10), menambah 5, lalu menyimpan hasilnya (15) kembali ke x.',
      },
      {
        id: 'variabel-4',
        text: 'Fungsi utama variabel dalam program adalah ...',
        options: [
          { key: 'A', text: 'Menyimpan nilai agar dapat dipakai kembali' },
          { key: 'B', text: 'Menghapus kesalahan program secara otomatis' },
          { key: 'C', text: 'Membuat grafik tampilan otomatis' },
          { key: 'D', text: 'Mengganti semua simbol flowchart' },
        ],
        answer: 'A',
        explanation:
          'Variabel menyimpan nilai dengan sebuah nama sehingga nilai tersebut dapat dibaca, dihitung, dan diperbarui kembali.',
      },
    ],
  },
];
