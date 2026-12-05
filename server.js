import fs from 'node:fs';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { customAlphabet } from 'nanoid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = __dirname;

const ARCHA_QUESTION_BANK = [
  {
    id: 'q1',
    question: 'Eng sevimli milliy taomim qaysi?',
    options: ['Osh (Palov)', 'Somsa', 'Shashlik', 'Manti'],
  },
  {
    id: 'q2',
    question: 'Dam olish kunini qanday o\'tkazishni afzal ko\'raman?',
    options: ['Do\'stlar bilan ko\'chada', 'Uyda kino va serial ko\'rib', 'Uxlab dam olib', 'Sayohat va tabiatda'],
  },
  {
    id: 'q3',
    question: 'Menga qaysi ichimlik ko\'proq yoqadi?',
    options: ['Ko\'k yoki qora choy', 'Qahva (Kofe)', 'Gazli salqin ichimlik', 'Tabiiy sharbat'],
  },
  {
    id: 'q4',
    question: 'Men ko\'proq qaysi vaqtda faolman?',
    options: ['Erta tongda (Qushcha)', 'Tushdan keyin', 'Kechqurun', 'Yarim tunda (Boyqush)'],
  },
  {
    id: 'q5',
    question: 'Qaysi fasl menga eng ko\'p yoqadi?',
    options: ['Bahor 🌸', 'Yoz ☀️', 'Kuz 🍂', 'Qish ❄️'],
  },
  {
    id: 'q6',
    question: 'Telefonda eng ko\'p qaysi ilovada o\'tiraman?',
    options: ['Telegram', 'Instagram', 'YouTube', 'O\'yinlar'],
  },
  {
    id: 'q7',
    question: 'Meni eng tez nima xursand qiladi?',
    options: ['Mazali ovqat', 'Kutilmagan sovg\'a', 'Yaqin do\'stlar suhbati', 'Yaxshi musiqa'],
  },
  {
    id: 'q8',
    question: 'Orzuyimdagi sayohat manzili qayer?',
    options: ['Turkiya / Dubay', 'Yevropa (Parij, Rim)', 'Yaponiya / Koreya', 'Shveytsariya tog\'lari'],
  },
  {
    id: 'q9',
    question: 'Men qanday filmlarni sevib ko\'raman?',
    options: ['Komediya', 'Fantastika / Jangari', 'Detektiv / Triller', 'Drama / Romantika'],
  },
  {
    id: 'q10',
    question: 'Yangi yil kechasini qanday nishonlashni yaxshi ko\'raman?',
    options: ['Oila davrasida', 'Do\'stlar bilan katta bazmda', 'Sayohatda / tog\'da', 'Sokin va shinam muhitda'],
  },
  {
    id: 'q11',
    question: 'Xarakterimdagi eng kuchli tomonim qaysi?',
    options: ['Hazilkashlik', 'Sadoqat va ishonchlilik', 'Maqsadga intilish', 'Mehribonlik'],
  },
  {
    id: 'q12',
    question: 'Qaysi rang menga eng ko\'p yoqadi?',
    options: ['Qora / Oq', 'Ko\'k / Moviy', 'Yashil / Zumrad', 'Qizil / Oltin'],
  },
  {
    id: 'q13',
    question: 'Agar hozir 1 million dollar yutib olsam, birinchi nima qilardim?',
    options: ['Uy va mashina olardim', 'Biznes boshlardim', 'Dunyo bo\'ylab sayohat', 'Yaqinlarimga sovg\'alar'],
  },
  {
    id: 'q14',
    question: 'Meni eng ko\'p nima asabiylashtiradi?',
    options: ['Kechikish', 'Yolg\'on gapirish', 'Internet sekin ishlashi', 'Shovqin'],
  },
  {
    id: 'q15',
    question: 'Qaysi sport turi yoki mashg\'ulot menga yaqin?',
    options: ['Futbol', 'Fitnes / Yugurish', 'Shaxmat / Kibersport', 'Suzish / Sayr'],
  },
  {
    id: 'q16',
    question: 'Menga qaysi hayvon ko\'proq yoqadi?',
    options: ['Mushuk 🐱', 'Kuchuk 🐶', 'Ot 🐴', 'Panda / Quyon 🐼'],
  },
];

const TRIVIA_QUESTIONS = [
  {
    q: 'O\'zbekistonning eng baland cho\'qqisi qaysi?',
    options: ['Hazrati Sulton', 'Katta Chimyon', 'Bobotog\'', 'Qizilnura'],
    correct: 0,
  },
  {
    q: 'Qaysi sayyora Quyosh tizimida eng katta hisoblanadi?',
    options: ['Saturn', 'Yupiter', 'Neptun', 'Mars'],
    correct: 1,
  },
  {
    q: 'Telegram messenjeri qaysi yili ishga tushirilgan?',
    options: ['2011', '2013', '2015', '2010'],
    correct: 1,
  },
  {
    q: 'Toshkent metrosi Markaziy Osiyoda nechanchi bo\'lib ochilgan?',
    options: ['Birinchi', 'Ikkinchi', 'Uchinchi', 'To\'rtinchi'],
    correct: 0,
  },
  {
    q: 'Dunyodagi eng uzun daryo qaysi?',
    options: ['Amazonka / Nil', 'Missisipi', 'Amudaryo', 'Dunay'],
    correct: 0,
  },
  {
    q: 'Shaxmat taxtasida jami nechta katak bor?',
    options: ['48', '56', '64', '72'],
    correct: 2,
  },
  {
    q: 'O\'zbekistonda qaysi shahar "Gullar shahri" deb ataladi?',
    options: ['Samarqand', 'Namangan', 'Buxoro', 'Farg\'ona'],
    correct: 1,
  },
  {
    q: 'Inson tanasidagi eng katta organ qaysi?',
    options: ['Jigar', 'Teri', 'Miya', 'O\'pka'],
    correct: 1,
  },
  {
    q: 'Instagram dastlab qaysi yili taqdim etilgan?',
    options: ['2008', '2010', '2012', '2014'],
    correct: 1,
  },
  {
    q: 'Yangi yil archasini bezash an\'anasi qaysi davlatdan boshlangan?',
    options: ['Germaniya', 'Fransiya', 'Rossiya', 'AQSh'],
    correct: 0,
  },
  {
    q: 'Qaysi hayvon hech qachon sakray olmaydi?',
    options: ['Fil', 'Begemot', 'Karkidon', 'Jirafa'],
    correct: 0,
  },
  {
    q: 'Registon maydoni qaysi shaharda joylashgan?',
    options: ['Xiva', 'Buxoro', 'Samarqand', 'Shahrisabz'],
    correct: 2,
  },
  {
    q: '1 kunda nechta soniya bor?',
    options: ['36 000', '86 400', '64 800', '100 000'],
    correct: 1,
  },
  {
    q: 'Qaysi metall xona haroratida suyuq holatda bo\'ladi?',
    options: ['Simob', 'Oltin', 'Kumush', 'Alyuminiy'],
    correct: 0,
  },
  {
    q: 'Alisher Navoiy qaysi shaharda tug\'ilgan?',
    options: ['Samarqand', 'Hirot', 'Buxoro', 'Toshkent'],
    correct: 1,
  },
  {
    q: 'Futbol bo\'yicha Jahon chempionatini eng ko\'p yutgan davlat?',
    options: ['Argentina', 'Germaniya', 'Braziliya', 'Italiya'],
    correct: 2,
  },
];

const DRAW_WORDS = [
  { word: 'Archa', hint: 'Yangi yil ramzi' },
  { word: 'Osh', hint: 'Milliy taom' },
  { word: 'Samolyot', hint: 'Osmonda uchadi' },
  { word: 'Mushuk', hint: 'Uy hayvoni' },
  { word: 'Choynak', hint: 'Choy damlanadi' },
  { word: 'Quyosh', hint: 'Kunduzi nur sochadi' },
  { word: 'Futbol', hint: 'To\'p bilan o\'yin' },
  { word: 'Pitsa', hint: 'Italyan taomi' },
  { word: 'Gitara', hint: 'Musiqa asbobi' },
  { word: 'Telefon', hint: 'Qo\'limizdan tushmaydi' },
  { word: 'Qorbobo', hint: 'Sovg\'a olib keladi' },
  { word: 'Mashina', hint: '4 g\'ildirakli transport' },
  { word: 'Kitob', hint: 'Bilim manbai' },
  { word: 'Velosiped', hint: '2 g\'ildirakli' },
  { word: 'Muzqaymoq', hint: 'Yozda mazali' },
  { word: 'Raketa', hint: 'Kosmosga uchadi' },
  { word: 'Baliq', hint: 'Suvda yashaydi' },
  { word: 'Soat', hint: 'Vaqtni ko\'rsatadi' },
  { word: 'Yulduz', hint: 'Tunda porlaydi' },
  { word: 'Uy', hint: 'Yashash joyi' },
  { word: 'Qalpoq', hint: 'Bosh kiyim' },
  { word: 'Tish cho\'tkasi', hint: 'Ertalab kerak' },
  { word: 'Kamalak', hint: 'Yomg\'irdan keyin chiqadi' },
  { word: 'Piyola', hint: 'Choy ichiladi' },
];

