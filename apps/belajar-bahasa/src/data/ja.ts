import { parseDeck, type Lang } from './types'

const d = (id: string, name: string, emoji: string, raw: string, script = false) => parseDeck('ja', id, name, emoji, raw, script)

export const JA: Lang = {
  id: 'ja',
  name: 'Jepang',
  native: '日本語',
  badge: 'あ',
  tts: 'ja-JP',
  decks: [
    d(
      'hiragana',
      'Hiragana',
      'あ',
      `
あ|a|huruf a
い|i|huruf i
う|u|huruf u
え|e|huruf e
お|o|huruf o
か|ka|huruf ka
き|ki|huruf ki
く|ku|huruf ku
け|ke|huruf ke
こ|ko|huruf ko
さ|sa|huruf sa
し|shi|huruf shi
す|su|huruf su
せ|se|huruf se
そ|so|huruf so
た|ta|huruf ta
ち|chi|huruf chi
つ|tsu|huruf tsu
て|te|huruf te
と|to|huruf to
な|na|huruf na
に|ni|huruf ni
ぬ|nu|huruf nu
ね|ne|huruf ne
の|no|huruf no
は|ha|huruf ha
ひ|hi|huruf hi
ふ|fu|huruf fu
へ|he|huruf he
ほ|ho|huruf ho
ま|ma|huruf ma
み|mi|huruf mi
む|mu|huruf mu
め|me|huruf me
も|mo|huruf mo
や|ya|huruf ya
ゆ|yu|huruf yu
よ|yo|huruf yo
ら|ra|huruf ra
り|ri|huruf ri
る|ru|huruf ru
れ|re|huruf re
ろ|ro|huruf ro
わ|wa|huruf wa
を|wo|huruf wo (partikel o)
ん|n|huruf n
`,
      true,
    ),
    d(
      'katakana',
      'Katakana',
      'ア',
      `
ア|a|huruf a
イ|i|huruf i
ウ|u|huruf u
エ|e|huruf e
オ|o|huruf o
カ|ka|huruf ka
キ|ki|huruf ki
ク|ku|huruf ku
ケ|ke|huruf ke
コ|ko|huruf ko
サ|sa|huruf sa
シ|shi|huruf shi
ス|su|huruf su
セ|se|huruf se
ソ|so|huruf so
タ|ta|huruf ta
チ|chi|huruf chi
ツ|tsu|huruf tsu
テ|te|huruf te
ト|to|huruf to
ナ|na|huruf na
ニ|ni|huruf ni
ヌ|nu|huruf nu
ネ|ne|huruf ne
ノ|no|huruf no
ハ|ha|huruf ha
ヒ|hi|huruf hi
フ|fu|huruf fu
ヘ|he|huruf he
ホ|ho|huruf ho
マ|ma|huruf ma
ミ|mi|huruf mi
ム|mu|huruf mu
メ|me|huruf me
モ|mo|huruf mo
ヤ|ya|huruf ya
ユ|yu|huruf yu
ヨ|yo|huruf yo
ラ|ra|huruf ra
リ|ri|huruf ri
ル|ru|huruf ru
レ|re|huruf re
ロ|ro|huruf ro
ワ|wa|huruf wa
ヲ|wo|huruf wo
ン|n|huruf n
`,
      true,
    ),
    d('salam', 'Salam & Dasar', '🙇', `
こんにちは||konnichiwa|halo / selamat siang
おはようございます||ohayou gozaimasu|selamat pagi
こんばんは||konbanwa|selamat malam (sapaan)
おやすみなさい||oyasuminasai|selamat tidur
ありがとうございます||arigatou gozaimasu|terima kasih
すみません||sumimasen|permisi / maaf
ごめんなさい||gomennasai|maaf
はい||hai|ya
いいえ||iie|tidak
さようなら||sayounara|selamat tinggal
またね||mata ne|sampai jumpa
はじめまして||hajimemashite|salam kenal
よろしくお願いします|よろしくおねがいします|yoroshiku onegaishimasu|mohon bantuannya / salam kenal
いただきます||itadakimasu|selamat makan (sebelum makan)
ごちそうさまでした||gochisousama deshita|terima kasih atas makanannya
お元気ですか|おげんきですか|ogenki desu ka|apa kabar?
大丈夫|だいじょうぶ|daijoubu|tidak apa-apa
分かりません|わかりません|wakarimasen|saya tidak mengerti
`),
    d('angka', 'Angka', '🔢', `
一|いち|ichi|satu
二|に|ni|dua
三|さん|san|tiga
四|よん|yon|empat
五|ご|go|lima
六|ろく|roku|enam
七|なな|nana|tujuh
八|はち|hachi|delapan
九|きゅう|kyuu|sembilan
十|じゅう|juu|sepuluh
百|ひゃく|hyaku|seratus
千|せん|sen|seribu
万|まん|man|sepuluh ribu
円|えん|en|yen (mata uang)
いくら||ikura|berapa (harga)?
`),
    d('keluarga', 'Keluarga & Orang', '👨‍👩‍👧', `
家族|かぞく|kazoku|keluarga
お父さん|おとうさん|otousan|ayah
お母さん|おかあさん|okaasan|ibu
兄|あに|ani|kakak laki-laki (sendiri)
姉|あね|ane|kakak perempuan (sendiri)
弟|おとうと|otouto|adik laki-laki
妹|いもうと|imouto|adik perempuan
友達|ともだち|tomodachi|teman
子供|こども|kodomo|anak
先生|せんせい|sensei|guru
学生|がくせい|gakusei|pelajar / mahasiswa
人|ひと|hito|orang
私|わたし|watashi|saya
あなた||anata|kamu
男|おとこ|otoko|laki-laki
女|おんな|onna|perempuan
`),
    d('makanan', 'Makanan & Minuman', '🍱', `
ご飯|ごはん|gohan|nasi / makanan
水|みず|mizu|air
お茶|おちゃ|ocha|teh
肉|にく|niku|daging
魚|さかな|sakana|ikan
野菜|やさい|yasai|sayur
果物|くだもの|kudamono|buah
卵|たまご|tamago|telur
パン||pan|roti
牛乳|ぎゅうにゅう|gyuunyuu|susu sapi
コーヒー||koohii|kopi
美味しい|おいしい|oishii|enak
甘い|あまい|amai|manis
辛い|からい|karai|pedas
朝ご飯|あさごはん|asagohan|sarapan
晩ご飯|ばんごはん|bangohan|makan malam
`),
    d('waktu', 'Waktu & Hari', '🗓️', `
今日|きょう|kyou|hari ini
明日|あした|ashita|besok
昨日|きのう|kinou|kemarin
今|いま|ima|sekarang
朝|あさ|asa|pagi
夜|よる|yoru|malam
週末|しゅうまつ|shuumatsu|akhir pekan
月曜日|げつようび|getsuyoubi|Senin
火曜日|かようび|kayoubi|Selasa
水曜日|すいようび|suiyoubi|Rabu
木曜日|もくようび|mokuyoubi|Kamis
金曜日|きんようび|kinyoubi|Jumat
土曜日|どようび|doyoubi|Sabtu
日曜日|にちようび|nichiyoubi|Minggu
時間|じかん|jikan|waktu
毎日|まいにち|mainichi|setiap hari
`),
    d('tempat', 'Tempat & Arah', '🧭', `
家|いえ|ie|rumah
学校|がっこう|gakkou|sekolah
会社|かいしゃ|kaisha|perusahaan / kantor
駅|えき|eki|stasiun
病院|びょういん|byouin|rumah sakit
店|みせ|mise|toko
空港|くうこう|kuukou|bandara
トイレ||toire|toilet
右|みぎ|migi|kanan
左|ひだり|hidari|kiri
まっすぐ||massugu|lurus
ここ||koko|di sini
そこ||soko|di situ
あそこ||asoko|di sana
どこ||doko|di mana?
近い|ちかい|chikai|dekat
遠い|とおい|tooi|jauh
`),
    d('kerja-kata', 'Kata Kerja', '🏃', `
食べる|たべる|taberu|makan
飲む|のむ|nomu|minum
行く|いく|iku|pergi
来る|くる|kuru|datang
見る|みる|miru|melihat
聞く|きく|kiku|mendengar / bertanya
話す|はなす|hanasu|berbicara
読む|よむ|yomu|membaca
書く|かく|kaku|menulis
買う|かう|kau|membeli
寝る|ねる|neru|tidur
起きる|おきる|okiru|bangun
働く|はたらく|hataraku|bekerja
勉強する|べんきょうする|benkyou suru|belajar
分かる|わかる|wakaru|mengerti
待つ|まつ|matsu|menunggu
作る|つくる|tsukuru|membuat
`),
    d('sifat', 'Kata Sifat', '🎨', `
大きい|おおきい|ookii|besar
小さい|ちいさい|chiisai|kecil
新しい|あたらしい|atarashii|baru
古い|ふるい|furui|lama / tua (benda)
高い|たかい|takai|mahal / tinggi
安い|やすい|yasui|murah
暑い|あつい|atsui|panas (cuaca)
寒い|さむい|samui|dingin (cuaca)
楽しい|たのしい|tanoshii|menyenangkan
難しい|むずかしい|muzukashii|sulit
簡単|かんたん|kantan|mudah
好き|すき|suki|suka
嫌い|きらい|kirai|tidak suka
綺麗|きれい|kirei|cantik / bersih
忙しい|いそがしい|isogashii|sibuk
元気|げんき|genki|sehat / bersemangat
`),
    d('kalimat', 'Kalimat Sehari-hari', '💬', `
これはいくらですか||kore wa ikura desu ka|Ini berapa harganya?
トイレはどこですか||toire wa doko desu ka|Toilet di mana?
日本語が少し話せます|にほんごがすこしはなせます|nihongo ga sukoshi hanasemasu|Saya bisa sedikit bahasa Jepang
もう一度お願いします|もういちどおねがいします|mou ichido onegaishimasu|Tolong sekali lagi
ゆっくり話してください|ゆっくりはなしてください|yukkuri hanashite kudasai|Tolong bicara pelan-pelan
これをください||kore o kudasai|Saya minta yang ini
インドネシアから来ました|インドネシアからきました|indoneshia kara kimashita|Saya dari Indonesia
お会計お願いします|おかいけいおねがいします|okaikei onegaishimasu|Minta tagihannya
助けてください|たすけてください|tasukete kudasai|Tolong bantu saya
いい天気ですね|いいてんきですね|ii tenki desu ne|Cuacanya bagus ya
`),
  ],
}
