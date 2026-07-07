import { Track, Playlist } from './types';

export const ADMIN_EMAIL = "st559504@gmail.com";

// Helper to assign admin email to static tracks
const adminTrack = (t: Partial<Track>): Track => ({
  ...t,
  uploaderEmail: ADMIN_EMAIL,
  uploaderName: "Myify Admin",
  uploadDate: "2024-01-01"
} as Track);

export const ALL_TRACKS: Track[] = [
  { title: "Aaj Din Chadheya", artist: "Rahat Fateh Ali Khan", src: "songs/AajDinChadheya.mp3", cover: "images/Aaj_Din_Chadheya.jpg", likes: 1245 },
  { title: "Humsafar", artist: "Akhil Sachdeva", src: "songs/Humsafar.mp3", cover: "images/Humsafar.jpg", likes: 987 },
  { title: "Har Pal Meri Yaad", artist: "Rahul Jain", src: "songs/HarPalMeriYaad.mp3", cover: "images/Har_Pal_Meri_Yaad.jpg", likes: 1530 },
  { title: "Saiyaara", artist: "Ahaan Panday & Aneet Padda", src: "songs/Saiyaara.mp3", cover: "images/Saiyaara.jpg", likes: 721 },
  { title: "Tere Ishq Mein", artist: "Aditya Yadav", src: "songs/TereIshqMein.mp3", cover: "images/Tere_Ishq_Mein.jpg", likes: 105 },
  { title: "Tujhe Kitna Chahne Lage", artist: "Arijit Singh", src: "songs/tujhe_kitna.mp3", cover: "images/tujhe_kitna.jpg", likes: 520 },
  { title: "Shayad", artist: "Arijit Singh", src: "songs/Shayad.mp3", cover: "images/shayad.jpg", likes: 815 },
  { title: "Tere Bina", artist: "A.R. Rahman", src: "songs/Tere_Bina.mp3", cover: "images/tere_bina.jpg", likes: 650 },
  { title: "Kesariya", artist: "Arijit Singh", src: "songs/Kesariya.mp3", cover: "images/kesariya.jpg", likes: 900 },
  { title: "Sooraj Dooba Hain", artist: "Arijit Singh", src: "songs/Sooraj_Dooba_Hain.mp3", cover: "images/sooraj.jpg", likes: 480 },
  { title: "Iktara", artist: "Amitabh Bhattacharya", src: "songs/Iktara.mp3", cover: "images/iktara.jpg", likes: 710 },
  { title: "Hawayein", artist: "Arijit Singh", src: "songs/Hawayein.mp3", cover: "images/hawayein.jpg", likes: 620 },
  { title: "Nazm Nazm", artist: "Arko", src: "songs/Nazm_Nazm.mp3", cover: "images/nazm_nazm.jpg", likes: 550 },
  { title: "Matargashti", artist: "Mohit Chauhan", src: "songs/MATARGASHTI.mp3", cover: "images/matargashti.jpg", likes: 780 },
  { title: "Illahi", artist: "Arijit Singh", src: "songs/Illahi.mp3", cover: "images/illahi.jpg", likes: 890 },
  { title: "Ae Dil Hai Mushkil", artist: "Arijit Singh", src: "songs/Ae_Dil_Hai_Mushkil.mp3", cover: "images/ae_dil_hai_muskil.jpg", likes: 1250 },
  { title: "Mera Intkam Dekhegi", artist: "Krishna Beura", src: "songs/Mera_Intkam_Dekhegi.mp3", cover: "images/intkam_dekhegi.jpg", likes: 980 },
  { title: "Shikayat", artist: "Mohit Chauhan", src: "songs/Shikayat.mp3", cover: "images/shikayat.jpg", likes: 1540 },
  { title: "Muskurane", artist: "Arijit Singh", src: "songs/Muskurana_bhi_tujhi_se_sikha_hai.mp3", cover: "images/muskurana_bhi_tujhi_se_sikha_hai.jpg", likes: 1100 },
  { title: "Arz Kiya Hai", artist: "MC Square", src: "songs/Arz_Kiya_Hai.mp3", cover: "images/Arz_Kiya_Hai.jpg", likes: 1320 },
  { title: "Phir Bhi Tumko Chaahunga", artist: "Arijit Singh", src: "songs/Phir_Bhi_Tumko_Chaahunga.mp3", cover: "images/phir_bhi_tumko_chahuga.jpg", likes: 950 },
  { title: "Sona Re", artist: "King", src: "songs/SONA_RE_BY_KING.mp3", cover: "images/sona_re.jpg", likes: 1400 },
  { title: "Hamari Adhuri Kahani", artist: "Arijit Singh", src: "songs/Hamari_Adhuri_Kahani.mp3", cover: "images/hamari_adhuri_kahani.jpg", likes: 880 },
  { title: "Ek Tarfa (Reprise)", artist: "Darshan Raval", src: "songs/Ek_Tarfa_Reprise.mp3", cover: "images/ek_tarfa_repries.jpg", likes: 1050 },
  { title: "Saanson Ko", artist: "Arijit Singh", src: "songs/Saanson_Ko.mp3", cover: "images/saanson_ko.jpg", likes: 1600 },
  { title: "Deewane Hum Nahi Hote", artist: "Kumar Sanu", src: "songs/Deewane_Hum_Nahi_Hote.mp3", cover: "images/diwane_hum_nahi_hote.jpg", likes: 15400 },
  { title: "Kaash Aisa Hota", artist: "Sonu Nigam", src: "songs/Kaash_Aisa_Hota.mp3", cover: "images/kaash_aisa_hota.jpg", likes: 12100 },
  { title: "Kabhi Main Kabhi Tum", artist: "Kumar Sanu", src: "songs/Kabhi_Ma_Kabhi_Tum.mp3", cover: "images/kabhi_main_kabhi_tum.jpg", likes: 18500 },
  { title: "Main Woh Chand", artist: "Darshan Raval", src: "songs/Main_Woh_Chand.mp3", cover: "images/main_wo_chand.jpg", likes: 16200 },
  { title: "Tu Hai Yahan", artist: "Jubin Nautiyal", src: "songs/TU_HAI_YAHAN.mp3", cover: "images/tu_hain_yahan.jpg", likes: 14900 },
  { title: "Tum Agar Maanoge Toh Maan Jaunga", artist: "Arijit Singh", src: "songs/Tum_Agar_Manoge_Toh_Maan_Jaunga.mp3", cover: "images/tum_aagar_manaoge.jpg", likes: 11800 },
  { title: "Kabhi Kabhi", artist: "Mukesh", src: "songs/KABHI_KABHI.mp3", cover: "images/kabhi_kabhi.jpg", likes: 13700 },
  { title: "Nafrat", artist: "Neha Kakkar", src: "songs/Nafrat.mp3", cover: "images/nafrat.jpg", likes: 10500 },
  { title: "Tera Hone Laga Hoon", artist: "Atif Aslam", src: "songs/Tera_Hone_Laga_Hoon.mp3", cover: "images/tera_hone_laga_hun.jpg", likes: 17300 },
  { title: "Tum Kya Mile", artist: "Arijit Singh, Shreya Ghoshal", src: "songs/Tum_Kya_Mile.mp3", cover: "images/tum_kya_mile.jpg", likes: 9900 },
  { title: "Dooron Dooron", artist: "Zaeden", src: "songs/Dooron_Dooron.mp3", cover: "images/dooron_dooron.jpg", likes: 1200 },
  { title: "Labon Ko", artist: "K.K.", src: "songs/Labon_Ko.mp3", cover: "images/labon_ko.jpg", likes: 950 },
  { title: "Afusic", artist: "Aditya Rikhari", src: "songs/Afusic.mp3", cover: "images/afusic.jpg", likes: 1550 },
  { title: "Lo Maan Liya", artist: "Arijit Singh", src: "songs/Lo_Maan_Liya_Humne.mp3", cover: "images/lo_maan_liya.jpg", likes: 880 },
  { title: "Tera Mera Rishta Purana", artist: "Mustafa Zahid", src: "songs/TERA_MERA_RISHTA_PURANA.mp3", cover: "images/tera_mera_rishta_purana.jpg", likes: 1100 },
  { title: "Duniyaa", artist: "Akhil & Dhvani Bhanushali", src: "songs/Duniyaa.mp3", cover: "images/duniyaa.jpg", likes: 720 },
  { title: "Dil Ke Paas", artist: "Kishore Kumar", src: "songs/Dil_Ke_Paas.mp3", cover: "images/dil_Ke_Paas.jpg", likes: 1300 },
  { title: "Sajni", artist: "Arijit Singh", src: "songs/Sajni.mp3", cover: "images/sajni.jpg", likes: 990 },
  { title: "Tu Hai Kahan", artist: "AUR", src: "songs/Tu_Hai_Kahan.mp3", cover: "images/tu_hai_kahan.jpg", likes: 1050 },
  { title: "Dhun", artist: "Amit Trivedi", src: "songs/Dhun.mp3", cover: "images/dhun.jpg", likes: 810 }
].map(t => adminTrack(t));