const SPY_LOCATIONS = [
  { name: 'Choyxona', icon: '🫖', roles: ['Oshpaz', 'Mehmon', 'Ofitsiant', 'Choyxonachi'] },
  { name: 'Aeroport', icon: '✈️', roles: ['Uchuvchi', 'Yo\'lovchi', 'Styuardessa', 'Bojxonachi'] },
  { name: 'To\'yxona', icon: '🎉', roles: ['Boshlovchi', 'Xonanda', 'Mehmon', 'Fotograf'] },
  { name: 'Maktab', icon: '🏫', roles: ['O\'qituvchi', 'O\'quvchi', 'Direktor', 'Qorovul'] },
  { name: 'Kino teatri', icon: '🎬', roles: ['Tomoshabin', 'Kassir', 'Popkorn sotuvchi', 'Operator'] },
  { name: 'Metro bekati', icon: '🚇', roles: ['Mashinist', 'Yo\'lovchi', 'Nazoratchi', 'Sayyoh'] },
  { name: 'Bozor', icon: '🍉', roles: ['Sotuvchi', 'Xaridor', 'Aravakash', 'Tarozi egasi'] },
  { name: 'Shifoxona', icon: '🏥', roles: ['Shifokor', 'Hamshira', 'Bemor', 'Farmatsevt'] },
  { name: 'Stadion', icon: '⚽', roles: ['Futbolchi', 'Hakam', 'Muxlis', 'Murabbiy'] },
  { name: 'Kosmik stansiya', icon: '🚀', roles: ['Kosmonavt', 'Muhandis', 'Kapitan', 'Olim'] },
  { name: 'Plyaj', icon: '🏖️', roles: ['Qutqaruvchi', 'Dam oluvchi', 'Muzqaymoqchi', 'Surfer'] },
  { name: 'Restoran', icon: '🍽️', roles: ['Bosh oshpaz', 'Ofitsiant', 'Mehmon', 'Musiqachi'] },
];

const TRUTH_QUESTIONS = [
  'Oxirgi marta kimga va nima uchun yolg\'on gapirgansan?',
  'Bu xonadagi kim bilan cho\'lga tushib qolishni xohlarding?',
  'Eng kulgili yoki hijolatli voqeangni aytib ber!',
  'Telefoningdagi eng oxirgi qidiruv (Google/YouTube) nima edi?',
  'Bolaligingdagi eng g\'alati orzuying nima edi?',
  'Qaysi qo\'shiqni yolg\'iz qolganingda baland ovozda aytasan?',
  'Agar 1 kunga ko\'rinmas bo\'lib qolsang, nima qilarding?',
  'Senga berilgan eng unutilmas sovg\'a qaysi?',
  'Bu yilgi eng katta maqsading nima?',
  'Maktab yoki universitetdagi eng esda qolarli sho\'xliging?',
  'Kimgadir aytishga uyalgan biror sirli iste\'doding bormi?',
  'Agar hozir ismingni o\'zgartirish kerak bo\'lsa, qaysi ismni tanlarding?',
];

const DARE_CHALLENGES = [
  'Kameraga qarab 10 soniya kulmasdan jiddiy turib ber! 😐',
  'Sevimli qo\'shig\'ingdan 1 qator kuylab ber! 🎤',
  'Xonadagi do\'stlarga 3 ta chiroyli maqtov (kompliment) ayt! ✨',
  'Eng yaqin turgan biror buyumni reklama qilib sotib ko\'r! 📺',
  'Qo\'ling bilan yurakcha ko\'rsatib, Yangi yil tilagi ayt! ❤️',
  '5 soniya ichida 3 ta mashhur o\'zbek taomini sanab ber! 🍲',
  'Biror hayvonning ovozini yoki harakatini taqlid qilib ber! 🐱',
  'Kameraga qarab eng zo\'r tabassumingni ko\'rsat va salom yo\'lla! 📸',
  'Keyingi 1 raund davomida har gapining oxirida "albatta!" deb qo\'sh! 😄',
  'Qo\'llaringni tepaga ko\'tarib 5 soniya raqsga tushib ber! 💃',
  'Xonadagi biror do\'sting haqida qisqa she\'r to\'qib ayt! 📝',
  'Tez aytish: "Oq choynakka ko\'k qopqoq"ni 3 marta tez ayt! 🗣️',
];

const BOT_PROFILES = [
  { name: 'Madina', avatar: '🦊', ornament: '⭐' },
  { name: 'Jasur', avatar: '🦁', ornament: '🎄' },
  { name: 'Nilufar', avatar: '🦋', ornament: '💎' },
  { name: 'Sardor', avatar: '🐺', ornament: '🔥' },
];

const TYPING_PHRASES = [
  'Yangi yil barchamizga baxt va omad olib kelsin',
  'Do\'stlar bilan birga o\'ynash har doim qiziqarli',
  'Toshkentdan Namangangacha yo\'l juda go\'zal',
  'Osh va issiq non o\'zbek dasturxonining bezagi',
  'Bugun eng tez yozgan ishtirokchi g\'olib bo\'ladi',
  'Qish faslida oppoq qor yog\'ishi juda chiroyli',
  'Katta maqsadlar kichik qadamlardan boshlanadi',
  'Video zvonokda do\'stlar bilan suhbat eng zo\'r dam',
  'Shaxmat va mantiqiy o\'yinlar aqlni charxlaydi',
  'Har bir kun yangi imkoniyat va quvonch beradi',
];

const BOMB_PREFIXES = [
  { prefix: 'SA', hint: 'Masalan: Salom, Samolyot, Samarqand' },
  { prefix: 'TO', hint: 'Masalan: Toshkent, Tog\', To\'p' },
  { prefix: 'MA', hint: 'Masalan: Maktab, Mashina, Manti' },
  { prefix: 'QO', hint: 'Masalan: Qor, Qorbobo, Qovun' },
  { prefix: 'BA', hint: 'Masalan: Bahor, Baliq, Bayroq' },
  { prefix: 'CH', hint: 'Masalan: Choy, Choynak, Chiroq' },
  { prefix: 'BO', hint: 'Masalan: Bozor, Bog\', Bola' },
  { prefix: 'DA', hint: 'Masalan: Daryo, Daftar, Davra' },
  { prefix: 'KU', hint: 'Masalan: Kuz, Kulgi, Kuchuk' },
  { prefix: 'OL', hint: 'Masalan: Olma, Oltin, Olov' },
];




const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedData() {
  const sampleQuestions = ARCHA_QUESTION_BANK.slice(0, 10).map((q, idx) => ({
    id: q.id,
    question: q.question,
    options: q.options,
    correctIndex: [0, 0, 1, 3, 3, 0, 2, 1, 0, 1][idx],
  }));

  return {
    trees: {
      davra26: {
        slug: 'davra26',
        creatorName: 'Azizbek',
        creatorAvatar: '🎅',
        theme: 'archa',
        title: 'Azizbekning Yangi yil archasi',
        createdAt: Date.now() - 86400000 * 2,
        questions: sampleQuestions,
        entries: [
          { id: 'e1', name: 'Madina', avatar: '🌟', ornamentColor: '#f59e0b', score: 10, total: 10, durationSec: 28, createdAt: Date.now() - 7200000 },
          { id: 'e2', name: 'Jasur', avatar: '🦁', ornamentColor: '#ef4444', score: 9, total: 10, durationSec: 34, createdAt: Date.now() - 6100000 },
          { id: 'e3', name: 'Nilufar', avatar: '🦋', ornamentColor: '#ec4899', score: 8, total: 10, durationSec: 31, createdAt: Date.now() - 5400000 },
          { id: 'e4', name: 'Sardor', avatar: '🚀', ornamentColor: '#3b82f6', score: 8, total: 10, durationSec: 42, createdAt: Date.now() - 4800000 },
          { id: 'e5', name: 'Dilnoza', avatar: '🎀', ornamentColor: '#a855f7', score: 7, total: 10, durationSec: 39, createdAt: Date.now() - 3600000 },
          { id: 'e6', name: 'Bekzod', avatar: '🎮', ornamentColor: '#10b981', score: 6, total: 10, durationSec: 45, createdAt: Date.now() - 2200000 },
          { id: 'e7', name: 'Zarina', avatar: '❄️', ornamentColor: '#06b6d4', score: 5, total: 10, durationSec: 50, createdAt: Date.now() - 1200000 },
        ],
      },
    },
    stats: {
      totalPlays: 24819,
      totalRooms: 1842,
    },
  };
}

let db = null;

function loadDB() {
  if (db) return db;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    db = createSeedData();
    saveDB();
    return db;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    db = JSON.parse(raw);
    if (!db.trees) db.trees = {};
    if (!db.trees.davra26) {
      db.trees.davra26 = createSeedData().trees.davra26;
    }
    if (!db.stats) db.stats = { totalPlays: 24819, totalRooms: 1842 };
  } catch {
    db = createSeedData();
    saveDB();
  }
  return db;
}

