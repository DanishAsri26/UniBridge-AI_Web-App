import type { FallbackEntry } from "./index";

/**
 * Cached ILMU answer for the MPU perpaduan essay sample (captured live
 * 2026-12-06, model ilmu-v3.1 reasoning_effort low,
 * target formal-malay, textType essay; re-captured after the "Formal Malay" rename).
 * Served by /api/polish when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const mpuEssayPerpaduanFallback: FallbackEntry = {
  sampleId: "mpu-essay-perpaduan",
  label: "MPU essay — Perpaduan dalam Masyarakat Majmuk",
  content: `Tugasan Individu MPU – Penghayatan Etika dan Peradaban
Tajuk: Perpaduan dalam Masyarakat Majmuk di Malaysia

Pengenalan
Kita perlu memahami mengenai perpaduan kerana Malaysia mempunyai pelbagai kaum, seperti Melayu, Cina, India, Kadazan, Iban, dan lain-lain. Oleh itu, jika tiada perpaduan, negara kita boleh mengalami kekacauan. Sebenarnya, perpaduan bukan sekadar mengelakkan pergaduhan, tetapi kita juga perlu menghormati budaya orang lain.

Isi 1: Peranan sekolah dan universiti
Sekolah merupakan tempat pertama pelajar bertemu rakan daripada kaum lain. Di universiti juga sama, contohnya dalam tugasan berkumpulan kita sering perlu bekerjasama dengan rakan yang berbangsa lain. Hal ini bagus kerana kita belajar bertolak ansur dan tidak menilai orang berdasarkan kaum mereka.

Isi 2: Sambutan perayaan dan rumah terbuka
Semasa Hari Raya, Tahun Baru Cina, Deepavali, dan Gawai, ramai orang mengadakan rumah terbuka. Semua orang boleh datang menikmati hidangan, tanpa mengira agama mereka. Selain itu, di kedai mamak kita juga boleh melihat semua kaum berkumpul bersama-sama menonton perlawanan bola. Ini menunjukkan bahawa rakyat Malaysia memang sudah biasa hidup bersama.

Isi 3: Cabaran perpaduan
Namun, kita perlu ingat bahawa masih terdapat masalah. Contohnya, orang berkongsi berita palsu di media sosial mengenai kaum lain, jadi ramai yang terus marah tanpa menyemak terlebih dahulu. Ada juga yang menggunakan isu perkauman untuk mendapatkan sokongan politik. Jika perkara ini dibiarkan, kepercayaan antara kaum boleh menjadi lebih buruk.

Kesimpulan
Kesimpulannya, perpaduan amat penting dan semua orang perlu memainkan peranan masing-masing, bukan kerajaan sahaja. Kita sebagai pelajar perlu mengamalkan prinsip Rukun Negara dalam kehidupan seharian, contohnya Kesopanan dan Kesusilaan. Jika semua orang melaksanakan tanggungjawab masing-masing, sudah pasti Malaysia akan menjadi lebih aman dan maju.
=====VOCABULARY=====
kena ||| perlu ||| DBP formal term
pasal ||| mengenai ||| DBP formal term
banyak gila ||| pelbagai ||| DBP formal term
so ||| Oleh itu ||| formal connector
actually ||| Sebenarnya ||| DBP formal term
takde ||| tiada ||| DBP formal term
je ||| sahaja ||| DBP formal term
jugak ||| juga ||| DBP formal term
budak-budak ||| pelajar ||| DBP formal term
first ||| pertama ||| DBP formal term
group assignment ||| tugasan berkumpulan ||| DBP formal term
member ||| rakan ||| DBP formal term
judge ||| menilai ||| DBP formal term
open house ||| rumah terbuka ||| DBP formal term
lepak ||| berkumpul ||| DBP formal term`,
};
