export interface Food {
  id: string
  name: string
  portion: string
  kcal: number
  p: number // protein g
  c: number // karbo g
  f: number // lemak g
  cat: string
  custom?: boolean
}

/**
 * Perkiraan gizi per porsi umum (dibulatkan), dirangkum dari Tabel Komposisi Pangan Indonesia,
 * label kemasan, dan basis data gizi umum. Nilai sebenarnya bisa berbeda tergantung resep & ukuran.
 * Format: nama | porsi | kkal | protein | karbo | lemak
 */
const RAW: Record<string, string> = {
  'Makanan pokok': `
Nasi putih|1 piring (150 g)|195|3.6|42|0.4
Nasi putih|1 centong (100 g)|130|2.4|28|0.3
Nasi merah|1 piring (150 g)|165|3.8|34|1.4
Nasi uduk|1 piring (150 g)|260|4.5|40|9
Nasi kuning|1 piring (150 g)|250|4.5|41|7.5
Lontong / ketupat|1 potong (100 g)|110|2|24|0.2
Kentang rebus|1 buah sedang (150 g)|130|2.8|30|0.2
Ubi jalar rebus|1 buah sedang (150 g)|135|2.4|32|0.2
Singkong rebus|1 potong (100 g)|160|1.4|38|0.3
Jagung rebus|1 tongkol (150 g)|140|5|31|2
Roti tawar putih|1 lembar (30 g)|80|2.6|15|1
Roti gandum|1 lembar (30 g)|75|3.6|13|1
Oatmeal|4 sdm (40 g)|150|5|27|2.6
Bihun rebus|1 mangkuk (100 g)|110|1|25|0.2
Mie telur rebus|1 mangkuk (100 g)|140|4.5|25|2
Pasta / spaghetti rebus|1 piring (140 g)|220|8|43|1.3
Sereal jagung|1 mangkuk (30 g)|115|2|25|0.4
Bubur nasi polos|1 mangkuk (250 g)|120|2.3|26|0.3`,

  'Lauk hewani': `
Telur rebus|1 butir (55 g)|78|6.3|0.6|5.3
Telur dadar|1 butir (60 g)|120|7|1|9.5
Telur ceplok|1 butir (55 g)|110|6.5|0.5|9
Telur balado|1 butir (70 g)|140|7|4|10.5
Dada ayam panggang tanpa kulit|1 potong (100 g)|165|31|0|3.6
Ayam goreng (paha)|1 potong (100 g)|260|25|5|16
Ayam goreng tepung|1 potong (120 g)|330|24|14|20
Ayam bakar|1 potong (100 g)|230|26|6|11
Ayam geprek (tanpa nasi)|1 porsi (150 g)|380|28|18|22
Opor ayam|1 potong + kuah|300|20|6|22
Rendang daging|1 potong (60 g)|190|14|4|13
Semur daging|1 potong (60 g)|140|12|5|8
Empal goreng|1 potong (50 g)|150|13|5|8.5
Dendeng balado|1 potong (30 g)|120|10|6|6
Ikan kembung goreng|1 ekor (100 g)|200|21|0|12
Ikan nila bakar|1 ekor (150 g)|210|33|2|7
Lele goreng|1 ekor (100 g)|240|18|4|17
Tongkol balado|1 potong (70 g)|150|17|4|7
Pepes ikan|1 bungkus (100 g)|150|20|3|6
Ikan asin goreng|1 potong (20 g)|60|9|0|2.5
Udang goreng|5 ekor (60 g)|140|13|6|7
Cumi goreng tepung|1 porsi (80 g)|220|12|14|13
Bakso sapi|5 butir (75 g)|150|8|10|8
Sosis ayam|1 buah (25 g)|60|3|2|4.5
Nugget ayam goreng|3 buah (60 g)|180|8|12|11
Kornet sapi|2 sdm (40 g)|90|6|1|7
Abon sapi|1 sdm (10 g)|45|2.5|3|2.5
Ikan salmon panggang|1 potong (100 g)|210|22|0|13
Tuna kaleng (air)|1/2 kaleng (80 g)|90|20|0|0.8`,

  'Lauk nabati': `
Tempe goreng|1 potong (25 g)|80|4.5|3|6
Tempe bacem|1 potong (40 g)|120|6|10|6
Tempe mendoan|1 potong (50 g)|150|6|12|9
Tempe kukus|1 potong (50 g)|95|9.5|4.5|5
Tahu goreng|1 potong (40 g)|70|4|1.5|5.5
Tahu kukus|1 potong (50 g)|40|4|1|2.4
Tahu bacem|1 potong (50 g)|90|4.5|8|4.5
Perkedel kentang|1 buah (50 g)|110|2|10|7
Kacang tanah goreng|1 genggam (30 g)|175|8|5|15
Oseng tempe kecap|1 porsi (80 g)|200|10|14|12`,

  Sayur: `
Sayur bayam bening|1 mangkuk (150 g)|40|3|6|0.5
Sayur asem|1 mangkuk (150 g)|60|2|10|1.5
Sayur sop|1 mangkuk (200 g)|90|4|12|3
Sayur lodeh|1 mangkuk (150 g)|140|4|10|10
Capcay|1 porsi (150 g)|120|6|10|6
Tumis kangkung|1 porsi (100 g)|80|3|5|6
Tumis buncis|1 porsi (100 g)|75|2|7|4.5
Tumis tauge|1 porsi (100 g)|70|3|6|4
Urap sayur|1 porsi (100 g)|110|4|9|7
Sayur daun singkong santan|1 mangkuk (150 g)|160|4|9|12
Lalapan (timun, kol, kemangi)|1 porsi (80 g)|15|0.8|3|0.1
Brokoli rebus|1 mangkuk (90 g)|30|2.5|6|0.3
Wortel rebus|1 buah (80 g)|28|0.6|6.5|0.2
Salad sayur + dressing|1 mangkuk (150 g)|150|2|10|11`,

  'Masakan & menu jadi': `
Nasi goreng telur|1 piring (300 g)|550|17|70|22
Mie goreng|1 piring (250 g)|480|12|60|21
Mie ayam|1 mangkuk|460|18|62|15
Bakso kuah (mie + 5 bakso)|1 mangkuk|380|18|45|14
Soto ayam (tanpa nasi)|1 mangkuk (300 g)|200|16|10|11
Soto betawi (tanpa nasi)|1 mangkuk|380|20|10|29
Rawon (tanpa nasi)|1 mangkuk|250|20|6|16
Gado-gado + lontong|1 piring|420|15|45|20
Ketoprak|1 piring|400|14|50|17
Nasi pecel|1 piring|450|14|65|15
Nasi padang (rendang, sayur, sambal)|1 bungkus|750|28|90|30
Nasi kuning komplit|1 porsi|550|18|65|24
Nasi uduk komplit|1 porsi|600|20|70|26
Nasi campur warteg|1 porsi|550|20|70|20
Nasi gudeg komplit|1 porsi|600|22|70|26
Bubur ayam|1 mangkuk|370|15|50|12
Lontong sayur|1 piring|380|10|50|16
Sate ayam + bumbu kacang|10 tusuk|400|30|14|25
Sate kambing|10 tusuk|450|32|8|32
Pecel lele + nasi|1 porsi|650|25|75|27
Ayam geprek + nasi|1 porsi|650|30|70|26
Siomay|1 porsi|350|15|40|14
Batagor|1 porsi|400|14|40|21
Pempek|5 buah kecil + cuko|300|12|45|8
Mie instan kuah|1 bungkus|310|7|44|12
Mie instan goreng|1 bungkus|380|8|54|14
Kwetiau goreng|1 piring|500|14|65|20
Seblak|1 mangkuk|350|8|45|15
Gulai kambing|1 mangkuk|350|20|6|27
Sop buntut|1 mangkuk|400|25|15|26
Tongseng|1 mangkuk|350|20|10|25
Coto makassar|1 mangkuk|300|22|8|20
Kerak telor|1 porsi|300|12|30|15
Nasi ayam bakar + lalapan|1 porsi|600|30|70|20
Spaghetti bolognese|1 piring|450|18|60|14`,

  'Gorengan & jajanan': `
Bakwan / bala-bala|1 buah (40 g)|130|2.5|12|8
Pisang goreng|1 buah (60 g)|160|1.5|24|7
Tahu isi goreng|1 buah (50 g)|125|3.5|10|8
Cireng|1 buah (25 g)|85|0.2|14|3
Risoles|1 buah (50 g)|150|4|16|8
Lumpia goreng|1 buah (50 g)|140|4|14|7.5
Martabak manis|1 potong (75 g)|270|5|38|11
Martabak telur|1 potong (80 g)|200|8|14|12
Klepon|5 butir|150|1|30|3
Onde-onde|1 buah (40 g)|150|3|22|6
Kue lapis|1 potong (40 g)|100|1|17|3
Lemper ayam|1 buah (50 g)|150|5|23|4
Serabi|1 buah (50 g)|140|2|25|3.5
Kue cubit|5 buah|160|3|24|6
Donat gula|1 buah (50 g)|250|4|30|13
Roti bakar cokelat|2 lembar|380|9|52|15
Cilok|10 butir|200|2|40|3
Otak-otak|5 buah|150|8|20|4
Kue putu|3 buah|150|1.5|30|3
Bubur kacang hijau|1 mangkuk|250|8|40|7
Pukis|1 buah (35 g)|90|2|14|3
Kerupuk|1 keping besar (10 g)|50|0.5|6|3
Keripik kentang|1 bungkus kecil (30 g)|160|2|15|10
Rujak buah + bumbu|1 porsi|180|1.5|40|2.5`,

  Buah: `
Pisang ambon|1 buah (100 g)|90|1.1|23|0.3
Apel|1 buah sedang (150 g)|78|0.4|21|0.3
Jeruk|1 buah (130 g)|60|1.2|15|0.2
Pepaya|1 potong (150 g)|65|0.7|16|0.4
Semangka|1 potong (200 g)|60|1.2|15|0.3
Mangga|1 buah (200 g)|120|1.6|30|0.8
Melon|1 potong (150 g)|50|1.2|12|0.3
Nanas|1 potong (100 g)|50|0.5|13|0.1
Alpukat|1/2 buah (100 g)|160|2|9|15
Anggur|15 butir (75 g)|52|0.5|14|0.1
Salak|2 buah (80 g)|60|0.4|16|0
Rambutan|6 buah (100 g)|80|0.7|20|0.2
Durian|2 biji (100 g)|150|1.5|27|5
Jambu biji|1 buah (100 g)|68|2.6|14|1
Buah naga|1/2 buah (150 g)|90|2|20|0.5
Pir|1 buah (170 g)|100|0.6|27|0.2
Kurma|3 buah (24 g)|70|0.6|18|0
Stroberi|8 buah (100 g)|32|0.7|8|0.3`,

  Minuman: `
Air putih|1 gelas (250 ml)|0|0|0|0
Teh manis|1 gelas (250 ml)|90|0|23|0
Teh tawar|1 gelas (250 ml)|2|0|0.5|0
Es teh manis jumbo|1 gelas (400 ml)|140|0|36|0
Kopi hitam tanpa gula|1 cangkir (150 ml)|5|0.3|0|0
Kopi hitam + 1 sdt gula|1 cangkir (150 ml)|21|0.3|4|0
Kopi susu gula aren|1 cup (250 ml)|220|5|32|8
Kopi sachet 3 in 1|1 sachet|110|1|19|3.5
Cappuccino / latte|1 cup (250 ml)|130|7|11|6
Susu sapi full cream|1 gelas (200 ml)|125|6.4|9.6|6.6
Susu rendah lemak|1 gelas (200 ml)|90|7|10|2
Susu kedelai manis|1 gelas (200 ml)|130|6|18|4
Jus alpukat (susu kental manis)|1 gelas|300|3|40|15
Jus jeruk tanpa gula|1 gelas (250 ml)|110|1.7|26|0.5
Es jeruk|1 gelas|120|0.5|30|0
Boba milk tea|1 cup (500 ml)|350|3|60|10
Minuman bersoda|1 kaleng (330 ml)|140|0|35|0
Minuman isotonik|1 botol (500 ml)|120|0|30|0
Teh kemasan manis|1 botol (350 ml)|130|0|33|0
Es cendol / dawet|1 gelas|250|2|45|8
Es campur|1 mangkuk|280|2|55|6
Wedang jahe|1 gelas|80|0|20|0
Jamu kunyit asam|1 botol (250 ml)|100|0|25|0
Yogurt plain|1 cup (100 g)|60|3.5|4.7|3.3
Susu cokelat kemasan|1 kotak (200 ml)|180|6|28|5`,

  'Camilan, roti & cepat saji': `
Roti manis isi cokelat|1 buah (70 g)|230|5|35|8
Biskuit|3 keping (30 g)|140|2|20|6
Cokelat batang|1 bar kecil (40 g)|210|3|24|12
Kacang almond|1 genggam (28 g)|165|6|6|14
Es krim|1 cone|200|3.5|25|10
Granola bar|1 batang (25 g)|120|2|20|4
Burger|1 buah|300|15|30|13
Kentang goreng|ukuran sedang|340|4|44|16
Pizza|1 slice|285|12|36|10
Ayam goreng cepat saji (dada)|1 potong|330|30|11|19
Sandwich isi ayam|1 buah|300|18|32|10
Selai kacang|1 sdm (16 g)|95|4|3|8
Mentega / margarin|1 sdm (14 g)|100|0|0|11
Susu kental manis|1 sdm (20 g)|60|1.5|10|1.6
Gula pasir|1 sdt (4 g)|16|0|4|0
Madu|1 sdm (21 g)|64|0|17|0
Sambal|1 sdm (15 g)|20|0.4|2|1.2
Kecap manis|1 sdm (15 g)|40|1|9|0
Mayones|1 sdm (14 g)|95|0.1|0.1|10
Popcorn|1 mangkuk (25 g)|110|3|15|5`,
}

export const FOOD_CATS = Object.keys(RAW)

export const FOODS: Food[] = Object.entries(RAW).flatMap(([cat, raw]) =>
  raw
    .trim()
    .split('\n')
    .map((l) => l.split('|'))
    .map(([name, portion, kcal, p, c, f]) => ({
      id: `${name}|${portion}`,
      name,
      portion,
      kcal: +kcal,
      p: +p,
      c: +c,
      f: +f,
      cat,
    })),
)