function saveDB() {
  if (!db) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function sortEntries(entries) {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if ((a.durationSec || 999) !== (b.durationSec || 999)) {
      return (a.durationSec || 999) - (b.durationSec || 999);
    }
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

function getTreePublic(slug) {
  const store = loadDB();
  const tree = store.trees[slug];
  if (!tree) return null;
  return {
    slug: tree.slug,
    creatorName: tree.creatorName,
    creatorAvatar: tree.creatorAvatar,
    theme: tree.theme || 'archa',
    title: tree.title,
    createdAt: tree.createdAt,
    questionCount: tree.questions.length,
    questions: tree.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
    })),
    entries: sortEntries(tree.entries),
  };
}


const makeSlug = customAlphabet('abcdefghjkmnpqrstuvwxyz23456789', 7);
const makeRoomCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);
const makeId = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 10);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

app.use(express.json({ limit: '1mb' }));

// Ensure preview iframe embedding and camera/mic permissions work cleanly
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Permissions-Policy', 'camera=*, microphone=*, display-capture=*');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ========================
// REST API — ARCHA & ROOMS
// ========================

app.get('/api/health', (req, res) => {
  const db = loadDB();
  res.json({
    ok: true,
    trees: Object.keys(db.trees).length,
    activeRooms: rooms.size,
    stats: db.stats,
  });
});

app.get('/api/questions/archa', (req, res) => {
  res.json({ questions: ARCHA_QUESTION_BANK });
});

app.get('/api/trees/featured', (req, res) => {
  const db = loadDB();
  const list = Object.values(db.trees)
    .sort((a, b) => (b.entries?.length || 0) - (a.entries?.length || 0))
    .slice(0, 6)
    .map((t) => ({
      slug: t.slug,
      creatorName: t.creatorName,
      creatorAvatar: t.creatorAvatar,
      theme: t.theme || 'archa',
      title: t.title,
      playerCount: t.entries.length,
      topFriend: sortEntries(t.entries)[0] || null,
    }));
  res.json({ trees: list, stats: db.stats });
});

app.post('/api/trees', (req, res) => {
  try {
    const { creatorName, creatorAvatar, theme, title, questions } = req.body || {};
    const cleanName = String(creatorName || '').trim().slice(0, 32);
    if (!cleanName) {
      return res.status(400).json({ error: 'Ismingizni kiriting' });
    }
    if (!Array.isArray(questions) || questions.length < 3 || questions.length > 15) {
      return res.status(400).json({ error: 'Kamida 3 ta, ko\'pi bilan 15 ta savol bo\'lishi kerak' });
    }

    const sanitized = questions.map((q, idx) => {
      const text = String(q.question || '').trim().slice(0, 140);
      const opts = Array.isArray(q.options)
        ? q.options.map((o) => String(o || '').trim().slice(0, 60)).filter(Boolean)
        : [];
      const correctIndex = Number.isInteger(q.correctIndex) ? q.correctIndex : 0;
      if (!text || opts.length < 2 || correctIndex < 0 || correctIndex >= opts.length) {
        throw new Error(`Savol #${idx + 1} noto'g'ri to'ldirilgan`);
      }
      return {
        id: q.id || `q${idx + 1}`,
        question: text,
        options: opts.slice(0, 4),
        correctIndex,
      };
    });

    const db = loadDB();
    let slug = makeSlug();
    while (db.trees[slug]) slug = makeSlug();

    db.trees[slug] = {
      slug,
      creatorName: cleanName,
      creatorAvatar: String(creatorAvatar || '🎄').slice(0, 8),
      theme: ['archa', 'cosmos', 'love'].includes(theme) ? theme : 'archa',
      title: String(title || `${cleanName}ning archasi`).trim().slice(0, 60),
      createdAt: Date.now(),
      questions: sanitized,
      entries: [],
    };
    saveDB();

    res.status(201).json({ slug, tree: getTreePublic(slug) });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Xatolik yuz berdi' });
  }
});

app.get('/api/trees/:slug', (req, res) => {
  const tree = getTreePublic(req.params.slug);
  if (!tree) {
    return res.status(404).json({ error: 'Bunday archa topilmadi' });
  }
  res.json({ tree });
});

app.post('/api/trees/:slug/play', (req, res) => {
  const db = loadDB();
  const tree = db.trees[req.params.slug];
  if (!tree) {
    return res.status(404).json({ error: 'Bunday archa topilmadi' });
  }

  const { name, avatar, ornamentColor, answers, durationSec } = req.body || {};
  const cleanName = String(name || '').trim().slice(0, 28);
  if (!cleanName) {
    return res.status(400).json({ error: 'Ismingizni kiriting' });
  }
  if (!Array.isArray(answers) || answers.length !== tree.questions.length) {
    return res.status(400).json({ error: 'Barcha savollarga javob bering' });
  }

  let score = 0;
  const breakdown = tree.questions.map((q, idx) => {
    const picked = answers[idx];
    const isCorrect = picked === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      question: q.question,
      pickedIndex: picked,
      correctIndex: q.correctIndex,
      correctText: q.options[q.correctIndex],
      isCorrect,
    };
  });

  const entry = {
    id: makeId(),
    name: cleanName,
    avatar: String(avatar || '⭐').slice(0, 8),
    ornamentColor: String(ornamentColor || '#f59e0b').slice(0, 20),
    score,
    total: tree.questions.length,
    durationSec: Math.max(3, Math.min(600, Math.round(Number(durationSec) || 30))),
    createdAt: Date.now(),
  };

  tree.entries.push(entry);
  db.stats.totalPlays = (db.stats.totalPlays || 0) + 1;
  saveDB();

  const sorted = sortEntries(tree.entries);
  const rank = sorted.findIndex((e) => e.id === entry.id) + 1;

  res.json({
    entry,
    rank,
    totalPlayers: sorted.length,
    breakdown,
    tree: getTreePublic(tree.slug),
  });
});

// ========================
// LIVE MULTIPLAYER ROOMS
// ========================

const rooms = new Map();

function createRoomObject(code) {
  return {
    code,
    createdAt: Date.now(),
    hostId: null,
    players: new Map(), // id -> { id, name, avatar, score, isBot, inCall, camOn, micOn }
    messages: [],
    activeGame: 'lobby', // lobby | archa-live | trivia | draw | spy | reflex | truth-dare
    gameState: null,
    timers: [],
  };
}

function clearRoomTimers(room) {
  for (const t of room.timers) clearTimeout(t);
  room.timers = [];
}

function scheduleRoomTimer(room, fn, ms) {
  const t = setTimeout(() => {
    room.timers = room.timers.filter((x) => x !== t);
    fn();
  }, ms);
  room.timers.push(t);
  return t;
}

function serializeRoom(room) {
  const players = Array.from(room.players.values()).sort((a, b) => b.score - a.score);
  let publicGameState = room.gameState;

  // Sanitize secret info for certain games
  if (room.activeGame === 'draw' && room.gameState) {
    const { word, ...rest } = room.gameState;
    publicGameState = {
      ...rest,
      wordLength: word ? word.length : 0,
      maskedWord: word
        ? word
            .split('')
            .map((ch) => (ch === ' ' ? '  ' : '_'))
            .join(' ')
        : '',
    };
  } else if (room.activeGame === 'spy' && room.gameState) {
    const { secretLocation, spyId, rolesMap, ...rest } = room.gameState;
    publicGameState = {
      ...rest,
      revealedLocation: room.gameState.phase === 'result' ? secretLocation : null,
      revealedSpyId: room.gameState.phase === 'result' ? spyId : null,
    };
  } else if (room.activeGame === 'archa-live' && room.gameState) {
    const { hostAnswer, ...rest } = room.gameState;
    publicGameState = {
      ...rest,
      hostPicked: hostAnswer !== null && hostAnswer !== undefined,
      revealedAnswer: room.gameState.phase === 'reveal' ? hostAnswer : null,
    };
  }

  return {
    code: room.code,
    hostId: room.hostId,
    players,
    messages: room.messages.slice(-40),
    activeGame: room.activeGame,
    gameState: publicGameState,
  };
}

function broadcastRoom(room) {
  io.to(room.code).emit('room:state', serializeRoom(room));
}

function addSystemMessage(room, text) {
  const msg = {
    id: makeId(),
    system: true,
    text,
    ts: Date.now(),
  };
  room.messages.push(msg);
  if (room.messages.length > 60) room.messages.shift();
  io.to(room.code).emit('room:chat-message', msg);
}

app.post('/api/rooms', (req, res) => {
  let code = makeRoomCode();
  while (rooms.has(code)) code = makeRoomCode();
  const room = createRoomObject(code);
  rooms.set(code, room);

  const db = loadDB();
  db.stats.totalRooms = (db.stats.totalRooms || 0) + 1;
  saveDB();

  res.status(201).json({ code });
});

app.get('/api/rooms/:code', (req, res) => {
  const code = String(req.params.code || '').toUpperCase();
  const room = rooms.get(code);
  if (!room) {
    return res.json({ exists: false, code });
  }
  res.json({
    exists: true,
    code: room.code,
    playerCount: room.players.size,
    activeGame: room.activeGame,
  });
});

