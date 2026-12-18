export interface RoleCard {
  id: string;
  title: string;
  personaName: string;
  region: string;
  portraitUrl: string;
  facts: [string, string, string];
  antiLeakRules: string;
  subtleClues: string[];
  openingGreeting: string;
}

export interface CheatSheetPhrase {
  category: 'pembuka' | 'penutup';
  sunda: string;
  indo: string;
}

export interface KosakataPair {
  loma: string;
  lemesSorangan: string;
  lemesBatur: string;
  arti: string;
}

export const ARTWORK_PATHS = {
  titleBackdrop: '/src/assets/images/title_pendopo_backdrop_1797605909318.jpg',
  silhouetteMisterius: '/src/assets/images/silhouette_misterius_1797605909281.jpg',
} as const;

export const ROLE_CARDS: RoleCard[] = [
  {
    id: 'patani-kopi',
    title: 'Patani Kopi Garut',
    personaName: 'Mang Dadang',
    region: 'Léréng Gunung Papandayan, Garut',
    portraitUrl: '/src/assets/images/portrait_patani_kopi_1797605910785.jpg',
    facts: [
      'Ngokolakeun kebon pepelakan di dataran luhur 1.300 mdpl anu hawana tiis tur jempling.',
      'Unggal usum panén kudu milih buah beureum asak (petik merah) hiji-hiji tuluy dipoé di buruan.',
      'Tangtangan panggedéna nyaéta hujan gedé waktu moé sarta ngajaga kualitas rasa sangkan payu ka kota.',
    ],
    antiLeakRules:
      'Ulah pisan nyebat kecap "patani", "petani", "kopi", "arabika", "kebon kopi", atanapi "Garut" sacara langsung. Anggo istilah lemes sapertos "pepelakan di gunung", "buah beureum leutik", "hasil bumi anu sok diseduh isuk-isuk", sareng "lembur di Priangan Kidul".',
    subtleClues: [
      'Isuk-isuk geus nanjak ka lamping gunung bari mawa tolombong.',
      'Nu dipetik téh ukur buah anu warnana geus beureum kolot.',
      'Lamun halodo, buruan imah pinuh ku siki anu keur dipoé.',
    ],
    openingGreeting:
      'Sampurasun, barudak. Hapunten sim kuring nembé sumping ti lamping gunung. Mangga upami badé naroskeun perkawis padamelan sapopoé mah, mung kalayan basa anu merenah nya.',
  },
  {
    id: 'pengrajin-batik',
    title: 'Pengrajin Batik Tulis',
    personaName: 'Bu Imas',
    region: 'Kampung Karajinan Priangan',
    portraitUrl: '/src/assets/images/portrait_pengrajin_batik_1797605911394.jpg',
    facts: [
      'Ngagambar pola tradisional Sunda sapertos Merak Ngibing dina lawon bodas maké pakakas tambaga leutik.',
      'Kudu sabar ngalaksanakeun prosés pewarnaan sababaraha kali tuluy ngaleburkeun lilin ku cai ngagolak.',
      'Hiji lambar karya leungeun butuh waktu dua minggu nepi ka dua bulan gumantung kana rumitna motif.',
    ],
    antiLeakRules:
      'Ulah pisan nyebat kecap "batik", "canting", "malam", atanapi "pembatik" sacara langsung. Anggo gambaran sapertos "ngagambar dina lawon bodas", "cairan haneut tina parabot tambaga alit", "motif kasenian Sunda", sareng "prosésna butuh kasabaran mingguan".',
    subtleClues: [
      'Leungeun kudu ajeg sangkan cairan haneut teu ngeclak salah tempat.',
      'Satungtung can bérés dicelup warna, lilin panutupna can meunang dileungitkeun.',
      'Pola gambarna sok nyokot inspirasi tina sasatoan jeung tutuwuhan Tatar Sunda.',
    ],
    openingGreeting:
      'Wilujeng siang, anaking. Hapunten upami panangan Ibu rada bau haseup kompor leutik. Mangga, naon anu badé ditaroskeun? Ibu siap ngawaler lamun caritana sopan.',
  },
  {
    id: 'kepala-desa',
    title: 'Kepala Desa',
    personaName: 'Pa Haji Asep',
    region: 'Balé Lembur Tatar Sunda',
    portraitUrl: '/src/assets/images/portrait_kepala_desa_1797605911873.jpg',
    facts: [
      'Mimpin rempug warga pikeun ngatur pangwangunan jalan lembur, irigasi sawah, jeung posyandu.',
      'Jadi sasak aspirasi antara pupuhu RT/RW jeung pihak kacamatan unggal minggu.',
      'Ngajaga gotong royong (sabilulungan) sarta ngalayanan rupa-rupa serat kapentingan warga di balé.',
    ],
    antiLeakRules:
      'Ulah pisan nyebat kecap "kepala desa", "kuwu", "lurah", "kantor desa", atanapi "kades" sacara langsung. Anggo istilah sapertos "ngurus kapentingan sakampung", "ngariung jeung sesepuh katut warga di balé", "nanda tangan serat warga", sareng "ngatur pangwangunan lembur".',
    subtleClues: [
      'Unggal poé Senén sok aya apel jeung rapat ngabahas kabutuhan warga sakampung.',
      'Loba warga datang ka balé pikeun ménta surat keterangan atawa nepikeun kahayang.',
      'Dipilih langsung ku warga lembur pikeun mingpin sawatara taun ka hareup.',
    ],
    openingGreeting:
      'Sampurasun, para nonoman. Punten Bapa nembe réngsé ngariung sareng warga di balé. Mangga naros kalayan tatakrama Sunda anu saé, insyaallah ku Bapa diwaler.',
  },
  {
    id: 'umkm-kuliner',
    title: 'Pelaku UMKM Kuliner',
    personaName: 'Bi Neneng',
    region: 'Sentra Olahan Lembur Sunda',
    portraitUrl: '/src/assets/images/portrait_umkm_kuliner_1797605909408.jpg',
    facts: [
      'Hudang subuh unggal poé pikeun ngolah bahan pangan lokal sapertos sampeu, ketan, jeung gula kawung di dapur produksi.',
      'Ngamumulé rasa karuhun bari ngaropéa bungkusna sangkan rapih pikeun oléh-oléh sarta jualan daring.',
      'Ngatur modal poéan bahan baku anu hargana sok naék-turun sarta ngalayanan pesenan toko.',
    ],
    antiLeakRules:
      'Ulah pisan nyebat kecap "UMKM", "kuliner", "dodol", "dagang kadaharan", atanapi "katering" sacara langsung. Anggo gambaran sapertos "ngolah hasil tatanén di dapur ti subuh", "ngajaga rasa amis atawa gurih warisan nini", sareng "ngirim bungkus rapih ka toko oléh-oléh".',
    subtleClues: [
      'Ti tabuh opat subuh hawu jeung katél gedé di dapur geus mimiti hurung.',
      'Bahan utamana meunang meuli ti tatangga anu melak sampeu jeung nyadap lahang.',
      'Ayeuna bungkusanana geus maké stiker mérek sorangan sangkan bisa dikirim ka luar kota.',
    ],
    openingGreeting:
      'Rampés, kasép, geulis! Punten Bibi nembé réngsé ngabungkusan pesenan di dapur. Sok mangga bilih aya anu badé ditaroskeun, ulah isin-isin nya.',
  },
  {
    id: 'seniman-angklung',
    title: 'Seniman Angklung',
    personaName: 'Kang Raka',
    region: 'Saung Kasenian Priangan, Bandung',
    portraitUrl: '/src/assets/images/portrait_seniman_angklung_1797607315959.jpg',
    facts: [
      'Milih bahan tutuwuhan leuweung hideung anu geus kolot tuluy digaringkeun mangbulan-bulan sangkan sorana nyaring.',
      'Ngaraut jeung nyetél potongan-potonganana dumasar kana tangga nada da-mi-na-ti-la katut diatonis.',
      'Ngajar barudak ngora jeung tamu maén bareng kalayan kompak sabab hiji jalma ngan nyekel hiji sora.',
    ],
    antiLeakRules:
      'Ulah pisan nyebat kecap "angklung", "seniman angklung", "awi", "bambu", atanapi "saung" sacara langsung. Anggo istilah sapertos "ngolah tutuwuhan jangkung nu loba bukuan", "sorana ngageter lamun digoyangkeun", sareng "kudu maén babarengan sabab hiji leungeun ukur nyekel hiji nada".',
    subtleClues: [
      'Unggal potongan kudu diraut ipis saeutik-saeutik sangkan nadana pas teu sumbang.',
      'Alat ieu moal bisa ngahasilkeun lagu lamun dimaénkeun sorangan wungkul tanpa babaturan.',
      'Lamun digoyangkeun lalaunan, sorana ngageter pinuh ku harmoni lembur Sunda.',
    ],
    openingGreeting:
      'Sampurasun, barudak! Hapunten Akang nembé réngsé ngalatih tamu di buruan kasenian. Mangga upami badé tumaros perkawis kasabaran ngawangun harmoni, sok kalayan basa anu merenah.',
  },
];