export const PLAYLISTS: Playlist[] = [
  {
    id: 'chillvibes',
    name: 'Chill Vibes',
    desc: 'Playlist • 45 songs',
    cover: 'images/Chill_Vibes.jpg',
    tracks: ALL_TRACKS.slice(5, 15)
  },
  {
    id: 'tophits',
    name: 'Top Hits',
    desc: 'Playlist • Various',
    cover: 'images/Top_Hits.jpg',
    tracks: ALL_TRACKS.slice(25, 35)
  },
  {
    id: 'workout',
    name: 'Workout',
    desc: 'Playlist • Energetic',
    cover: 'images/Workout.jpg',
    tracks: ALL_TRACKS.slice(15, 25)
  },
  {
    id: 'focus',
    name: 'Focus',
    desc: 'Playlist • Instrumental',
    cover: 'images/Focus.jpg',
    tracks: ALL_TRACKS.slice(35, 45)
  }
];

export const RECENT_TRACKS = [
  { song: 'Song A', artist: 'Artist 1' },
  { song: 'Song B', artist: 'Artist 2' },
  { song: 'Song C', artist: 'Artist 3' }
];

export const INSTAGRAM_LINK = (window as any).MYIFY_CONFIG?.INSTAGRAM_LINK || "https://www.instagram.com/sumit_thakur0o?igsh=NHlzbXFxa3J0dzA1";
export const DEV_INSTAGRAM_HANDLE = (window as any).MYIFY_CONFIG?.DEV_INSTAGRAM_HANDLE || "sumit";