// ========================
// GAME ENGINES
// ========================

function pickRandom(arr, count = 1) {
  const copy = [...arr];
  const out = [];
  while (copy.length && out.length < count) {
    const i = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(i, 1)[0]);
  }
  return out;
}

// 1. LIVE ARCHA GAME ("Kim meni yaxshi biladi?" in room)
function startRoomArcha(room) {
  clearRoomTimers(room);
  const realPlayers = Array.from(room.players.values()).filter((p) => !p.isBot);
  const spotlight = realPlayers[0] || Array.from(room.players.values())[0];
  if (!spotlight) return;

  const questions = pickRandom(ARCHA_QUESTION_BANK, 5);
  room.activeGame = 'archa-live';
  room.gameState = {
    spotlightId: spotlight.id,
    spotlightName: spotlight.name,
    spotlightAvatar: spotlight.avatar,
    questions,
    round: 0,
    phase: 'host-pick', // host-pick -> guessing -> reveal -> finished
    hostAnswer: null,
    guesses: {}, // playerId -> optionIndex
    roundScores: {},
  };
  addSystemMessage(room, `🎄 Jonli Archa boshlandi! Qahramon: ${spotlight.name}`);
  broadcastRoom(room);
}

function advanceRoomArchaGuess(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'archa-live') return;
  gs.phase = 'guessing';
  gs.guesses = {};
  broadcastRoom(room);

  // Bots guess after 1.5 - 3.5s
  for (const p of room.players.values()) {
    if (p.isBot && p.id !== gs.spotlightId) {
      scheduleRoomTimer(room, () => {
        if (room.activeGame !== 'archa-live' || room.gameState?.phase !== 'guessing') return;
        const q = gs.questions[gs.round];
        const guess = Math.random() < 0.45 ? gs.hostAnswer : Math.floor(Math.random() * q.options.length);
        gs.guesses[p.id] = guess;
        checkRoomArchaAllGuessed(room);
      }, 1400 + Math.random() * 2400);
    }
  }

  scheduleRoomTimer(room, () => {
    if (room.activeGame === 'archa-live' && room.gameState?.phase === 'guessing') {
      revealRoomArchaRound(room);
    }
  }, 15000);
}

function checkRoomArchaAllGuessed(room) {
  const gs = room.gameState;
  const guessers = Array.from(room.players.values()).filter((p) => p.id !== gs.spotlightId);
  if (guessers.length > 0 && guessers.every((p) => gs.guesses[p.id] !== undefined)) {
    clearRoomTimers(room);
    revealRoomArchaRound(room);
  } else {
    broadcastRoom(room);
  }
}

function revealRoomArchaRound(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'archa-live') return;
  gs.phase = 'reveal';
  for (const [pid, picked] of Object.entries(gs.guesses)) {
    if (picked === gs.hostAnswer) {
      const p = room.players.get(pid);
      if (p) p.score += 100;
      gs.roundScores[pid] = (gs.roundScores[pid] || 0) + 1;
    }
  }
  broadcastRoom(room);

  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'archa-live') return;
    if (gs.round + 1 < gs.questions.length) {
      gs.round += 1;
      gs.phase = 'host-pick';
      gs.hostAnswer = null;
      gs.guesses = {};
      broadcastRoom(room);
    } else {
      gs.phase = 'finished';
      broadcastRoom(room);
    }
  }, 4500);
}

// 2. TRIVIA GAME (Tez Viktorina)
function startTriviaGame(room) {
  clearRoomTimers(room);
  const questions = pickRandom(TRIVIA_QUESTIONS, 6);
  room.activeGame = 'trivia';
  room.gameState = {
    questions,
    round: 0,
    phase: 'question', // question -> reveal -> finished
    roundStartAt: Date.now(),
    answers: {}, // playerId -> { option, points, timeMs }
    timeLimitSec: 15,
  };
  addSystemMessage(room, '⚡ Tez Viktorina boshlandi! 6 ta qiziqarli savol!');
  runTriviaRound(room);
}

function runTriviaRound(room) {
  clearRoomTimers(room);
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'trivia') return;
  gs.phase = 'question';
  gs.roundStartAt = Date.now();
  gs.answers = {};
  broadcastRoom(room);

  // Schedule bots
  for (const p of room.players.values()) {
    if (p.isBot) {
      const delay = 1800 + Math.random() * 5500;
      scheduleRoomTimer(room, () => {
        if (room.activeGame !== 'trivia' || room.gameState?.phase !== 'question') return;
        const q = gs.questions[gs.round];
        const opt = Math.random() < 0.6 ? q.correct : Math.floor(Math.random() * 4);
        submitTriviaAnswer(room, p.id, opt);
      }, delay);
    }
  }

  scheduleRoomTimer(room, () => {
    if (room.activeGame === 'trivia' && room.gameState?.phase === 'question') {
      revealTriviaRound(room);
    }
  }, gs.timeLimitSec * 1000);
}

function submitTriviaAnswer(room, playerId, optionIdx) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'trivia' || gs.phase !== 'question') return;
  if (gs.answers[playerId]) return;

  const q = gs.questions[gs.round];
  const elapsed = Date.now() - gs.roundStartAt;
  const correct = optionIdx === q.correct;
  const speedBonus = Math.max(0, Math.round((1 - elapsed / (gs.timeLimitSec * 1000)) * 50));
  const points = correct ? 100 + speedBonus : 0;

  gs.answers[playerId] = { option: optionIdx, correct, points, timeMs: elapsed };
  const player = room.players.get(playerId);
  if (player && points > 0) player.score += points;

  // Check if everyone answered
  if (Object.keys(gs.answers).length >= room.players.size) {
    clearRoomTimers(room);
    revealTriviaRound(room);
  } else {
    broadcastRoom(room);
  }
}

function revealTriviaRound(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'trivia') return;
  gs.phase = 'reveal';
  broadcastRoom(room);

  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'trivia') return;
    if (gs.round + 1 < gs.questions.length) {
      gs.round += 1;
      runTriviaRound(room);
    } else {
      gs.phase = 'finished';
      broadcastRoom(room);
    }
  }, 4000);
}

// 3. DRAW & GUESS (Chiz va Top — 3 rounds + Finale Podium!)
function startDrawGame(room, drawerId, roundNum = 1) {
  clearRoomTimers(room);
  const realPlayers = Array.from(room.players.values()).filter((p) => !p.isBot);
  const chosenDrawer =
    (drawerId && room.players.get(drawerId)) ||
    realPlayers[Math.floor(Math.random() * realPlayers.length)] ||
    Array.from(room.players.values())[0];
  if (!chosenDrawer) return;

  const picked = pickRandom(DRAW_WORDS, 1)[0];
  room.activeGame = 'draw';
  room.gameState = {
    round: roundNum,
    totalRounds: 3,
    drawerId: chosenDrawer.id,
    drawerName: chosenDrawer.name,
    word: picked.word,
    hint: picked.hint,
    phase: 'drawing', // drawing -> reveal -> finished
    guessedIds: [],
    strokes: [],
    endsAt: Date.now() + 70000,
  };

  addSystemMessage(room, `🎨 Chiz va Top (${roundNum}/3)! ${chosenDrawer.name} rasm chizmoqda...`);
  broadcastRoom(room);
  io.to(chosenDrawer.id).emit('draw:secret-word', { word: picked.word, hint: picked.hint });

  for (const p of room.players.values()) {
    if (p.isBot && p.id !== chosenDrawer.id) {
      scheduleRoomTimer(room, () => {
        if (room.activeGame !== 'draw' || room.gameState?.phase !== 'drawing') return;
        const guesses = ['Archa?', 'Quyosh?', 'Choynak?', 'Mushuk?', picked.word];
        const text = Math.random() < 0.35 ? picked.word : guesses[Math.floor(Math.random() * (guesses.length - 1))];
        handleDrawGuess(room, p, text);
      }, 20000 + Math.random() * 25000);
    }
  }

  scheduleRoomTimer(room, () => {
    if (room.activeGame === 'draw' && room.gameState?.phase === 'drawing') {
      endDrawRound(room);
    }
  }, 70000);
}

function handleDrawGuess(room, player, rawText) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'draw' || gs.phase !== 'drawing') return false;
  if (player.id === gs.drawerId || gs.guessedIds.includes(player.id)) return false;

  const guess = rawText.trim().toLowerCase().replace(/[?!.,]/g, '');
  const target = gs.word.trim().toLowerCase();
  if (guess === target) {
    gs.guessedIds.push(player.id);
    const pts = Math.max(60, 140 - (gs.guessedIds.length - 1) * 20);
    player.score += pts;
    const drawer = room.players.get(gs.drawerId);
    if (drawer) drawer.score += 40;
    addSystemMessage(room, `🎉 ${player.name} so'zni topdi! (+${pts} ball)`);
    io.to(room.code).emit('room:sfx', { type: 'correct' });

    const nonDrawers = Array.from(room.players.values()).filter((p) => p.id !== gs.drawerId);
    if (nonDrawers.length > 0 && gs.guessedIds.length >= nonDrawers.length) {
      clearRoomTimers(room);
      endDrawRound(room);
    } else {
      broadcastRoom(room);
    }
    return true;
  }
  return false;
}