export const CHEAT_SHEET_PHRASES: CheatSheetPhrase[] = [
  {
    category: 'pembuka',
    sunda: 'Sampurasun, punten ngiring naros ka Bapa/Ibu.',
    indo: 'Permisi, mohon izin bertanya kepada Bapak/Ibu.',
  },
  {
    category: 'pembuka',
    sunda: 'Wilujeng siang, sim kuring nyuhunkeun widi badé tumaros.',
    indo: 'Selamat siang, saya memohon izin hendak bertanya.',
  },
  {
    category: 'pembuka',
    sunda: 'Hapunten ngaganggu waktosna, dupi Bapa/Ibu téh...',
    indo: 'Maaf mengganggu waktunya, kalau boleh tahu Bapak/Ibu...',
  },
  {
    category: 'penutup',
    sunda: 'Hatur nuhun kana waktos sareng waleranana, mangga.',
    indo: 'Terima kasih atas waktu dan jawabannya, silakan.',
  },
  {
    category: 'penutup',
    sunda: 'Sakitu patarosan ti sim kuring, hapunten bilih aya kalepatan.',
    indo: 'Sekian pertanyaan dari saya, mohon maaf bila ada kesalahan.',
  },
  {
    category: 'penutup',
    sunda: 'Nuhun pisan kana pituduhna, mugia Bapa/Ibu sehat salamina.',
    indo: 'Terima kasih banyak atas petunjuknya, semoga Bapak/Ibu sehat selalu.',
  },
];

