import { parseDeck, type Lang } from './types'

const d = (id: string, name: string, emoji: string, raw: string) => parseDeck('en', id, name, emoji, raw)

export const EN: Lang = {
  id: 'en',
  name: 'Inggris',
  native: 'English',
  badge: 'EN',
  tts: 'en-US',
  decks: [
    d('salam', 'Salam & Dasar', '👋', `
hello|halo
good morning|selamat pagi
good afternoon|selamat siang / sore
good evening|selamat malam (sapaan)
good night|selamat tidur
thank you|terima kasih
you're welcome|sama-sama
sorry|maaf
excuse me|permisi
please|tolong / silakan
yes|ya
no|tidak
see you later|sampai jumpa
how are you?|apa kabar?
nice to meet you|senang bertemu denganmu
what's your name?|siapa namamu?
my name is…|nama saya…
I don't understand|saya tidak mengerti
`),
    d('angka', 'Angka', '🔢', `
one|satu
two|dua
three|tiga
four|empat
five|lima
six|enam
seven|tujuh
eight|delapan
nine|sembilan
ten|sepuluh
eleven|sebelas
twelve|dua belas
twenty|dua puluh
fifty|lima puluh
hundred|seratus
thousand|seribu
million|sejuta
first|pertama
second|kedua
half|setengah
`),
    d('keluarga', 'Keluarga & Orang', '👨‍👩‍👧', `
father|ayah
mother|ibu
brother|saudara laki-laki
sister|saudara perempuan
son|anak laki-laki
daughter|anak perempuan
grandfather|kakek
grandmother|nenek
husband|suami
wife|istri
uncle|paman / om
aunt|bibi / tante
cousin|sepupu
friend|teman
neighbor|tetangga
baby|bayi
child|anak
teacher|guru
`),
    d('makanan', 'Makanan & Minuman', '🍜', `
rice|nasi / beras
water|air
bread|roti
egg|telur
chicken|ayam
beef|daging sapi
fish|ikan
vegetable|sayur
fruit|buah
sugar|gula
salt|garam
coffee|kopi
tea|teh
milk|susu
breakfast|sarapan
lunch|makan siang
dinner|makan malam
spicy|pedas
sweet|manis
delicious|enak / lezat
hungry|lapar
thirsty|haus
`),
    d('waktu', 'Waktu & Hari', '🗓️', `
today|hari ini
tomorrow|besok
yesterday|kemarin
morning|pagi
night|malam
week|minggu (pekan)
month|bulan
year|tahun
Monday|Senin
Tuesday|Selasa
Wednesday|Rabu
Thursday|Kamis
Friday|Jumat
Saturday|Sabtu
Sunday|Minggu (hari)
now|sekarang
later|nanti
always|selalu
never|tidak pernah
sometimes|kadang-kadang
hour|jam
minute|menit
`),
    d('tempat', 'Tempat & Arah', '🧭', `
house|rumah
school|sekolah
office|kantor
market|pasar
hospital|rumah sakit
airport|bandara
station|stasiun
restaurant|restoran
bathroom|kamar mandi
left|kiri
right|kanan
straight|lurus
near|dekat
far|jauh
here|di sini
there|di sana
upstairs|di lantai atas
inside|di dalam
outside|di luar
corner|tikungan / pojok
`),
    d('kerja-kata', 'Kata Kerja', '🏃', `
eat|makan
drink|minum
sleep|tidur
go|pergi
come|datang
see|melihat
hear|mendengar
speak|berbicara
read|membaca
write|menulis
buy|membeli
sell|menjual
work|bekerja
study|belajar
play|bermain
cook|memasak
wait|menunggu
help|membantu
open|membuka
close|menutup
give|memberi
take|mengambil
know|tahu
think|berpikir
want|ingin
`),
    d('sifat', 'Kata Sifat', '🎨', `
big|besar
small|kecil
hot|panas
cold|dingin
new|baru
old|lama / tua
good|baik / bagus
bad|buruk
happy|senang
sad|sedih
easy|mudah
difficult|sulit
cheap|murah
expensive|mahal
fast|cepat
slow|lambat
beautiful|cantik / indah
clean|bersih
dirty|kotor
busy|sibuk
tired|lelah
angry|marah
`),
    d('kalimat', 'Kalimat Sehari-hari', '💬', `
How much is this?|Berapa harga ini?
Where is the toilet?|Di mana toiletnya?
Can you help me?|Bisakah kamu membantu saya?
I'm lost|Saya tersesat
Could you speak more slowly?|Bisa bicara lebih pelan?
What time is it?|Jam berapa sekarang?
I'd like to order…|Saya mau pesan…
The bill, please|Minta tagihannya
I'm from Indonesia|Saya dari Indonesia
Have a nice day|Semoga harimu menyenangkan
Take care|Jaga diri ya
No problem|Tidak masalah
Let's go!|Ayo!
I agree|Saya setuju
Good luck|Semoga berhasil
I'm sorry, I'm late|Maaf, saya terlambat
`),
    d('kantor', 'Kerja & Kantor', '💼', `
meeting|rapat
deadline|tenggat waktu
schedule|jadwal
salary|gaji
boss|atasan
colleague|rekan kerja
task|tugas
report|laporan
interview|wawancara
holiday|libur
day off|cuti
promotion|kenaikan jabatan
experience|pengalaman
skill|keterampilan
customer|pelanggan
contract|kontrak
`),
  ],
}