function endDrawRound(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'draw') return;
  gs.phase = 'reveal';
  gs.revealedWord = gs.word;
  addSystemMessage(room, `🎨 Raund tugadi! Yashirin so'z: "${gs.word}"`);
  broadcastRoom(room);
}

// 4. SPY GAME (Josus)
function startSpyGame(room) {
  clearRoomTimers(room);
  const players = Array.from(room.players.values());
  if (players.length < 2) return;

  const loc = pickRandom(SPY_LOCATIONS, 1)[0];
  const spy = players[Math.floor(Math.random() * players.length)];
  const rolesMap = {};
  players.forEach((p, idx) => {
    rolesMap[p.id] = p.id === spy.id ? 'JOSUS 🕵️' : loc.roles[idx % loc.roles.length];
  });

  room.activeGame = 'spy';
  room.gameState = {
    phase: 'discuss', // discuss -> vote -> result
    secretLocation: loc,
    spyId: spy.id,
    spyName: spy.name,
    rolesMap,
    locationsList: SPY_LOCATIONS.map((l) => ({ name: l.name, icon: l.icon })),
    votes: {}, // voterId -> targetId
    endsAt: Date.now() + 180000,
  };

  addSystemMessage(room, '🕵️ Josus o\'yini boshlandi! Video zvonokda savollar berib josusni toping!');
  broadcastRoom(room);

  // Privately emit role to each human socket
  for (const p of players) {
    if (!p.isBot) {
      io.to(p.id).emit('spy:secret-role', {
        isSpy: p.id === spy.id,
        location: p.id === spy.id ? null : loc,
        role: rolesMap[p.id],
      });
    }
  }
}

function finishSpyVote(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'spy') return;
  clearRoomTimers(room);

  const tally = {};
  for (const targetId of Object.values(gs.votes)) {
    tally[targetId] = (tally[targetId] || 0) + 1;
  }
  let topTarget = null;
  let topCount = 0;
  for (const [tid, count] of Object.entries(tally)) {
    if (count > topCount) {
      topTarget = tid;
      topCount = count;
    }
  }

  const caughtSpy = topTarget === gs.spyId;
  gs.phase = 'result';
  gs.tally = tally;
  gs.caughtSpy = caughtSpy;

  if (caughtSpy) {
    for (const p of room.players.values()) {
      if (p.id !== gs.spyId) p.score += 100;
    }
    addSystemMessage(room, `🕵️ Josus (${gs.spyName}) ushlandi! Tinch aholi g'olib!`);
  } else {
    const spyPlayer = room.players.get(gs.spyId);
    if (spyPlayer) spyPlayer.score += 150;
    addSystemMessage(room, `😈 Josus (${gs.spyName}) g'alaba qozondi! Joy: ${gs.secretLocation.name}`);
  }
  broadcastRoom(room);
}

// 5. REFLEX DUEL (Tezkor Duel)
const REFLEX_EMOJIS = ['🌟', '🔥', '🎄', '⚡', '👑', '🎯', '🚀', '💎'];

function startReflexGame(room) {
  clearRoomTimers(room);
  room.activeGame = 'reflex';
  room.gameState = {
    round: 1,
    totalRounds: 5,
    phase: 'waiting', // waiting -> go -> round-result -> finished
    targetEmoji: '⚡',
    grid: [],
    goAt: null,
    hits: [], // { playerId, name, avatar, ms }
  };
  addSystemMessage(room, '⚡ Tezkor Duel boshlandi! Yashil signal va nishonni eng tez bosing!');
  runReflexRound(room);
}

function runReflexRound(room) {
  clearRoomTimers(room);
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'reflex') return;
  gs.phase = 'waiting';
  gs.hits = [];
  const shuffled = pickRandom(REFLEX_EMOJIS, 6);
  gs.targetEmoji = shuffled[0];
  gs.grid = pickRandom(shuffled, 6);
  broadcastRoom(room);

  const waitMs = 1800 + Math.floor(Math.random() * 2600);
  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'reflex') return;
    gs.phase = 'go';
    gs.goAt = Date.now();
    broadcastRoom(room);

    // Bots tap after 420-1200ms
    for (const p of room.players.values()) {
      if (p.isBot) {
        const botMs = 420 + Math.floor(Math.random() * 850);
        scheduleRoomTimer(room, () => {
          if (room.activeGame !== 'reflex' || room.gameState?.phase !== 'go') return;
          recordReflexHit(room, p.id, botMs);
        }, botMs);
      }
    }

    scheduleRoomTimer(room, () => {
      if (room.activeGame === 'reflex' && room.gameState?.phase === 'go') {
        finishReflexRound(room);
      }
    }, 5500);
  }, waitMs);
}

function recordReflexHit(room, playerId, explicitMs = null) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'reflex' || gs.phase !== 'go') return;
  if (gs.hits.some((h) => h.playerId === playerId)) return;

  const p = room.players.get(playerId);
  if (!p) return;
  const ms = explicitMs !== null ? explicitMs : Math.max(90, Date.now() - gs.goAt);
  gs.hits.push({ playerId: p.id, name: p.name, avatar: p.avatar, ms });
  gs.hits.sort((a, b) => a.ms - b.ms);

  if (gs.hits.length >= room.players.size) {
    clearRoomTimers(room);
    finishReflexRound(room);
  } else {
    broadcastRoom(room);
  }
}

function finishReflexRound(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'reflex') return;
  gs.phase = 'round-result';
  gs.hits.forEach((h, idx) => {
    const p = room.players.get(h.playerId);
    if (p) p.score += Math.max(20, 100 - idx * 25);
  });
  broadcastRoom(room);

  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'reflex') return;
    if (gs.round < gs.totalRounds) {
      gs.round += 1;
      runReflexRound(room);
    } else {
      gs.phase = 'finished';
      broadcastRoom(room);
    }
  }, 3200);
}

// 6. TRUTH OR DARE WHEEL (Haqiqat yoki Harakat — 5 spins + Finale Podium)
function startTruthDare(room) {
  clearRoomTimers(room);
  room.activeGame = 'truth-dare';
  room.gameState = {
    phase: 'playing', // playing | finished
    spinning: false,
    selectedPlayerId: null,
    selectedPlayerName: null,
    selectedPlayerAvatar: null,
    mode: null,
    prompt: null,
    spinCount: 0,
    totalSpins: 5,
  };
  addSystemMessage(room, '🎡 Haqiqat yoki Harakat g\'ildiragi ochildi! 5 raund!');
  broadcastRoom(room);
}

// 7. X-O DUEL (Tic-Tac-Toe 3-round series + Finale Podium)
const XO_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkXOWinner(board) {
  for (const [a, b, c] of XO_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every(Boolean)) return { winner: 'DRAW', line: [] };
  return null;
}

function startXOGame(room) {
  clearRoomTimers(room);
  const all = Array.from(room.players.values());
  if (!all.length) return;
  const pX = all[0];
  let pO = all[1];
  if (!pO) {
    // Auto-add a Bot opponent if playing solo!
    const botId = 'bot_madina';
    pO = {
      id: botId,
      name: 'Madina (Bot)',
      avatar: '🦊',
      score: 0,
      isBot: true,
      inCall: true,
      camOn: false,
      micOn: true,
    };
    room.players.set(botId, pO);
  }
  room.activeGame = 'xo';
  room.gameState = {
    round: 1,
    totalRounds: 3,
    phase: 'playing', // playing | round-result | finished
    board: Array(9).fill(null),
    turn: 'X',
    playerX: { id: pX.id, name: pX.name, avatar: pX.avatar, isBot: pX.isBot },
    playerO: { id: pO.id, name: pO.name, avatar: pO.avatar, isBot: pO.isBot },
    wins: { X: 0, O: 0 },
    winLine: [],
    lastWinner: null,
  };
  addSystemMessage(room, `⭕ X-O Dueli boshlandi: ${pX.name} (❌) vs ${pO.name} (⭕)`);
  broadcastRoom(room);
  maybeTriggerXOBotMove(room);
}

function maybeTriggerXOBotMove(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'xo' || gs.phase !== 'playing') return;
  const current = gs.turn === 'X' ? gs.playerX : gs.playerO;
  if (!current?.isBot) return;

  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'xo' || room.gameState?.phase !== 'playing') return;
    const b = gs.board;
    const mySym = gs.turn;
    const oppSym = mySym === 'X' ? 'O' : 'X';
    // Smart bot: win if possible, block if needed, else center/random
    const empties = b.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    if (!empties.length) return;

    let move = null;
    for (const sym of [mySym, oppSym]) {
      for (const idx of empties) {
        const copy = [...b];
        copy[idx] = sym;
        if (checkXOWinner(copy)?.winner === sym) {
          move = idx;
          break;
        }
      }
      if (move !== null) break;
    }
    if (move === null && empties.includes(4)) move = 4;
    if (move === null) move = empties[Math.floor(Math.random() * empties.length)];
    applyXOMove(room, current.id, move);
  }, 650);
}