export const KOSAKATA_PAIRS: KosakataPair[] = [
  { loma: 'nyaho', lemesSorangan: 'terang', lemesBatur: 'uninga', arti: 'tahu / mengetahui' },
  { loma: 'nanya', lemesSorangan: 'tumaros', lemesBatur: 'naros', arti: 'bertanya' },
  { loma: 'ngomong', lemesSorangan: 'nyarios', lemesBatur: 'nyanggem', arti: 'berbicara' },
  { loma: 'imah', lemesSorangan: 'rorompok', lemesBatur: 'bumi', arti: 'rumah' },
  { loma: 'gawé', lemesSorangan: 'damel', lemesBatur: 'padamelan', arti: 'bekerja / pekerjaan' },
  { loma: 'dahar', lemesSorangan: 'neda', lemesBatur: 'tuang', arti: 'makan' },
  { loma: 'indit', lemesSorangan: 'mios', lemesBatur: 'angkat', arti: 'pergi / berangkat' },
];

export const INITIAL_CHAT_CHOICES: string[] = [
  'Sampurasun, punten ngiring naros ka Bapa/Ibu. Dupi padamelan sapopoé téh naon waé? Hatur nuhun.',
  'Wilujeng siang, abdi hoyong terang kegiatan Bapak/Ibu unggal dinten naon waé nya?',
  'Eh, manéh gawéna naon unggal poé? Cik caritakeun ka urang!',
];

export function shuffleStringList(items: string[]): string[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

