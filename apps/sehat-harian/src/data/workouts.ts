export interface Exercise {
  id: string
  name: string
  emoji: string
  how: string
  met: number
  switchSide?: boolean
}

export const EX: Record<string, Exercise> = Object.fromEntries(
  (
    [
      ['jumping-jack', 'Jumping jack', '🤸', 'Lompat sambil membuka kaki selebar bahu dan mengangkat tangan ke atas kepala, lalu kembali rapat.', 8],
      ['step-jack', 'Step jack (tanpa lompat)', '🙆', 'Langkahkan satu kaki ke samping sambil mengangkat kedua tangan, bergantian kanan-kiri. Versi ramah lutut.', 4],
      ['high-knees', 'Lari di tempat angkat lutut', '🏃', 'Lari di tempat dengan lutut diangkat setinggi pinggang. Ayunkan tangan, tetap tegak.', 8],
      ['butt-kick', 'Butt kick', '🏃‍♀️', 'Lari di tempat sambil menendang tumit ke arah bokong.', 7],
      ['squat', 'Squat', '🏋️', 'Kaki selebar bahu, turunkan pinggul seperti duduk sampai paha sejajar lantai. Punggung lurus, lutut searah jari kaki.', 5],
      ['sumo-squat', 'Sumo squat', '🦵', 'Kaki dibuka lebar dengan jari kaki mengarah keluar, turunkan pinggul lurus ke bawah lalu naik.', 5],
      ['jump-squat', 'Jump squat', '⚡', 'Lakukan squat lalu lompat eksplosif ke atas, mendarat lembut dan langsung squat lagi.', 8],
      ['lunges', 'Lunges bergantian', '🚶', 'Langkah maju, turunkan badan hingga kedua lutut membentuk 90°. Dorong kembali dan ganti kaki.', 5],
      ['wall-sit', 'Wall sit', '🧱', 'Sandarkan punggung ke dinding, turunkan badan hingga paha sejajar lantai, tahan.', 4],
      ['glute-bridge', 'Glute bridge', '🌉', 'Berbaring telentang, lutut ditekuk. Angkat pinggul hingga badan lurus dari bahu ke lutut, remas bokong.', 3.5],
      ['donkey-kick', 'Donkey kick', '🐴', 'Posisi merangkak, tendang satu kaki ke atas dengan lutut tertekuk 90°. Ganti sisi di tengah.', 4, true],
      ['calf-raise', 'Jinjit (calf raise)', '🦶', 'Berdiri tegak, angkat tumit setinggi mungkin, tahan sebentar, turunkan perlahan.', 3],
      ['skater', 'Skater jump', '⛸️', 'Lompat ke samping dari satu kaki ke kaki lain seperti pemain ice skating, ayunkan tangan.', 7],
      ['step-up', 'Step-up kursi / tangga', '🪜', 'Naik ke kursi kokoh atau anak tangga dengan satu kaki, lalu turun. Bergantian.', 6],
      ['push-up', 'Push-up', '💪', 'Tangan sedikit lebih lebar dari bahu, badan lurus. Turunkan dada mendekati lantai lalu dorong naik.', 8],
      ['knee-push-up', 'Push-up lutut', '🙌', 'Seperti push-up, tetapi lutut menempel di lantai. Jaga badan lurus dari kepala ke lutut.', 4],
      ['pike-push-up', 'Pike push-up', '🔺', 'Pinggul diangkat tinggi membentuk huruf V terbalik, tekuk siku menurunkan kepala ke lantai.', 6],
      ['triceps-dip', 'Triceps dip di kursi', '🪑', 'Tangan bertumpu di tepi kursi di belakang badan, tekuk siku menurunkan pinggul, dorong naik.', 5],
      ['arm-circle', 'Putar lengan', '🔄', 'Rentangkan tangan ke samping, buat lingkaran kecil ke depan lalu ke belakang.', 2.5],
      ['shadow-boxing', 'Tinju bayangan', '🥊', 'Kuda-kuda ringan, pukul bergantian ke depan dengan cepat. Jaga perut kencang.', 6],
      ['inchworm', 'Inchworm', '🐛', 'Dari berdiri, bungkuk dan jalankan tangan ke depan hingga posisi plank, lalu jalan kembali dan berdiri.', 4],
      ['plank', 'Plank', '📏', 'Bertumpu pada siku dan ujung kaki, badan lurus seperti papan. Kencangkan perut, jangan menahan napas.', 4],
      ['side-plank', 'Side plank', '📐', 'Bertumpu pada satu siku dan sisi kaki, angkat pinggul hingga lurus. Ganti sisi di tengah.', 4, true],
      ['crunch', 'Crunch', '🧘‍♂️', 'Berbaring, lutut ditekuk. Angkat bahu dari lantai dengan otot perut, jangan menarik leher.', 4],
      ['bicycle-crunch', 'Bicycle crunch', '🚴', 'Berbaring, kayuh kaki seperti bersepeda sambil mempertemukan siku dengan lutut seberang.', 5],
      ['leg-raise', 'Angkat kaki', '🦿', 'Berbaring telentang, kaki lurus. Angkat kaki ke atas lalu turunkan perlahan tanpa menyentuh lantai.', 4],
      ['flutter-kick', 'Flutter kick', '🏊', 'Berbaring, angkat kaki sedikit dari lantai dan gerakkan naik-turun bergantian dengan cepat.', 4],
      ['russian-twist', 'Russian twist', '🌀', 'Duduk, condongkan badan ke belakang, angkat kaki bila kuat. Putar badan ke kanan dan kiri.', 5],
      ['mountain-climber', 'Mountain climber', '⛰️', 'Posisi push-up, tarik lutut bergantian ke arah dada dengan cepat.', 8],
      ['burpee', 'Burpee', '🔥', 'Squat, letakkan tangan, lompat ke posisi plank, kembali ke squat, lalu lompat ke atas.', 8],
      ['superman', 'Superman', '🦸', 'Berbaring tengkurap, angkat tangan dan kaki bersamaan dari lantai, tahan sebentar.', 3.5],
      ['neck-roll', 'Putar leher perlahan', '🙂', 'Duduk atau berdiri tegak, putar kepala perlahan setengah lingkaran dari bahu ke bahu.', 2],
      ['cat-cow', 'Cat-cow', '🐈', 'Posisi merangkak. Tarik napas sambil melengkungkan punggung ke bawah, buang napas sambil membulatkan punggung.', 2.3],
      ['child-pose', "Child's pose", '🧎', 'Duduk di atas tumit, bungkukkan badan ke depan, tangan lurus di lantai. Rileks dan bernapas dalam.', 2],
      ['hamstring', 'Peregangan paha belakang', '🙇', 'Duduk kaki lurus, raih ujung kaki perlahan. Tahan tanpa memantul. Ganti sisi di tengah.', 2.3, true],
      ['quad-stretch', 'Peregangan paha depan', '🦩', 'Berdiri, tekuk satu lutut dan pegang pergelangan kaki di belakang. Ganti sisi di tengah.', 2.3, true],
      ['chest-opener', 'Buka dada', '🫁', 'Kaitkan jari di belakang punggung, luruskan lengan dan buka dada, tatap sedikit ke atas.', 2.3],
      ['butterfly', 'Butterfly stretch', '🦋', 'Duduk, pertemukan telapak kaki, tekan lutut perlahan ke bawah dengan siku.', 2],
      ['spinal-twist', 'Puntiran tulang belakang', '🌿', 'Berbaring, tarik satu lutut menyilang ke sisi lain, tangan direntangkan. Ganti sisi di tengah.', 2, true],
      ['legs-up', 'Kaki di dinding', '🧘', 'Berbaring dengan kaki diangkat bersandar ke dinding. Biarkan badan rileks sepenuhnya.', 1.5],
      ['breathing', 'Napas 4-7-8', '🌬️', 'Tarik napas 4 hitungan, tahan 7 hitungan, hembuskan perlahan 8 hitungan. Ulangi.', 1.3],
    ] as [string, string, string, string, number, boolean?][]
  ).map(([id, name, emoji, how, met, switchSide]) => [id, { id, name, emoji, how, met, switchSide }]),
)