function applyXOMove(room, playerId, cellIdx) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'xo' || gs.phase !== 'playing') return;
  if (cellIdx < 0 || cellIdx > 8 || gs.board[cellIdx] !== null) return;
  const current = gs.turn === 'X' ? gs.playerX : gs.playerO;
  if (current.id !== playerId) return;

  gs.board[cellIdx] = gs.turn;
  const res = checkXOWinner(gs.board);
  if (res) {
    gs.winLine = res.line;
    gs.lastWinner = res.winner;
    if (res.winner === 'X') {
      gs.wins.X += 1;
      const p = room.players.get(gs.playerX.id);
      if (p) p.score += 100;
    } else if (res.winner === 'O') {
      gs.wins.O += 1;
      const p = room.players.get(gs.playerO.id);
      if (p) p.score += 100;
    } else {
      const px = room.players.get(gs.playerX.id);
      const po = room.players.get(gs.playerO.id);
      if (px) px.score += 35;
      if (po) po.score += 35;
    }
    gs.phase = 'round-result';
    broadcastRoom(room);

    scheduleRoomTimer(room, () => {
      if (room.activeGame !== 'xo') return;
      if (gs.round < gs.totalRounds) {
        gs.round += 1;
        gs.board = Array(9).fill(null);
        gs.winLine = [];
        gs.lastWinner = null;
        gs.turn = gs.round % 2 === 1 ? 'X' : 'O';
        gs.phase = 'playing';
        broadcastRoom(room);
        maybeTriggerXOBotMove(room);
      } else {
        gs.phase = 'finished';
        broadcastRoom(room);
      }
    }, 2200);
  } else {
    gs.turn = gs.turn === 'X' ? 'O' : 'X';
    broadcastRoom(room);
    maybeTriggerXOBotMove(room);
  }
}

// 8. ROCK PAPER SCISSORS (Tosh-Qaychi-Qog'oz — 5 rounds + Finale Podium)
const RPS_CHOICES = ['rock', 'paper', 'scissors'];

function startRPSGame(room) {
  clearRoomTimers(room);
  room.activeGame = 'rps';
  room.gameState = {
    round: 1,
    totalRounds: 5,
    phase: 'picking', // picking | reveal | finished
    picks: {}, // playerId -> 'rock' | 'paper' | 'scissors'
    roundPoints: {},
    endsAt: Date.now() + 12000,
  };
  addSystemMessage(room, '✊ Tosh-Qaychi-Qog\'oz turniri boshlandi! 5 raund!');
  runRPSRound(room);
}

function runRPSRound(room) {
  clearRoomTimers(room);
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'rps') return;
  gs.phase = 'picking';
  gs.picks = {};
  gs.roundPoints = {};
  gs.endsAt = Date.now() + 12000;
  broadcastRoom(room);

  for (const p of room.players.values()) {
    if (p.isBot) {
      scheduleRoomTimer(room, () => {
        if (room.activeGame !== 'rps' || room.gameState?.phase !== 'picking') return;
        const pick = RPS_CHOICES[Math.floor(Math.random() * 3)];
        submitRPSPick(room, p.id, pick);
      }, 900 + Math.random() * 2000);
    }
  }

  scheduleRoomTimer(room, () => {
    if (room.activeGame === 'rps' && room.gameState?.phase === 'picking') {
      revealRPSRound(room);
    }
  }, 12000);
}

function submitRPSPick(room, playerId, choice) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'rps' || gs.phase !== 'picking') return;
  if (!RPS_CHOICES.includes(choice) || gs.picks[playerId]) return;
  gs.picks[playerId] = choice;

  if (Object.keys(gs.picks).length >= room.players.size) {
    clearRoomTimers(room);
    revealRPSRound(room);
  } else {
    broadcastRoom(room);
  }
}

function rpsBeats(a, b) {
  return (a === 'rock' && b === 'scissors') || (a === 'scissors' && b === 'paper') || (a === 'paper' && b === 'rock');
}

function revealRPSRound(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'rps') return;
  gs.phase = 'reveal';
  const entries = Object.entries(gs.picks);
  const pts = {};
  for (const [idA, choiceA] of entries) {
    let gained = 0;
    for (const [idB, choiceB] of entries) {
      if (idA === idB) continue;
      if (rpsBeats(choiceA, choiceB)) gained += 50;
      else if (choiceA === choiceB) gained += 15;
    }
    pts[idA] = gained;
    const p = room.players.get(idA);
    if (p) p.score += gained;
  }
  gs.roundPoints = pts;
  broadcastRoom(room);

  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'rps') return;
    if (gs.round < gs.totalRounds) {
      gs.round += 1;
      runRPSRound(room);
    } else {
      gs.phase = 'finished';
      broadcastRoom(room);
    }
  }, 3000);
}

// 9. TYPING SPEED RACE (Tez Yozish Poygasi — 4 rounds + Finale Podium)
function startTypingGame(room) {
  clearRoomTimers(room);
  const phrases = pickRandom(TYPING_PHRASES, 4);
  room.activeGame = 'typing';
  room.gameState = {
    phrases,
    round: 0,
    phase: 'racing', // racing | round-result | finished
    roundStartAt: Date.now(),
    finishers: [], // { playerId, name, avatar, sec, points }
    endsAt: Date.now() + 25000,
  };
  addSystemMessage(room, '⌨️ Tez Yozish Poygasi boshlandi! 4 ta gapni eng tez yozing!');
  runTypingRound(room);
}

function runTypingRound(room) {
  clearRoomTimers(room);
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'typing') return;
  gs.phase = 'racing';
  gs.finishers = [];
  gs.roundStartAt = Date.now();
  gs.endsAt = Date.now() + 25000;
  broadcastRoom(room);

  for (const p of room.players.values()) {
    if (p.isBot) {
      const botMs = 7500 + Math.floor(Math.random() * 8500);
      scheduleRoomTimer(room, () => {
        if (room.activeGame !== 'typing' || room.gameState?.phase !== 'racing') return;
        recordTypingFinish(room, p.id, botMs);
      }, botMs);
    }
  }

  scheduleRoomTimer(room, () => {
    if (room.activeGame === 'typing' && room.gameState?.phase === 'racing') {
      endTypingRound(room);
    }
  }, 25000);
}

function recordTypingFinish(room, playerId, explicitMs = null) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'typing' || gs.phase !== 'racing') return;
  if (gs.finishers.some((f) => f.playerId === playerId)) return;
  const p = room.players.get(playerId);
  if (!p) return;

  const ms = explicitMs !== null ? explicitMs : Math.max(800, Date.now() - gs.roundStartAt);
  const sec = Number((ms / 1000).toFixed(1));
  const points = Math.max(40, 120 - gs.finishers.length * 25);
  p.score += points;
  gs.finishers.push({ playerId: p.id, name: p.name, avatar: p.avatar, sec, points });

  if (gs.finishers.length >= room.players.size) {
    clearRoomTimers(room);
    endTypingRound(room);
  } else {
    broadcastRoom(room);
  }
}

function endTypingRound(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'typing') return;
  gs.phase = 'round-result';
  broadcastRoom(room);

  scheduleRoomTimer(room, () => {
    if (room.activeGame !== 'typing') return;
    if (gs.round + 1 < gs.phrases.length) {
      gs.round += 1;
      runTypingRound(room);
    } else {
      gs.phase = 'finished';
      broadcastRoom(room);
    }
  }, 3000);
}

// 10. WORD BOMB (Bomba So'z — 3 rounds + Finale Podium)
function startBombGame(room) {
  clearRoomTimers(room);
  room.activeGame = 'bomb';
  room.gameState = {
    round: 1,
    totalRounds: 3,
    phase: 'playing', // playing | boom | finished
    holderId: null,
    holderName: '',
    holderAvatar: '',
    prefix: 'SA',
    hint: '',
    usedWords: [],
    passCount: 0,
    explodedPlayerName: '',
    fuseEndsAt: Date.now() + 14000,
  };
  addSystemMessage(room, '💣 Bomba So\'z boshlandi! Bomba portlamasidan mos so\'z yozing!');
  runBombRound(room);
}

function runBombRound(room) {
  clearRoomTimers(room);
  const gs = room.gameState;
  const players = Array.from(room.players.values());
  if (!gs || !players.length) return;
  const startPlayer = players[Math.floor(Math.random() * players.length)];
  const pref = pickRandom(BOMB_PREFIXES, 1)[0];

  gs.phase = 'playing';
  gs.holderId = startPlayer.id;
  gs.holderName = startPlayer.name;
  gs.holderAvatar = startPlayer.avatar;
  gs.prefix = pref.prefix;
  gs.hint = pref.hint;
  gs.usedWords = [];
  gs.passCount = 0;
  gs.explodedPlayerName = '';
  const fuseMs = 13000 + Math.floor(Math.random() * 8000);
  gs.fuseEndsAt = Date.now() + fuseMs;
  broadcastRoom(room);

  scheduleBombExplosion(room, fuseMs);
  maybeTriggerBombBot(room);
}

