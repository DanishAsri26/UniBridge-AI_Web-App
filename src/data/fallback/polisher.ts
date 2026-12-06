import type { FallbackEntry } from "./index";

/**
 * Cached ILMU answer for the MPU perpaduan essay sample (captured live
 * 2026-12-06, model ilmu-v3.1 reasoning_effort low,
 * target bm-tinggi, textType essay).
 * Served by /api/polish when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const mpuEssayPerpaduanFallback: FallbackEntry = {
  sampleId: "mpu-essay-perpaduan",
  label: "MPU essay — Perpaduan dalam Masyarakat Majmuk",
  content: `Tugasan Individu MPU – Penghayatan Etika dan Peradaban
Tajuk: Perpaduan dalam Masyarakat Majmuk di Malaysia

Pengenalan
Adalah penting untuk kita memahami konsep perpaduan kerana Malaysia merupakan sebuah negara yang mempunyai kepelbagaian kaum yang amat ketara, seperti Melayu, Cina, India, Kadazan, Iban, dan lain-lain. Oleh itu, tanpa perpaduan, negara kita berpotensi menghadapi keadaan huru-hara. Sebenarnya, perpaduan bukan sekadar ketiadaan konflik, tetapi juga melibatkan penghormatan terhadap budaya kaum lain.

Isi 1: Peranan sekolah dan universiti
Sekolah ialah tempat pertama pelajar berpeluang berkenalan dengan rakan daripada kaum yang berbeza. Di universiti juga keadaannya sama; contohnya, dalam tugasan berkumpulan, kita sering perlu bekerjasama dengan rakan yang berlainan bangsa. Keadaan ini amat baik kerana kita belajar untuk bertolak ansur dan tidak menilai seseorang berdasarkan kaumnya.

Isi 2: Sambutan perayaan dan rumah terbuka
Semasa sambutan Hari Raya, Tahun Baru Cina, Deepavali, dan Gawai, ramai rakyat Malaysia mengadakan rumah terbuka. Semua lapisan masyarakat boleh hadir untuk menikmati juadah yang disediakan, tanpa mengira agama anutan mereka. Di gerai makanan seperti kedai mamak juga, kita dapat melihat pelbagai kaum berkumpul bersama-sama menonton perlawanan bola sepak. Keadaan ini jelas menunjukkan bahawa rakyat Malaysia telah biasa hidup dalam keadaan harmoni.

Isi 3: Cabaran perpaduan
Walau bagaimanapun, kita perlu ingat bahawa masih wujud masalah yang berkaitan. Sebagai contoh, terdapat individu yang menyebarkan berita palsu di media sosial mengenai kaum lain; oleh itu, ramai yang mudah marah tanpa menyemak kesahihannya terlebih dahulu. Terdapat juga pihak yang menggunakan isu perkaunan untuk mendapatkan sokongan politik. Jika keadaan ini dibiarkan berterusan, tahap kepercayaan antara kaum boleh menjadi semakin merosot.

Kesimpulan
Sebagai kesimpulannya, perpaduan adalah sangat penting dan semua pihak perlu memainkan peranan masing-masing, bukannya pihak kerajaan sahaja. Kita sebagai pelajar seharusnya mengamalkan prinsip Rukun Negara dalam kehidupan seharian, khususnya prinsip Kesopanan dan Kesusilaan. Jika setiap individu melaksanakan tanggungjawab masing-masing, pasti Malaysia akan menjadi lebih aman dan maju.

=====VOCABULARY=====
pasal ||| mengenai ||| DBP formal term
kena ||| perlu ||| DBP formal term
banyak gila ||| amat ketara ||| DBP formal term
so ||| oleh itu ||| formal connector
takde ||| tiada ||| DBP formal term
actually ||| sebenarnya ||| DBP formal term
je ||| sahaja ||| DBP formal term
jugak ||| juga ||| DBP formal term
first ||| pertama ||| DBP formal term
budak-budak ||| pelajar ||| formal term for students
member ||| rakan ||| DBP formal term
group assignment ||| tugasan berkumpulan ||| DBP formal term
judge ||| menilai ||| DBP formal term
open house ||| rumah terbuka ||| DBP term
lepak ||| berkumpul ||| DBP term`,
};