export interface Routine {
  id: string
  name: string
  desc: string
  level: 'Pemula' | 'Menengah' | 'Berat' | 'Santai'
  tone: string
  work: number
  rest: number
  rounds: number
  items: string[]
}

export const ROUTINES: Routine[] = [
  {
    id: '7menit',
    name: 'Klasik 7 Menit',
    desc: '12 gerakan seluruh tubuh, cocok untuk pagi hari.',
    level: 'Menengah',
    tone: 'from-rose-400 to-red-600',
    work: 30,
    rest: 10,
    rounds: 1,
    items: ['jumping-jack', 'wall-sit', 'push-up', 'crunch', 'step-up', 'squat', 'triceps-dip', 'plank', 'high-knees', 'lunges', 'knee-push-up', 'side-plank'],
  },
  {
    id: 'pemula',
    name: 'Pemula 10 Menit',
    desc: 'Ramah lutut, tanpa lompat. Pas untuk mulai.',
    level: 'Pemula',
    tone: 'from-emerald-400 to-teal-600',
    work: 30,
    rest: 15,
    rounds: 2,
    items: ['arm-circle', 'step-jack', 'squat', 'knee-push-up', 'glute-bridge', 'plank', 'calf-raise', 'superman'],
  },
  {
    id: 'perut',
    name: 'Perut Kencang',
    desc: 'Fokus otot inti: perut & pinggang.',
    level: 'Menengah',
    tone: 'from-amber-400 to-orange-600',
    work: 40,
    rest: 15,
    rounds: 1,
    items: ['crunch', 'bicycle-crunch', 'leg-raise', 'plank', 'russian-twist', 'mountain-climber', 'flutter-kick', 'side-plank', 'crunch', 'plank'],
  },
  {
    id: 'kaki',
    name: 'Kaki & Bokong',
    desc: 'Bentuk paha dan bokong tanpa alat.',
    level: 'Menengah',
    tone: 'from-fuchsia-400 to-purple-600',
    work: 40,
    rest: 15,
    rounds: 1,
    items: ['squat', 'lunges', 'glute-bridge', 'sumo-squat', 'donkey-kick', 'wall-sit', 'calf-raise', 'skater', 'glute-bridge', 'squat'],
  },
  {
    id: 'lengan',
    name: 'Lengan, Dada & Bahu',
    desc: 'Tubuh atas lebih kuat, cukup pakai kursi.',
    level: 'Menengah',
    tone: 'from-sky-400 to-blue-600',
    work: 35,
    rest: 15,
    rounds: 1,
    items: ['arm-circle', 'push-up', 'triceps-dip', 'pike-push-up', 'knee-push-up', 'shadow-boxing', 'inchworm', 'plank', 'triceps-dip', 'shadow-boxing'],
  },
  {
    id: 'hiit',
    name: 'HIIT Bakar Lemak',
    desc: 'Intens 40/20, dua putaran. Siapkan handuk!',
    level: 'Berat',
    tone: 'from-orange-500 to-rose-700',
    work: 40,
    rest: 20,
    rounds: 2,
    items: ['burpee', 'mountain-climber', 'high-knees', 'skater', 'jump-squat', 'butt-kick', 'shadow-boxing'],
  },
  {
    id: 'pagi',
    name: 'Peregangan Pagi',
    desc: 'Lemaskan badan kaku setelah bangun tidur.',
    level: 'Santai',
    tone: 'from-yellow-300 to-amber-500',
    work: 30,
    rest: 5,
    rounds: 1,
    items: ['neck-roll', 'arm-circle', 'cat-cow', 'child-pose', 'hamstring', 'quad-stretch', 'chest-opener', 'breathing'],
  },
  {
    id: 'malam',
    name: 'Relaksasi Sebelum Tidur',
    desc: 'Tenangkan pikiran dan otot, tidur lebih nyenyak.',
    level: 'Santai',
    tone: 'from-indigo-400 to-violet-700',
    work: 45,
    rest: 5,
    rounds: 1,
    items: ['neck-roll', 'cat-cow', 'child-pose', 'butterfly', 'spinal-twist', 'legs-up', 'breathing'],
  },
  {
    id: 'kantor',
    name: 'Rehat Kantor 5 Menit',
    desc: 'Lepas pegal setelah lama duduk di depan laptop.',
    level: 'Santai',
    tone: 'from-teal-400 to-cyan-600',
    work: 30,
    rest: 5,
    rounds: 1,
    items: ['neck-roll', 'arm-circle', 'chest-opener', 'squat', 'calf-raise', 'quad-stretch', 'hamstring', 'breathing'],
  },
]