function scheduleBombExplosion(room, fuseMs) {
  clearRoomTimers(room);
  scheduleRoomTimer(room, () => {
    const gs = room.gameState;
    if (!gs || room.activeGame !== 'bomb' || gs.phase !== 'playing') return;
    gs.phase = 'boom';
    gs.explodedPlayerName = gs.holderName;
    // Everyone EXCEPT the person holding the exploded bomb gets +60 pts!
    for (const p of room.players.values()) {
      if (p.id !== gs.holderId) p.score += 60;
    }
    addSystemMessage(room, `💥 BOOM! Bomba ${gs.holderName} qo'lida portladi!`);
    broadcastRoom(room);

    scheduleRoomTimer(room, () => {
      if (room.activeGame !== 'bomb') return;
      if (gs.round < gs.totalRounds) {
        gs.round += 1;
        runBombRound(room);
      } else {
        gs.phase = 'finished';
        broadcastRoom(room);
      }
    }, 3200);
  }, fuseMs);
}

const BOT_BOMB_WORDS = {
  SA: ['Salom', 'Samolyot', 'Samarqand', 'Sariq', 'Sabzi'],
  TO: ['Toshkent', 'Topishmoq', 'Tovuq', 'Tol', 'Tomchi'],
  MA: ['Maktab', 'Mashina', 'Manti', 'Mavzu', 'Maymun'],
  QO: ['Qor', 'Qorbobo', 'Qovun', 'Qog\'oz', 'Qoshiq'],
  BA: ['Bahor', 'Baliq', 'Bayroq', 'Banan', 'Baxt'],
  CH: ['Choy', 'Choynak', 'Chiroq', 'Chana', 'Chiroyli'],
  BO: ['Bozor', 'Bola', 'Bog\'cha', 'Bodring', 'Bosh'],
  DA: ['Daryo', 'Daftar', 'Davra', 'Daraxt', 'Dars'],
  KU: ['Kuz', 'Kulgi', 'Kuchuk', 'Kun', 'Kitob'],
  OL: ['Olma', 'Oltin', 'Olov', 'Olim', 'Olcha'],
};

function maybeTriggerBombBot(room) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'bomb' || gs.phase !== 'playing') return;
  const holder = room.players.get(gs.holderId);
  if (!holder?.isBot) return;

  const delay = 1800 + Math.floor(Math.random() * 2600);
  const t = setTimeout(() => {
    if (room.activeGame !== 'bomb' || room.gameState?.phase !== 'playing' || room.gameState?.holderId !== holder.id) return;
    const pool = (BOT_BOMB_WORDS[gs.prefix] || ['Salom']).filter((w) => !gs.usedWords.includes(w.toLowerCase()));
    if (pool.length) {
      submitBombWord(room, holder.id, pool[0]);
    }
  }, delay);
  room.timers.push(t);
}

