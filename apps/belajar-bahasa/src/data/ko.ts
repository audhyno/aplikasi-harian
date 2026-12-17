import { parseDeck, type Lang } from './types'

const d = (id: string, name: string, emoji: string, raw: string, script = false) => parseDeck('ko', id, name, emoji, raw, script)

export const KO: Lang = {
  id: 'ko',
  name: 'Korea',
  native: '한국어',
  badge: '한',
  tts: 'ko-KR',
  decks: [
    d(
      'hangul',
      'Hangul Dasar',
      'ㄱ',
      `
ㄱ|g|konsonan giyeok (g/k)
ㄴ|n|konsonan nieun (n)
ㄷ|d|konsonan digeut (d/t)
ㄹ|r|konsonan rieul (r/l)
ㅁ|m|konsonan mieum (m)
ㅂ|b|konsonan bieup (b/p)
ㅅ|s|konsonan siot (s)
ㅇ|ng|konsonan ieung (diam di awal, ng di akhir)
ㅈ|j|konsonan jieut (j)
ㅊ|ch|konsonan chieut (ch)
ㅋ|k|konsonan kieuk (k)
ㅌ|t|konsonan tieut (t)
ㅍ|p|konsonan pieup (p)
ㅎ|h|konsonan hieut (h)
ㅏ|a|vokal a
ㅑ|ya|vokal ya
ㅓ|eo|vokal eo
ㅕ|yeo|vokal yeo
ㅗ|o|vokal o
ㅛ|yo|vokal yo
ㅜ|u|vokal u
ㅠ|yu|vokal yu
ㅡ|eu|vokal eu
ㅣ|i|vokal i
ㅐ|ae|vokal ae
ㅔ|e|vokal e
`,
      true,
    ),
    d('salam', 'Salam & Dasar', '🙇', `
안녕하세요|annyeonghaseyo|halo / apa kabar
감사합니다|gamsahamnida|terima kasih
고마워요|gomawoyo|makasih
죄송합니다|joesonghamnida|mohon maaf (formal)
미안해요|mianhaeyo|maaf
네|ne|ya
아니요|aniyo|tidak
안녕히 가세요|annyeonghi gaseyo|selamat jalan (ke orang yang pergi)
안녕히 계세요|annyeonghi gyeseyo|selamat tinggal (ke orang yang tinggal)
반갑습니다|bangapseumnida|senang bertemu
괜찮아요|gwaenchanayo|tidak apa-apa
잘 먹겠습니다|jal meokgetseumnida|selamat makan (sebelum makan)
잘 자요|jal jayo|selamat tidur
실례합니다|sillyehamnida|permisi
화이팅|hwaiting|semangat!
`),
    d('angka', 'Angka', '🔢', `
일|il|satu (sino)
이|i|dua (sino)
삼|sam|tiga (sino)
사|sa|empat (sino)
오|o|lima (sino)
육|yuk|enam (sino)
칠|chil|tujuh (sino)
팔|pal|delapan (sino)
구|gu|sembilan (sino)
십|sip|sepuluh (sino)
백|baek|seratus
천|cheon|seribu
만|man|sepuluh ribu
하나|hana|satu (asli Korea)
둘|dul|dua (asli Korea)
셋|set|tiga (asli Korea)
넷|net|empat (asli Korea)
다섯|daseot|lima (asli Korea)
`),
    d('keluarga', 'Keluarga & Orang', '👨‍👩‍👧', `
가족|gajok|keluarga
아버지|abeoji|ayah
어머니|eomeoni|ibu
아빠|appa|papa
엄마|eomma|mama
형|hyeong|kakak laki-laki (dipanggil adik laki-laki)
오빠|oppa|kakak laki-laki (dipanggil adik perempuan)
누나|nuna|kakak perempuan (dipanggil adik laki-laki)
언니|eonni|kakak perempuan (dipanggil adik perempuan)
동생|dongsaeng|adik
친구|chingu|teman
아이|ai|anak
선생님|seonsaengnim|guru
학생|haksaeng|pelajar
사람|saram|orang
저|jeo|saya (sopan)
`),
    d('makanan', 'Makanan & Minuman', '🍲', `
밥|bap|nasi / makanan
물|mul|air
커피|keopi|kopi
차|cha|teh
고기|gogi|daging
생선|saengseon|ikan (makanan)
야채|yachae|sayur
과일|gwail|buah
계란|gyeran|telur
빵|ppang|roti
우유|uyu|susu
김치|gimchi|kimchi
맛있어요|masisseoyo|enak
매워요|maewoyo|pedas
달아요|darayo|manis
배고파요|baegopayo|saya lapar
`),
    d('waktu', 'Waktu & Hari', '🗓️', `
오늘|oneul|hari ini
내일|naeil|besok
어제|eoje|kemarin
지금|jigeum|sekarang
아침|achim|pagi
저녁|jeonyeok|sore / malam
밤|bam|malam
주말|jumal|akhir pekan
월요일|woryoil|Senin
화요일|hwayoil|Selasa
수요일|suyoil|Rabu
목요일|mogyoil|Kamis
금요일|geumyoil|Jumat
토요일|toyoil|Sabtu
일요일|iryoil|Minggu
시간|sigan|waktu / jam
`),
    d('tempat', 'Tempat & Arah', '🧭', `
집|jip|rumah
학교|hakgyo|sekolah
회사|hoesa|perusahaan
역|yeok|stasiun
병원|byeongwon|rumah sakit
가게|gage|toko
공항|gonghang|bandara
화장실|hwajangsil|toilet
식당|sikdang|rumah makan
오른쪽|oreunjjok|kanan
왼쪽|oenjjok|kiri
여기|yeogi|di sini
거기|geogi|di situ
저기|jeogi|di sana
어디|eodi|di mana?
`),
    d('kerja-kata', 'Kata Kerja', '🏃', `
먹다|meokda|makan
마시다|masida|minum
가다|gada|pergi
오다|oda|datang
보다|boda|melihat
듣다|deutda|mendengar
말하다|malhada|berbicara
읽다|ikda|membaca
쓰다|sseuda|menulis
사다|sada|membeli
자다|jada|tidur
일하다|ilhada|bekerja
공부하다|gongbuhada|belajar
좋아하다|joahada|menyukai
사랑하다|saranghada|mencintai
기다리다|gidarida|menunggu
알다|alda|tahu
`),
    d('sifat', 'Kata Sifat', '🎨', `
크다|keuda|besar
작다|jakda|kecil
좋다|jota|baik / bagus
나쁘다|nappeuda|buruk
비싸다|bissada|mahal
싸다|ssada|murah
덥다|deopda|panas (cuaca)
춥다|chupda|dingin (cuaca)
예쁘다|yeppeuda|cantik
재미있다|jaemiitda|seru / menarik
어렵다|eoryeopda|sulit
쉽다|swipda|mudah
바쁘다|bappeuda|sibuk
피곤하다|pigonhada|lelah
행복하다|haengbokhada|bahagia
`),
    d('kalimat', 'Kalimat Sehari-hari', '💬', `
이거 얼마예요?|igeo eolmayeyo?|Ini berapa?
화장실이 어디예요?|hwajangsiri eodiyeyo?|Toilet di mana?
한국어를 조금 해요|hangugeoreul jogeum haeyo|Saya bisa sedikit bahasa Korea
다시 말해 주세요|dasi malhae juseyo|Tolong ulangi
천천히 말해 주세요|cheoncheonhi malhae juseyo|Tolong bicara pelan-pelan
이거 주세요|igeo juseyo|Minta yang ini
인도네시아에서 왔어요|indonesiaeseo wasseoyo|Saya dari Indonesia
사랑해요|saranghaeyo|Aku cinta kamu
보고 싶어요|bogo sipeoyo|Aku kangen kamu
계산해 주세요|gyesanhae juseyo|Minta tagihannya
도와주세요|dowajuseyo|Tolong bantu saya
알겠어요|algesseoyo|Baik, saya mengerti
`),
  ],
}
