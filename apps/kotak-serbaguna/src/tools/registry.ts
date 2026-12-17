import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Cake,
  CalendarRange,
  Crop,
  FileImage,
  FileStack,
  Files,
  Images,
  KeyRound,
  Minimize2,
  Percent,
  QrCode,
  Ruler,
  Scaling,
  Scissors,
  Type,
} from 'lucide-react'

export type CategoryId = 'foto' | 'pdf' | 'teks' | 'hitung'

export const CATEGORIES: { id: CategoryId; name: string; color: string; tile: string; ring: string }[] = [
  {
    id: 'foto',
    name: 'Foto',
    color: 'text-rose-600 dark:text-rose-400',
    tile: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    ring: 'group-hover:ring-rose-200 dark:group-hover:ring-rose-500/30',
  },
  {
    id: 'pdf',
    name: 'PDF',
    color: 'text-orange-600 dark:text-orange-400',
    tile: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300',
    ring: 'group-hover:ring-orange-200 dark:group-hover:ring-orange-500/30',
  },
  {
    id: 'teks',
    name: 'Teks & Keamanan',
    color: 'text-sky-600 dark:text-sky-400',
    tile: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    ring: 'group-hover:ring-sky-200 dark:group-hover:ring-sky-500/30',
  },
  {
    id: 'hitung',
    name: 'Kalkulator',
    color: 'text-violet-600 dark:text-violet-400',
    tile: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
    ring: 'group-hover:ring-violet-200 dark:group-hover:ring-violet-500/30',
  },
]

export interface Tool {
  id: string
  name: string
  desc: string
  category: CategoryId
  icon: LucideIcon
  keywords: string
  component: LazyExoticComponent<ComponentType>
  badge?: string
}

export const TOOLS: Tool[] = [
  {
    id: 'kompres-foto',
    name: 'Kompres Foto',
    desc: 'Kecilkan ukuran file foto sekaligus banyak, ubah ke JPG, PNG, atau WebP.',
    category: 'foto',
    icon: Minimize2,
    keywords: 'compress kecilkan perkecil jpg png webp convert ubah format kb mb',
    component: lazy(() => import('./KompresFoto')),
    badge: 'Populer',
  },
  {
    id: 'ubah-ukuran',
    name: 'Ubah Ukuran Foto',
    desc: 'Atur lebar & tinggi dalam piksel atau persen, lengkap dengan preset media sosial.',
    category: 'foto',
    icon: Scaling,
    keywords: 'resize dimensi piksel pixel lebar tinggi instagram story',
    component: lazy(() => import('./UbahUkuran')),
  },
  {
    id: 'potong-foto',
    name: 'Potong & Putar Foto',
    desc: 'Crop dengan rasio 1:1, 4:5, 16:9, 3:4, putar, dan balik foto.',
    category: 'foto',
    icon: Crop,
    keywords: 'crop potong rotate putar flip balik cermin rasio',
    component: lazy(() => import('./PotongFoto')),
  },
  {
    id: 'foto-ke-pdf',
    name: 'Foto ke PDF',
    desc: 'Gabungkan banyak foto jadi satu PDF. Pilih A4, F4, atau sesuai ukuran foto.',
    category: 'pdf',
    icon: FileImage,
    keywords: 'jpg to pdf image gambar scan dokumen a4 f4 folio',
    component: lazy(() => import('./FotoKePdf')),
    badge: 'Populer',
  },
  {
    id: 'gabung-pdf',
    name: 'Gabung PDF',
    desc: 'Satukan beberapa file PDF jadi satu, atur urutannya sesukamu.',
    category: 'pdf',
    icon: Files,
    keywords: 'merge combine satukan pdf',
    component: lazy(() => import('./GabungPdf')),
  },
  {
    id: 'pecah-pdf',
    name: 'Pecah PDF',
    desc: 'Ambil halaman tertentu atau pisahkan setiap halaman jadi file sendiri.',
    category: 'pdf',
    icon: Scissors,
    keywords: 'split pisah ambil halaman extract pdf',
    component: lazy(() => import('./PecahPdf')),
  },
  {
    id: 'atur-halaman-pdf',
    name: 'Atur Halaman PDF',
    desc: 'Urutkan ulang, putar, dan hapus halaman PDF dengan pratinjau.',
    category: 'pdf',
    icon: FileStack,
    keywords: 'organize reorder rotate delete hapus putar urutkan halaman pdf',
    component: lazy(() => import('./AturHalamanPdf')),
  },
  {
    id: 'pdf-ke-foto',
    name: 'PDF ke Foto',
    desc: 'Ubah setiap halaman PDF jadi gambar JPG atau PNG berkualitas tinggi.',
    category: 'pdf',
    icon: Images,
    keywords: 'pdf to jpg png image gambar convert',
    component: lazy(() => import('./PdfKeFoto')),
  },
  {
    id: 'qr-code',
    name: 'Bikin QR Code',
    desc: 'QR untuk link, WhatsApp, WiFi, email, telepon. Warna bisa diatur.',
    category: 'teks',
    icon: QrCode,
    keywords: 'qr kode barcode wifi whatsapp wa link url',
    component: lazy(() => import('./QrCode')),
    badge: 'Populer',
  },
  {
    id: 'hitung-kata',
    name: 'Hitung Kata & Teks',
    desc: 'Jumlah kata, karakter, kalimat, waktu baca, plus ubah huruf besar/kecil.',
    category: 'teks',
    icon: Type,
    keywords: 'word count karakter huruf kalimat paragraf uppercase lowercase kapital',
    component: lazy(() => import('./HitungKata')),
  },
  {
    id: 'password',
    name: 'Generator Password',
    desc: 'Password acak yang kuat atau frasa sandi yang gampang diingat.',
    category: 'teks',
    icon: KeyRound,
    keywords: 'password sandi kata sandi acak random kuat aman passphrase',
    component: lazy(() => import('./Password')),
  },
  {
    id: 'hitung-umur',
    name: 'Hitung Umur & Weton',
    desc: 'Umur tepat sampai hari, hitung mundur ulang tahun, hari & weton lahir.',
    category: 'hitung',
    icon: Cake,
    keywords: 'umur usia ulang tahun lahir weton pasaran jawa zodiak',
    component: lazy(() => import('./HitungUmur')),
  },
  {
    id: 'selisih-tanggal',
    name: 'Selisih & Tambah Tanggal',
    desc: 'Hitung jarak dua tanggal, hari kerja, atau tanggal X hari dari sekarang.',
    category: 'hitung',
    icon: CalendarRange,
    keywords: 'tanggal hari selisih jarak durasi hari kerja deadline tambah kurang',
    component: lazy(() => import('./SelisihTanggal')),
  },
  {
    id: 'diskon-persen',
    name: 'Diskon & Persen',
    desc: 'Harga setelah diskon bertingkat, berapa persen, dan kenaikan/penurunan.',
    category: 'hitung',
    icon: Percent,
    keywords: 'diskon potongan harga persen persentase naik turun sale promo',
    component: lazy(() => import('./DiskonPersen')),
  },
  {
    id: 'konversi-satuan',
    name: 'Konversi Satuan',
    desc: 'Panjang, berat, suhu, luas, volume, kecepatan, waktu, dan data.',
    category: 'hitung',
    icon: Ruler,
    keywords: 'konversi convert satuan meter kg celcius fahrenheit hektar liter km mb gb',
    component: lazy(() => import('./KonversiSatuan')),
  },
]

export function findTool(id: string) {
  return TOOLS.find((t) => t.id === id)
}

export function categoryOf(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!
}