function submitBombWord(room, playerId, rawWord) {
  const gs = room.gameState;
  if (!gs || room.activeGame !== 'bomb' || gs.phase !== 'playing') return { ok: false, error: 'O\'yin faol emas' };
  if (gs.holderId !== playerId) return { ok: false, error: 'Bomba sizda emas!' };

  const clean = String(rawWord || '').trim().toLowerCase().replace(/[^a-z'\u02bb\u2019]/gi, '');
  if (clean.length < 3) return { ok: false, error: 'Kamida 3 harfli so\'z yozing!' };
  if (!clean.startsWith(gs.prefix.toLowerCase())) {
    return { ok: false, error: `So'z "${gs.prefix}" bilan boshlanishi kerak!` };
  }
  if (gs.usedWords.includes(clean)) {
    return { ok: false, error: 'Bu so\'z ishlatilgan! Boshqa so\'z yozing!' };
  }

  gs.usedWords.push(clean);
  gs.passCount += 1;
  const p = room.players.get(playerId);
  if (p) p.score += 40;

  // Pass bomb to next player + new prefix!
  const players = Array.from(room.players.values());
  const curIdx = players.findIndex((x) => x.id === playerId);
  const nextPlayer = players[(curIdx + 1) % players.length];
  const nextPref = pickRandom(BOMB_PREFIXES, 1)[0];

  gs.holderId = nextPlayer.id;
  gs.holderName = nextPlayer.name;
  gs.holderAvatar = nextPlayer.avatar;
  gs.prefix = nextPref.prefix;
  gs.hint = nextPref.hint;
  addSystemMessage(room, `💣 ${p?.name}: "${rawWord.trim()}" (+40 ball) → Bomba ${nextPlayer.name}ga o'tdi!`);
  io.to(room.code).emit('room:sfx', { type: 'correct' });
  broadcastRoom(room);
  maybeTriggerBombBot(room);
  return { ok: true };
}

// ========================
// SOCKET.IO HANDLERS
// ========================

io.on('connection', (socket) => {
  let currentRoomCode = null;

  socket.on('room:join', ({ code, name, avatar }) => {
    const cleanCode = String(code || '').toUpperCase().trim();
    if (!cleanCode) return;

    if (!rooms.has(cleanCode)) {
      rooms.set(cleanCode, createRoomObject(cleanCode));
    }
    const room = rooms.get(cleanCode);
    currentRoomCode = cleanCode;
    socket.join(cleanCode);

    const player = {
      id: socket.id,
      name: String(name || 'Mehmon').trim().slice(0, 24) || 'Mehmon',
      avatar: String(avatar || '😎').slice(0, 8),
      score: 0,
      isBot: false,
      inCall: false,
      camOn: false,
      micOn: false,
    };
    room.players.set(socket.id, player);
    if (!room.hostId || !room.players.has(room.hostId)) {
      room.hostId = socket.id;
    }

    addSystemMessage(room, `👋 ${player.name} davraga qo'shildi!`);
    broadcastRoom(room);

    // If Spy game or Draw game is running, resend private state if applicable
    if (room.activeGame === 'draw' && room.gameState?.drawerId === socket.id) {
      socket.emit('draw:secret-word', {
        word: room.gameState.word,
        hint: room.gameState.hint,
      });
    }
  });

  socket.on('room:chat', ({ text }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const player = room.players.get(socket.id);
    if (!player) return;
    const clean = String(text || '').trim().slice(0, 200);
    if (!clean) return;

    // Check if it's a correct guess in Draw game
    if (room.activeGame === 'draw' && room.gameState?.phase === 'drawing') {
      const wasCorrect = handleDrawGuess(room, player, clean);
      if (wasCorrect) return; // Don't spoil the word in chat!
    }

    const msg = {
      id: makeId(),
      playerId: player.id,
      name: player.name,
      avatar: player.avatar,
      text: clean,
      edited: false,
      ts: Date.now(),
    };
    room.messages.push(msg);
    if (room.messages.length > 60) room.messages.shift();
    io.to(room.code).emit('room:chat-message', msg);
  });

  socket.on('room:chat-edit', ({ messageId, text }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const clean = String(text || '').trim().slice(0, 200);
    if (!clean) return;
    const msg = room.messages.find((m) => m.id === messageId && m.playerId === socket.id);
    if (!msg) return;
    msg.text = clean;
    msg.edited = true;
    msg.editedAt = Date.now();
    io.to(room.code).emit('room:chat-edited', msg);
  });

  socket.on('room:typing', ({ isTyping }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const player = room.players.get(socket.id);
    if (!player) return;
    socket.to(room.code).emit('room:typing', {
      playerId: player.id,
      name: player.name,
      isTyping: Boolean(isTyping),
    });
  });

  socket.on('room:reaction', ({ emoji }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const player = room.players.get(socket.id);
    if (!player) return;
    io.to(room.code).emit('room:reaction', {
      id: makeId(),
      emoji: String(emoji || '🔥').slice(0, 8),
      name: player.name,
    });
  });

  socket.on('room:add-bots', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    let added = 0;
    for (const bp of BOT_PROFILES) {
      const botId = `bot_${bp.name.toLowerCase()}`;
      if (!room.players.has(botId) && added < 3) {
        room.players.set(botId, {
          id: botId,
          name: `${bp.name} (Bot)`,
          avatar: bp.avatar,
          score: 0,
          isBot: true,
          inCall: true,
          camOn: false,
          micOn: true,
        });
        added++;
      }
    }
    if (added > 0) {
      addSystemMessage(room, `🤖 ${added} ta sinov do'st (Bot) davraga qo'shildi!`);
      broadcastRoom(room);
    }
  });

  socket.on('room:clear-bots', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    for (const [id, p] of room.players.entries()) {
      if (p.isBot) room.players.delete(id);
    }
    addSystemMessage(room, '🤖 Botlar xonadan chiqarildi.');
    broadcastRoom(room);
  });

  // --- GAME SWITCHING ---
  socket.on('game:select', ({ game }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;

    if (game === 'lobby') {
      clearRoomTimers(room);
      room.activeGame = 'lobby';
      room.gameState = null;
      broadcastRoom(room);
    } else if (game === 'archa-live') {
      startRoomArcha(room);
    } else if (game === 'trivia') {
      startTriviaGame(room);
    } else if (game === 'draw') {
      startDrawGame(room, socket.id, 1);
    } else if (game === 'spy') {
      startSpyGame(room);
    } else if (game === 'reflex') {
      startReflexGame(room);
    } else if (game === 'truth-dare') {
      startTruthDare(room);
    } else if (game === 'xo') {
      startXOGame(room);
    } else if (game === 'rps') {
      startRPSGame(room);
    } else if (game === 'typing') {
      startTypingGame(room);
    } else if (game === 'bomb') {
      startBombGame(room);
    }
  });

  // --- ARCHA LIVE EVENTS ---
  socket.on('archa-live:host-pick', ({ optionIndex }) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'archa-live') return;
    const gs = room.gameState;
    if (gs.spotlightId !== socket.id || gs.phase !== 'host-pick') return;
    gs.hostAnswer = optionIndex;
    advanceRoomArchaGuess(room);
  });

  socket.on('archa-live:guess', ({ optionIndex }) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'archa-live') return;
    const gs = room.gameState;
    if (gs.spotlightId === socket.id || gs.phase !== 'guessing') return;
    gs.guesses[socket.id] = optionIndex;
    checkRoomArchaAllGuessed(room);
  });

  // --- TRIVIA EVENTS ---
  socket.on('trivia:answer', ({ optionIndex }) => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    submitTriviaAnswer(room, socket.id, optionIndex);
  });

  // --- DRAW EVENTS ---
  socket.on('draw:stroke', (stroke) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'draw' || room.gameState?.drawerId !== socket.id) return;
    room.gameState.strokes.push(stroke);
    if (room.gameState.strokes.length > 600) room.gameState.strokes.shift();
    socket.to(room.code).emit('draw:stroke', stroke);
  });

  socket.on('draw:clear', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'draw' || room.gameState?.drawerId !== socket.id) return;
    room.gameState.strokes = [];
    io.to(room.code).emit('draw:clear');
  });

  socket.on('draw:next-round', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'draw') return;
    const gs = room.gameState;
    if ((gs.round || 1) >= (gs.totalRounds || 3)) {
      gs.phase = 'finished';
      broadcastRoom(room);
      return;
    }
    const realPlayers = Array.from(room.players.values()).filter((p) => !p.isBot);
    const curIdx = realPlayers.findIndex((p) => p.id === gs?.drawerId);
    const nextDrawer = realPlayers[(curIdx + 1) % realPlayers.length];
    startDrawGame(room, nextDrawer?.id, (gs.round || 1) + 1);
  });

  // --- SPY EVENTS ---
  socket.on('spy:start-vote', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'spy' || room.gameState?.phase !== 'discuss') return;
    room.gameState.phase = 'vote';
    room.gameState.votes = {};
    broadcastRoom(room);

    // Bots vote
    const allIds = Array.from(room.players.keys());
    for (const p of room.players.values()) {
      if (p.isBot) {
        scheduleRoomTimer(room, () => {
          if (room.activeGame !== 'spy' || room.gameState?.phase !== 'vote') return;
          const choices = allIds.filter((id) => id !== p.id);
          const pick = choices[Math.floor(Math.random() * choices.length)];
          if (pick) {
            room.gameState.votes[p.id] = pick;
            if (Object.keys(room.gameState.votes).length >= room.players.size) {
              finishSpyVote(room);
            } else {
              broadcastRoom(room);
            }
          }
        }, 1200 + Math.random() * 2000);
      }
    }
  });

  socket.on('spy:vote', ({ targetId }) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'spy' || room.gameState?.phase !== 'vote') return;
    room.gameState.votes[socket.id] = targetId;
    if (Object.keys(room.gameState.votes).length >= room.players.size) {
      finishSpyVote(room);
    } else {
      broadcastRoom(room);
    }
  });

  // --- REFLEX EVENTS ---
  socket.on('reflex:tap', ({ emoji }) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'reflex' || room.gameState?.phase !== 'go') return;
    if (emoji === room.gameState.targetEmoji) {
      recordReflexHit(room, socket.id);
    }
  });

  // --- TRUTH OR DARE EVENTS ---
  socket.on('truth-dare:spin', ({ mode }) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'truth-dare' || room.gameState?.phase === 'finished') return;
    const players = Array.from(room.players.values());
    if (!players.length) return;
    const chosen = players[Math.floor(Math.random() * players.length)];
    const chosenMode = mode === 'truth' || mode === 'dare' ? mode : Math.random() < 0.5 ? 'truth' : 'dare';
    const pool = chosenMode === 'truth' ? TRUTH_QUESTIONS : DARE_CHALLENGES;
    const prompt = pool[Math.floor(Math.random() * pool.length)];

    room.gameState.spinning = true;
    broadcastRoom(room);

    scheduleRoomTimer(room, () => {
      if (room.activeGame !== 'truth-dare') return;
      const nextCount = (room.gameState.spinCount || 0) + 1;
      const totalSpins = room.gameState.totalSpins || 5;
      const playerObj = room.players.get(chosen.id);
      if (playerObj) playerObj.score += 30;
      room.gameState = {
        phase: 'playing',
        spinning: false,
        selectedPlayerId: chosen.id,
        selectedPlayerName: chosen.name,
        selectedPlayerAvatar: chosen.avatar,
        mode: chosenMode,
        prompt,
        spinCount: nextCount,
        totalSpins,
      };
      broadcastRoom(room);
    }, 1500);
  });

  socket.on('truth-dare:finish', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'truth-dare') return;
    room.gameState.phase = 'finished';
    broadcastRoom(room);
  });

  socket.on('spy:finish', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.activeGame !== 'spy') return;
    room.gameState.phase = 'finished';
    broadcastRoom(room);
  });

  // --- X-O DUEL EVENTS ---
  socket.on('xo:move', ({ cellIndex }) => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    applyXOMove(room, socket.id, cellIndex);
  });

  // --- RPS EVENTS ---
  socket.on('rps:pick', ({ choice }) => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    submitRPSPick(room, socket.id, choice);
  });

  // --- TYPING RACE EVENTS ---
  socket.on('typing:done', () => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    recordTypingFinish(room, socket.id);
  });

  // --- WORD BOMB EVENTS ---
  socket.on('bomb:submit', ({ word }, ack) => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const res = submitBombWord(room, socket.id, word);
    if (typeof ack === 'function') ack(res);
  });

  // --- WEBRTC VIDEO CALL SIGNALING ---
  socket.on('webrtc:join-call', ({ camOn, micOn }) => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    p.inCall = true;
    p.camOn = Boolean(camOn);
    p.micOn = Boolean(micOn);

    // Tell existing callers to initiate peer connection with this new caller
    const existingCallers = Array.from(room.players.values())
      .filter((x) => !x.isBot && x.inCall && x.id !== socket.id)
      .map((x) => x.id);

    socket.emit('webrtc:peers', { peerIds: existingCallers });
    socket.to(room.code).emit('webrtc:peer-joined', { peerId: socket.id });
    broadcastRoom(room);
  });

  socket.on('webrtc:leave-call', () => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    p.inCall = false;
    p.camOn = false;
    p.micOn = false;
    socket.to(room.code).emit('webrtc:peer-left', { peerId: socket.id });
    broadcastRoom(room);
  });

  socket.on('webrtc:media-state', ({ camOn, micOn, mood }) => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    if (typeof camOn === 'boolean') p.camOn = camOn;
    if (typeof micOn === 'boolean') p.micOn = micOn;
    if (typeof mood === 'string') p.mood = mood.slice(0, 8);
    broadcastRoom(room);
  });

  socket.on('webrtc:offer', ({ to, sdp }) => {
    io.to(to).emit('webrtc:offer', { from: socket.id, sdp });
  });

  socket.on('webrtc:answer', ({ to, sdp }) => {
    io.to(to).emit('webrtc:answer', { from: socket.id, sdp });
  });

  socket.on('webrtc:ice', ({ to, candidate }) => {
    io.to(to).emit('webrtc:ice', { from: socket.id, candidate });
  });

  // --- DISCONNECT ---
  socket.on('disconnect', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const p = room.players.get(socket.id);
    room.players.delete(socket.id);

    if (p?.inCall) {
      socket.to(room.code).emit('webrtc:peer-left', { peerId: socket.id });
    }
    if (p) {
      addSystemMessage(room, `👋 ${p.name} davradan chiqdi.`);
    }

    const remainingHumans = Array.from(room.players.values()).filter((x) => !x.isBot);
    if (remainingHumans.length === 0) {
      clearRoomTimers(room);
      rooms.delete(currentRoomCode);
      return;
    }

    if (room.hostId === socket.id) {
      room.hostId = remainingHumans[0].id;
    }
    broadcastRoom(room);
  });
});

// ========================
// STATIC FRONTEND & SPA FALLBACK
// ========================

app.get('/app.js', (req, res) => res.sendFile(path.join(ROOT_DIR, 'app.js')));
app.get('/app.css', (req, res) => res.sendFile(path.join(ROOT_DIR, 'app.css')));

app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'app.html'));
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`DAVRA server running on http://0.0.0.0:${PORT}`);
});