/** Aktivitas lain yang bisa dicatat manual (MET dari Compendium of Physical Activities) */
export const ACTIVITIES: { name: string; emoji: string; met: number }[] = [
  { name: 'Jalan santai', emoji: '🚶', met: 3.5 },
  { name: 'Jalan cepat', emoji: '🚶‍♂️', met: 4.3 },
  { name: 'Lari / jogging', emoji: '🏃', met: 7 },
  { name: 'Bersepeda', emoji: '🚴', met: 6.8 },
  { name: 'Renang', emoji: '🏊', met: 6 },
  { name: 'Badminton', emoji: '🏸', met: 5.5 },
  { name: 'Futsal / sepak bola', emoji: '⚽', met: 7 },
  { name: 'Basket', emoji: '🏀', met: 6.5 },
  { name: 'Senam aerobik / zumba', emoji: '💃', met: 6.5 },
  { name: 'Yoga', emoji: '🧘', met: 2.5 },
  { name: 'Angkat beban / gym', emoji: '🏋️', met: 5 },
  { name: 'Naik tangga', emoji: '🪜', met: 8 },
  { name: 'Lompat tali', emoji: '🪢', met: 11 },
  { name: 'Bersih-bersih rumah', emoji: '🧹', met: 3.3 },
  { name: 'Berkebun', emoji: '🌱', met: 3.8 },
  { name: 'Silat / bela diri', emoji: '🥋', met: 10 },
]

export const kcalOf = (met: number, kg: number, minutes: number) => Math.round((met * 3.5 * kg * minutes) / 200)
