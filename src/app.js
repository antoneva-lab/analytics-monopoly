// ───────── Поле ─────────
// 36 клітинок по колу (поле 10×10), 0 – «Старт» у правому нижньому куті, рух за годинниковою стрілкою.
const CELLS = 36, SIDE = 10, CORNERS = [0, 9, 18, 27], AUDIT_POS = 9;
const SPECIAL = {
  0: { kind: 'start', name: 'Старт', icon: '▶' },
  4: { kind: 'treasury', name: 'Скарбниця', icon: '◆' },
  7: { kind: 'pit', name: 'Яма', icon: '▼' },
  9: { kind: 'audit', name: 'На аудит!', icon: '⌕' },
  13: { kind: 'insight', name: 'Інсайт', icon: '✦' },
  18: { kind: 'fork', name: 'Розвилка', icon: '⑂' },
  21: { kind: 'tax', name: 'Рахунок за хмару', icon: '☁' },
  24: { kind: 'treasury', name: 'Скарбниця', icon: '◆' },
  27: { kind: 'hotfix', name: 'Хотфікс', icon: '➜' },
  30: { kind: 'pit', name: 'Яма', icon: '▼' },
  33: { kind: 'insight', name: 'Інсайт', icon: '✦' },
};
// 5 доменів × 5 вулиць, ідуть підряд по колу
const SLOTS = [[1, 2, 3, 5, 6], [8, 10, 11, 12, 14], [15, 16, 17, 19, 20], [22, 23, 25, 26, 28], [29, 31, 32, 34, 35]];
const PALETTE = [
  { c: '#D62839', n: 'Червоний' }, { c: '#1F5D8C', n: 'Синій' }, { c: '#1E8A7A', n: 'Бірюзовий' }, { c: '#E0A225', n: 'Бурштиновий' },
  { c: '#6D4AB0', n: 'Фіолетовий' }, { c: '#3E4B58', n: 'Графітовий' }, { c: '#E8743B', n: 'Помаранчевий' }, { c: '#4AA3D8', n: 'Блакитний' },
];
const PLAYER_COLORS = PALETTE.map((p) => p.c);
const DOMAIN_COLORS = ['#16365A', '#1F5D8C', '#2E6D99', '#4E86A8', '#5B6B7A'];

// Рівні вулиці: 0 – звичайна, 1 – Дашборд, 2 – Автоматизація
const LEVELS = [
  { name: 'Звичайна вулиця', cost: 0, royalty: 2000, dividend: 1000 },
  { name: 'Дашборд', cost: 5000, royalty: 4000, dividend: 2000 },
  { name: 'Автоматизація', cost: 10000, royalty: 8000, dividend: 3000 },
];
const REWARD = { free: 10000, freeInv: 15000, ch: 5000, chInv: 7500, lose: -5000, royalty: 2000, salary: 2000, dividend: 1000, streak: 2500, monopoly: 5000, cheat: 5000, cheatFine: 5000, catcher: 3000, falseAlarm: -2000, tax: -3000 };

// Чит-карти: звіт із прихованою поганою практикою. Інші гравці можуть його викрити до наступного кидка.
const CHEATS = [
  { n: 'Множинні порівняння (p-hacking)', r: 'Перебрав 20 метрик A/B-тесту – одна значуща, p = 0,04. Нова кнопка підвищує час у застосунку!', why: 'Серед 20 метрик одна «значуща» випадково майже гарантовано. Головну метрику обирають до тесту або роблять поправку на множинні порівняння.', c: 'Перед тестом обрали одну головну метрику – час у застосунку. За 2 тижні +6%, p = 0,01.' },
  { n: 'Підглядання в тест', r: 'Тест зупинили на 3-й день, щойно p-value впало нижче 0,05. Варіант Б переміг.', why: 'Якщо щодня перевіряти й зупиняти на першому p < 0,05, хибних «перемог» стає в рази більше. Тривалість тесту фіксують заздалегідь.', c: 'Тест ішов заплановані 14 днів, рішення ухвалили лише в кінці. Варіант Б кращий, p = 0,02.' },
  { n: 'Вибіркові дані (cherry-picking)', r: 'Конверсія виросла на 30% – ось тиждень після запуску. Інші тижні не показую, вони «нетипові».', why: 'Обрано лише зручний відрізок. Чесне порівняння – на всьому періоді або на кількох тижнях до й після.', c: 'Конверсія виросла на 8% – порівняв 4 тижні до запуску і 4 тижні після.' },
  { n: 'Помилка вцілілого', r: 'Ті, хто дожив до 12-го місяця підписки, приносять $90. Отже, LTV кожного нового користувача – $90.', why: 'Рахують лише тих, хто не відвалився. LTV нового користувача рахують на всій когорті, разом із тими, хто пішов.', c: 'LTV порахував на всій березневій когорті, разом із тими, хто відписався: $34 на користувача.' },
  { n: 'Зміна метрики після тесту', r: 'Основна метрика не зрушила, тож головною зробив кліки по банеру – там +12%. Тест успішний.', why: 'Метрику обирають до тесту. Підміна після результату – це підгонка висновку під дані.', c: 'Головну метрику – конверсію в оплату – зафіксували до тесту. Вона зросла на 5%, p = 0,03.' },
  { n: 'Середнє, яке тягне викид', r: 'Середній чек цього місяця виріс удвічі. (Один корпоративний клієнт заплатив $50 000.)', why: 'Один викид тягне середнє. Для чеків дивляться медіану або рахують без аномальних транзакцій.', c: 'Медіанний чек цього місяця – $42, торік – $38. Аномальні транзакції не враховував.' },
  { n: 'Кореляція замість причинності', r: 'Хто ввімкнув пуші, утримується вдвічі краще. Значить, пуші вдвічі підвищують утримання.', why: 'Пуші вмикають і так більш залучені. Причинність перевіряють A/B-тестом або holdout-групою.', c: 'Пуші ввімкнули випадковій половині користувачів, друга – holdout. Утримання вище на 4 п.п.' },
];

const EVENTS = [
  { t: 'Твій дашборд показали на all-hands.', v: 3000 },
  { t: 'PSP підняв комісію на місяць.', v: -2000 },
  { t: 'Знайшов дублі подій у трекінгу й урятував квартальний звіт.', v: 2000 },
  { t: 'Забув відфільтрувати тестових користувачів – звіт довелося відкликати.', v: -1000 },
  { t: 'Виступив на конференції з кейсом.', v: 1500 },
  { t: 'Впав ETL – тиждень даних відновлювали вручну.', v: -1500 },
  { t: 'Переписав повільний SQL – дашборд вантажиться за секунду.', v: 1000 },
  { t: 'Став ментором джуна: кожен інший гравець отримує +$500.', v: 0, others: 500 },
  { t: 'Інсайт від підтримки: кидай кубики ще раз.', v: 0, reroll: true },
  { t: 'Відпустка: +$1 000, але наступний хід пропускаєш.', v: 1000, skip: true },
  { t: 'Аудитор знайшов розбіжність у метриках.', v: 0, audit: true },
  { t: 'Колега попросив «швиденько вивантажити» – пів дня минуло.', v: -500 },
  { t: 'Колега поділився «лайфхаком» для звітів: отримуєш чит-карту.', v: 0, cheat: true },
];

// Ями: типові помилки аналітика. Кожна б'є по гравцю й пояснює, як її уникнути.
const TRAPS = [
  { t: 'Парадокс Сімпсона', s: 'Зробив висновок за загальною конверсією, а в кожному сегменті картина протилежна.', fx: 'cash', v: -2000, tip: 'Перевіряй метрику всередині сегментів, коли змінюється структура трафіку.' },
  { t: 'Помилка того, хто вижив', s: 'Аналізував лише активних користувачів – ті, хто пішов, випали з вибірки.', fx: 'cash', v: -2000, tip: 'Дивись на всю когорту з моменту входу, а не на тих, хто дожив до сьогодні.' },
  { t: 'Підглядання в A/B-тест', s: 'Зупинив тест на третій день, щойно p-value стало менше 0,05.', fx: 'audit', tip: 'Значущість рахують один раз – у запланований день.' },
  { t: 'Дублі подій у трекінгу', s: 'Подія покупки летіла двічі – дохід у звіті вдвічі завищений.', fx: 'half', tip: 'Перед аналізом перевір унікальність подій за id транзакції.' },
  { t: 'Часовий пояс у SQL', s: 'Порівнював дані в UTC з даними в Києві – добові піки зсунулися.', fx: 'short', tip: 'Приводь усі дати до одного часового поясу до групування.' },
  { t: 'Кореляція ≠ причинність', s: 'Порадив команді фічу, яка лише корелює з утриманням.', fx: 'skip', tip: 'Причинність доводять експериментом, а не кореляцією.' },
  { t: 'Тестові користувачі у звіті', s: 'Забув відфільтрувати акаунти QA – конверсія виглядала кращою.', fx: 'cash', v: -1500, tip: 'Тримай перелік тестових акаунтів і фільтруй їх у кожному запиті.' },
  { t: 'Перекіс груп (SRM)', s: 'Групи тесту вийшли 10 000 проти 10 600, а ти не помітив.', fx: 'back', tip: 'Перевіряй розміри груп до того, як дивитися на метрики.' },
  { t: 'Сезонність', s: 'Порівняв грудень із листопадом і оголосив зростання.', fx: 'perStreet', v: -500, tip: 'Порівнюй рік до року або з контрольною групою.' },
  { t: 'Витік даних у моделі', s: 'Модель бачила майбутнє – в продакшені точність упала.', fx: 'loseStreet', tip: 'Розділяй навчальні й тестові дані за часом.' },
];

// Бліц: короткі питання для всіх гравців одразу
const U4 = (c, ...xs) => [c, ...xs.filter((x, i, a) => x !== c && a.indexOf(x) === i)].slice(0, 4);
const BLITZ = [
  { d: 'acq', gen() { const c = R.pick([1, 1.5, 2, 2.5, 3, 4]), p = R.pick([2, 4, 5, 8, 10]), a = c * 100 / p; return { q: `CPI ${USD(c)}, в оплату конвертується ${p}%. Скільки коштує платник?`, o: U4(USD(a), USD(c * p), USD(c + p / 100), USD(a * 1.6), USD(a / 2), USD(a * 3)), why: `${USD(c)} / ${p}% = ${USD(a)}.` }; } },
  { d: 'acq', q: 'Що таке CAC?', o: ['Витрати на залучення / нові платники', 'Витрати на рекламу / усі встановлення', 'Дохід від реклами / нові клієнти', 'Витрати на залучення / усі користувачі'], why: 'CAC – скільки коштує здобути одного платного клієнта. Витрати / встановлення – це CPI.' },
  { d: 'act', gen() { const a = R.int(30, 80, 10), b = R.int(20, 70, 10), r = a * b / 100; return { q: `Конверсії двох кроків – ${a}% і ${b}%. Яка наскрізна?`, o: [r + '%', (a + b) / 2 + '%', Math.min(a, b) + '%', Math.abs(a - b) + '%'].filter((x, i, arr) => arr.indexOf(x) === i).concat([a + b - 100 > 0 && !( [r, (a + b) / 2, Math.min(a, b), Math.abs(a - b)].includes(a + b - 100)) ? (a + b - 100) + '%' : (r / 2) + '%']).slice(0, 4), why: `Кроки перемножують: ${N(a / 100)} × ${N(b / 100)} = ${r}%.` }; } },
  { d: 'act', gen() { const x = R.int(2, 6), y = x + R.int(1, 4), z = R.int(60, 150, 10), m = Math.round((x + y + z) / 3 * 10) / 10; return { q: `Медіана чисел ${x}, ${y}, ${z}?`, o: [String(y), N(m), String(z), String(x)], why: 'Медіана – середнє за порядком значення; викид на неї не впливає.' }; } },
  { d: 'mon', gen() { const pp = R.int(10, 60, 5), p = R.pick([2, 4, 5, 10, 20]), a = pp * p / 100; return { q: `ARPU ${USD(a)}, платить ${p}% користувачів. ARPPU?`, o: U4(USD(pp), USD(a * p), USD(Math.round(a * p) / 100), USD(pp / 2), USD(pp * 2), USD(a + p)), why: `${USD(a)} / ${p}% = ${USD(pp)}.` }; } },
  { d: 'mon', gen() { const [d, a, w] = R.pick([[50, 100, 50], [20, 25, 20], [75, 300, 75], [60, 150, 60], [80, 400, 80]]); return { q: `Знижка ${d}%. На скільки мають зрости покупки, щоб дохід не впав?`, o: [`На ${a}%`, `На ${w}%`, `На ${Math.round(w / 2)}%`, `На ${a * 2}%`], why: `Кожна покупка приносить ${100 - d}% ціни: покупок треба в 100 / ${100 - d} раза більше, тобто +${a}%.` }; } },
  { d: 'ret', gen() { const c = R.pick([2, 4, 5, 8, 10, 20, 25]), L = 100 / c; return { q: `Місячний відтік ${c}%. Скільки в середньому живе користувач?`, o: [`${N(L)} міс.`, `${100 - c} міс.`, '1 міс.', `${c} міс.`].filter((x, i, a) => a.indexOf(x) === i).concat([`${N(L * 2)} міс.`]).slice(0, 4), why: `Спрощено: 1 / відтік = 1 / ${N(c / 100)} = ${N(L)} міс.` }; } },
  { d: 'ret', q: 'Що показує когортний аналіз?', o: ['Як поводяться групи, що прийшли разом', 'Як змінюються користувачі з однієї країни', 'Як змінюється дохід продукту з місяця в місяць', 'Як діляться користувачі за джерелами'], why: 'Когорта – користувачі, що прийшли в один період. Їх порівнюють між собою з часом.' },
  { d: 'exp', q: 'p-value = 0,03. Що це означає?', o: ['Такий результат рідкісний, якщо ефекту немає', 'Імовірність, що B справді краще за A, – 97%', 'Імовірність, що різниця випадкова, – рівно 3%', 'Ефект варіанта B становить 3 відсоткові пункти'], why: 'p-value – імовірність побачити таку чи сильнішу різницю, якщо ефекту насправді немає. Це не «шанс, що B краще».' },
  { d: 'exp', q: 'Що таке SRM у тесті?', o: ['Розмір груп не збігся із запланованим', 'Мінімальний ефект, який помітить тест', 'Похибка середнього у вибірці', 'Метрика відтоку за період тесту'], why: 'Sample ratio mismatch – групи вийшли не в тій пропорції, що планували. Мінімальний ефект – це MDE.' },
  { d: 'pay', q: 'Approval rate – це…', o: ['Частка схвалених оплат від усіх спроб', 'Частка оплат без повернень і чарджбеків', 'Частка користувачів, що оплатили підписку', 'Частка спроб, які пропустив антифрод'], why: 'Схвалені / усі спроби оплати – тут враховано відмови і банку, і антифроду.' },
  { d: 'pay', q: 'Яку відмову має сенс повторити через кілька днів?', o: ['Insufficient funds', 'Stolen card', 'Invalid card number', 'Pick up card'], why: 'Брак коштів – тимчасова причина.' },
  { d: 'fraud', q: 'Precision фрод-правила – це…', o: ['Частка фроду серед заблокованих', 'Частка спійманого від усього фроду', 'Частка чесних серед заблокованих', 'Частка заблокованих від усіх оплат'], why: 'Precision = фрод / заблоковані. Частка спійманого від усього фроду – це recall.' },
  { d: 'fraud', q: 'Card testing – це…', o: ['Перевірка вкрадених карток дрібними оплатами', 'Перевірка платіжної форми тестовими картками', 'Перевірка ліміту картки серією великих оплат', 'Перевірка, чи підтримує банк 3-D Secure'], why: 'Шахраї перевіряють, які вкрадені картки ще живі, оплатами по $1.' },
  { d: 'perf', gen() { const r = R.int(120, 300, 10), k = r / 100; return { q: `ROAS ${r}% означає…`, o: [`На $1 витрат – ${USD(k)} доходу`, `На $1 витрат – ${USD(k)} прибутку`, `На $1 витрат – ${USD(Math.round((k - 1) * 100) / 100)} доходу`, `Окупність кампанії – ${r} днів`], why: `ROAS = дохід / витрати. Прибутку тут лише ${USD(Math.round((k - 1) * 100) / 100)} на $1 – і то до собівартості.` }; } },
  { d: 'perf', gen() { const c = R.pick([1, 2, 3, 4, 5]), k = R.pick([5, 10, 20, 25]), n = R.pick([10000, 20000, 50000]), r = n * c / 100 * k / 100; return { q: `CTR ${c}%, з кліку встановлюють ${k}%. Скільки встановлень на ${N(n)} показів?`, o: [N(r), N(r * 10), N(n * c / 100), N(c + k)].filter((x, i, a) => a.indexOf(x) === i).concat([N(r * 100)]).slice(0, 4), why: `${N(n)} × ${c}% × ${k}% = ${N(r)}.` }; } },
  { d: 'crm', q: 'Навіщо holdout-група в CRM?', o: ['Порахувати, скільки покупок дала саме кампанія', 'Перевірити, чи доходять листи до скриньок клієнтів', 'Порівняти дві версії листа між собою', 'Вберегти частину бази від відписок'], why: 'Holdout не отримує листа: різниця між групами – це ефект кампанії. Дві версії листа порівнює звичайний A/B-тест.' },
  { d: 'crm', q: 'Відкриття пушів +20%, відписки ×3. На що дивитися?', o: ['Утримання й дохід проти holdout', 'Відкриття пушів за тиждень', 'Частку відписок від пушів', 'CTR із пуша в застосунок за тиждень'], why: 'Відкриття й відписки – проміжні метрики; важить вплив на утримання й дохід.' },
];

// Короткі пояснення спецклітинок – показуються, коли фішка на них стає
const INFO = {
  insight: { t: 'Інсайт', s: 'Ти першим помітив закономірність у даних – і виграв час. Бонусний кидок: кидай кубики ще раз.' },
  start: { t: 'Старт', s: 'Користувач пройшов повне коло – від реклами до повернення. Зарплату +$2 000 вже нараховано.' },
  audit: { t: 'Аудит даних', s: 'Твої звіти перевіряють. Хід завершено, а ставка «Інвестиція» заблокована до першої правильної відповіді.' },
  fork: { t: 'Розвилка', s: 'Ти сам обираєш, яким проєктом зайнятися. Натисни на полі будь-яку підсвічену вулицю.' },
  hotfix: { t: 'Хотфікс', s: 'Терміновий реліз перекинув тебе вперед – на найближчу вільну вулицю.' },
  treasury: { t: 'Скарбниця', s: 'Подія в компанії: вона може принести гроші, забрати їх або змінити твій наступний хід.' },
  double: { t: 'Дубль', s: 'На кубиках однакові числа – після цього ходу ходиш ще раз.' },
  tax: { t: 'Рахунок за хмару', s: 'Хмара дорожчає з навантаженням: платиш суму очок на кубиках × $500.' },
  cheat: { t: 'Чит-карта', s: 'Звіт з прихованою поганою практикою: вулиця твоя і +$5 000 без відповіді. Але до наступного кидка будь-хто може тебе викрити.' },
  triple: { t: 'Третій дубль поспіль', s: 'Підозріло щасливі кидки – дані відправляють на перевірку.' },
};
const info = (k, extra) => ({ title: INFO[k].t, text: INFO[k].s + (extra ? ' ' + extra : ''), icon: k === 'double' || k === 'triple' ? 'audit' : k });

function cellPos(i) {
  const L = SIDE - 1;
  if (i <= L) return [L, L - i];
  if (i <= 2 * L) return [2 * L - i, 0];
  if (i <= 3 * L) return [0, i - 2 * L];
  return [i - 3 * L, L];
}

// ───────── Стан ─────────
let st = null;
const $ = (s) => document.querySelector(s);
let stateRev = 0;
const save = () => { stateRev++; if (st && st.online) return; try { localStorage.setItem('amono', JSON.stringify(st)); } catch (e) {} };
const load = () => { try { return JSON.parse(localStorage.getItem('amono') || 'null'); } catch (e) { return null; } };

let setup = {
  players: ['', '', ''], colors: [0, 1, 2], picker: null, hand: true,
  preset: 'classic', custom: ['acq', 'act', 'mon', 'ret', 'exp'],
  rounds: 10, timer: 120,
};

// Налаштування (імена, кольори, домени) пам'ятаються між іграми
try { const s = JSON.parse(localStorage.getItem('amono-setup') || 'null'); if (s && Array.isArray(s.players)) setup = { ...setup, ...s, picker: null }; } catch (e) {}
if (!setup.colors || setup.colors.length !== setup.players.length) setup.colors = setup.players.map((_, i) => i);
if (setup.players.some((n) => /^Гравець \d$/.test(n))) setup.players = setup.players.map((n) => (/^Гравець \d$/.test(n) ? '' : n));
function saveSetup() { try { localStorage.setItem('amono-setup', JSON.stringify({ ...setup, picker: null })); } catch (e) {} }
function addPlayer() {
  if (setup.players.length >= 6) return;
  const free = PALETTE.findIndex((_, i) => !setup.colors.includes(i));
  setup.players.push(''); setup.colors.push(free); saveSetup(); render();
  const ins = document.querySelectorAll('.prow input'); if (ins.length) ins[ins.length - 1].focus();
}
function removePlayer(i) { setup.players.splice(i, 1); setup.colors.splice(i, 1); setup.picker = null; saveSetup(); render(); }
function pickColor(i, ci) {
  const other = setup.colors.indexOf(ci);
  if (other >= 0 && other !== i) setup.colors[other] = setup.colors[i];
  setup.colors[i] = ci; setup.picker = null; saveSetup(); render();
}

function buildStreets(domains) {
  const s = {};
  domains.forEach((d, k) => SLOTS[k].forEach((pos, j) => { s[pos] = { d, slot: k, topic: DOMAINS[d].topics[j], owner: null, level: 0 }; }));
  return s;
}

function newGame(online) {
  setup.colors = setup.players.map((_, i) => setup.colors && setup.colors[i] != null && setup.colors.indexOf(setup.colors[i]) === i ? setup.colors[i] : -1);
  setup.colors = setup.colors.map((c) => (c >= 0 ? c : PALETTE.findIndex((_, j) => !setup.colors.includes(j))));
  saveSetup(); setup.picker = null;
  const domains = setup.preset === 'custom' ? setup.custom : PRESETS.find((p) => p.id === setup.preset).domains;
  st = {
    phase: 'roll', round: 1, rounds: setup.rounds, timer: setup.timer, domains,
    streets: buildStreets(domains), cur: 0, dice: [1, 1], doubles: 0, pendingExtra: false,
    players: setup.players.map((name, i) => ({ name: name.trim() || `Гравець ${i + 1}`, color: PALETTE[setup.colors[i]].c, cash: 0, pos: 0, invest: 3, audit: false, skip: false, half: false, short: false, qc: 0, qt: 0, streak: 0, correct: 0, total: 0, monos: [], cheats: 1, cheatsUsed: 0, caught: 0 })),
    used: [], seenQ: [], usedBlitz: [], seenBlitz: [], usedCheats: [], cheat: null, queue: [], log: [], msg: null, task: null, invest: false, moving: false,
  };
  if (online) st.online = online;
  log(`Гра почалася: ${st.players.length} гравці, ${st.rounds ? st.rounds + ' раундів' : 'до останньої вулиці'}.`);
  save(); render();
}

const P = () => st.players[st.cur];
function log(text) { st.log.unshift(text); st.log = st.log.slice(0, 40); }
function addCash(p, v, why) { p.cash += v; if (why) log(`${p.name}: ${v >= 0 ? '+' : ''}${USD(v)} – ${why}`); }

// ───────── Хід ─────────
function roll() {
  if (st.phase !== 'roll' || st.moving) return;
  st.msg = null;
  const a = R.int(1, 6), b = R.int(1, 6);
  netDice(a, b);
  const pr = window.D3 && D3.Dice3D.ok ? D3.Dice3D.throw(null, [a, b]) : null;
  if (!pr) return afterRoll(a, b);
  st.phase = 'rolling'; st.lastRoll = null; render();
  pr.then(([a, b]) => afterRoll(a, b));
}

function afterRoll(d1, d2) {
  const p = P(), dbl = d1 === d2;
  if (st.cheat && st.cheat.by !== st.cur) { if (!st.online) log(`Звіт гравця ${st.players[st.cheat.by].name} пройшов непоміченим.`); st.cheat = null; }
  if (!st.online && st.lastClaim && st.lastClaim.by !== st.cur) st.lastClaim = null;
  st.dice = [d1, d2]; st.lastRoll = [d1, d2];
  st.phase = 'roll';
  st.doubles = dbl ? st.doubles + 1 : 0;
  if (dbl) st.pendingExtra = true;
  if (st.doubles === 3) {
    st.doubles = 0; st.pendingExtra = false;
    log(`${p.name}: третій дубль поспіль – на аудит.`); st.tripleAudit = true;
    st.phase = 'moving'; render(); Tokens.glide(st.cur, AUDIT_POS).then(() => { p.pos = AUDIT_POS; goAudit(p); }); return;
  }
  log(`${p.name} кидає ${d1} + ${d2}${dbl ? ' (дубль)' : ''}.`);
  walk(p, d1 + d2, () => resolve(p));
}

function walk(p, steps, done) {
  st.moving = true; st.phase = 'moving'; render();
  const k = st.players.indexOf(p), path = [];
  let pos = p.pos;
  for (let n = 0; n < steps; n++) { pos = (pos + 1) % CELLS; path.push(pos); }
  Tokens.hop(k, path, (cell) => {
    if (cell !== 0) return;
    addCash(p, REWARD.salary, 'зарплата за проходження «Старту»');
    Tokens.float(0, '+' + USD(REWARD.salary), '#1E8A7A');
    const el = document.getElementById('cash-' + k); if (el) el.textContent = USD(p.cash);
  }).then(() => { p.pos = pos; st.moving = false; done(); });
}

function resolve(p) {
  const s = st.streets[p.pos];
  if (s) return landStreet(p, s);
  const sp = SPECIAL[p.pos];
  switch (sp.kind) {
    case 'start': st.msg = info('start'); st.phase = 'msg'; st.next = 'endTurn'; save(); return render();
    case 'insight':
      log(`${p.name}: «Інсайт» – ще кидок.`);
      st.phase = 'roll'; st.msg = info('insight'); save(); return render();
    case 'audit': return goAudit(p);
    case 'treasury': return drawEvent(p);
    case 'pit': return drawTrap(p);
    case 'tax': st.phase = 'tax'; save(); return render();
    case 'fork': {
      const free = Object.keys(st.streets).filter((k) => !st.streets[k].owner);
      const pool = free.length ? free : Object.keys(st.streets).filter((k) => st.streets[k].owner !== st.cur);
      st.phase = 'choose'; st.choose = pool.map(Number); st.msg = info('fork'); save(); return render();
    }
    case 'hotfix': {
      for (let k = 1; k < CELLS; k++) {
        const pos = (p.pos + k) % CELLS, s2 = st.streets[pos];
        if (s2 && !s2.owner) { log(`${p.name}: «Хотфікс» переносить на «${s2.topic}».`); st.via = info('hotfix'); return Tokens.glide(st.cur, pos).then(() => { p.pos = pos; landStreet(p, s2); }); }
      }
      st.msg = info('hotfix', 'Але вільних вулиць немає – хід завершено.'); st.phase = 'msg'; st.next = 'endTurn'; save(); return render();
    }
  }
}

function goAudit(p) {
  p.audit = true;
  st.pendingExtra = false;
  log(`${p.name} на аудиті: ставка заблокована до першої правильної відповіді.`);
  const m = info('audit'); if (st.tripleAudit) { m.text = INFO.triple.s + ' ' + m.text; st.tripleAudit = false; }
  st.msg = m; st.phase = 'msg'; st.next = 'endTurn'; save(); render();
}

function drawEvent(p) {
  const e = R.pick(EVENTS);
  let text = e.t;
  if (e.v) addCash(p, e.v, 'подія «Скарбниці»');
  if (e.others) st.players.forEach((q, i) => { if (i !== st.cur) q.cash += e.others; });
  if (e.skip) p.skip = true;
  if (e.cheat) p.cheats = (p.cheats || 0) + 1;
  if (e.audit) { p.audit = true; text += ' Ставка заблокована до першої правильної відповіді.'; }
  if (e.reroll) { st.phase = 'roll'; st.msg = { title: 'Скарбниця', text, icon: 'treasury' }; log(`${p.name}: ${e.t}`); save(); return render(); }
  if (!e.v) log(`${p.name}: ${e.t}`);
  st.msg = { title: 'Скарбниця', text: text + (e.v ? ` ${e.v > 0 ? '+' : ''}${USD(e.v)}.` : ''), icon: 'treasury', lead: INFO.treasury.s }; st.phase = 'msg'; st.next = 'endTurn'; save(); render();
}

function drawTrap(p) {
  const c = R.pick(TRAPS);
  let fx = '';
  switch (c.fx) {
    case 'cash': addCash(p, c.v, `яма «${c.t}»`); fx = `${USD(c.v)}.`; break;
    case 'audit': p.audit = true; fx = 'Аудит: ставка заблокована до першої правильної відповіді.'; break;
    case 'half': p.half = true; fx = 'Наступна правильна відповідь принесе лише половину.'; break;
    case 'short': p.short = true; fx = 'На наступне завдання – вдвічі менше часу.'; break;
    case 'skip': p.skip = true; fx = 'Наступний хід пропускаєш.'; break;
    case 'perStreet': { const n = Object.values(st.streets).filter((s) => s.owner === st.cur).length; const v = Math.min(c.v * n, 0) || -1000; addCash(p, v, `яма «${c.t}»`); fx = `${USD(c.v)} за кожну твою вулицю: ${USD(v)}.`; break; }
    case 'loseStreet': {
      const mine = Object.keys(st.streets).filter((k) => st.streets[k].owner === st.cur);
      if (mine.length) { const k = R.pick(mine); st.streets[k].owner = null; st.streets[k].level = 0; fx = `Вулиця «${st.streets[k].topic}» знову вільна.`; log(`${p.name} втрачає вулицю «${st.streets[k].topic}».`); }
      else { addCash(p, -2000, `яма «${c.t}»`); fx = 'Вулиць немає – $2 000 штрафу.'; }
      break;
    }
    case 'back': fx = 'Три клітинки назад.'; break;
  }
  if (c.fx !== 'cash' && c.fx !== 'perStreet') log(`${p.name}: яма «${c.t}».`);
  st.trap = { ...c, fxText: fx };
  st.phase = 'trap'; save(); render();
}
function afterTrap() {
  const c = st.trap; st.trap = null;
  if (c && c.fx === 'back') {
    const p = P(), path = [1, 2, 3].map((n) => (p.pos + CELLS - n) % CELLS);
    st.phase = 'moving'; render();
    return Tokens.hop(st.cur, path).then(() => { p.pos = path[2]; resolve(p); });
  }
  endTurn();
}

function landStreet(p, s) {
  if (s.owner === st.cur) { st.phase = 'own'; save(); return render(); }
  st.phase = 'street'; st.invest = false;
  st.mode = s.owner === null ? 'free' : 'challenge';
  save(); render();
}

// ───────── Рахунок за хмару ─────────
const taxBill = () => -(st.dice[0] + st.dice[1]) * 500;
function payTax() {
  if (st.phase !== 'tax') return;
  addCash(P(), taxBill(), `рахунок за хмару (${st.dice[0] + st.dice[1]} × $500)`);
  endTurn();
}

// ───────── Чит-карти ─────────
function playCheat() {
  const p = P(), s = st.streets[p.pos];
  // Онлайн: чит-карту грають на екрані завдання, і для інших це виглядає як звичайна правильна відповідь
  if (st.online) return playCheatOnline();
  if (st.phase !== 'street' || st.mode !== 'free' || !(p.cheats > 0)) return;
  let pool = CHEATS.map((c, i) => i).filter((i) => !st.usedCheats.includes(i));
  if (!pool.length) { st.usedCheats = []; pool = CHEATS.map((c, i) => i); }
  const k = R.pick(pool); st.usedCheats.push(k);
  p.cheats--; p.cheatsUsed = (p.cheatsUsed || 0) + 1;
  s.owner = st.cur;
  addCash(p, REWARD.cheat, `звіт по «${s.topic}» (чит-карта)`);
  const others = CHEATS.map((c, i) => i).filter((i) => i !== k).sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [k, ...others].sort(() => Math.random() - 0.5);
  st.cheat = { by: st.cur, k, pos: p.pos, topic: s.topic, options, accuser: null, done: null };
  st.phase = 'cheat'; save(); render();
}
function pickCheat() {
  let pool = CHEATS.map((c, i) => i).filter((i) => !st.usedCheats.includes(i));
  if (!pool.length) { st.usedCheats = []; pool = CHEATS.map((c, i) => i); }
  const k = R.pick(pool); st.usedCheats.push(k);
  const others = CHEATS.map((c, i) => i).filter((i) => i !== k).sort(() => Math.random() - 0.5).slice(0, 3);
  return { k, options: [k, ...others].sort(() => Math.random() - 0.5) };
}
function playCheatOnline() {
  const p = P(), s = st.streets[p.pos], t = st.task;
  if (st.phase !== 'task' || st.mode !== 'free' || !(p.cheats > 0)) return;
  clearInterval(timerId);
  const { k, options } = pickCheat();
  p.cheats--; p.cheatsUsed = (p.cheatsUsed || 0) + 1;
  const inv = !!st.invest; let gain = inv ? REWARD.freeInv : REWARD.free;
  // Для інших усе має виглядати як чесна відповідь: та сама статистика, яма «½ нагороди», монополія
  p.total++; p.qt++; p.correct++; p.qc++; p.audit = false;
  if (p.half) { gain = Math.round(gain / 2); p.half = false; st.halved = true; } else st.halved = false;
  s.owner = st.cur;
  addCash(p, gain, `правильна відповідь на «${s.topic}»${inv ? ' зі ставкою' : ''}`);
  let mono = false;
  if (SLOTS[s.slot].every((pos) => st.streets[pos].owner === st.cur) && !p.monos.includes(s.d)) { p.monos.push(s.d); addCash(p, REWARD.monopoly, `монополія на домен «${DOMAINS[s.d].name}»`); mono = true; }
  const right = t.type === 'num' ? N(t.ans) : t.options.find((o) => o.ok).text;
  const fake = fakeAnswer(t);
  st.cheat = { by: st.cur, k, pos: p.pos, topic: s.topic, options, accuser: null, done: null, gain, fine: inv ? REWARD.cheatFine * 2 : REWARD.cheatFine, task: JSON.parse(JSON.stringify(t)) };
  st.lastClaim = { by: st.cur, pos: p.pos, topic: s.topic, cheat: true, shown: fake, right, t: Date.now(), until: Date.now() + CLAIM_WIN }; st.flash = null;
  st.result = { ok: true, timeout: false, gain, shown: right, halved: st.halved, claim: p.pos, royalty: null, mono, cheat: true };
  st.phase = 'result'; save(); render();
}
// Чит-карта онлайн показує іншим правдоподібну, але неправильну відповідь
function fakeAnswer(t) {
  if (t.type !== 'num') { const w = t.options.filter((o) => !o.ok); return w.length ? R.pick(w).text : t.options[0].text; }
  const a = +t.ans, dec = (String(t.ans).split('.')[1] || '').length;
  for (let i = 0; i < 20; i++) {
    let v = a * R.pick([0.5, 0.75, 0.8, 1.2, 1.25, 1.5, 2]);
    // Округлюємо так само «кругло», як і правильна відповідь (12 500 → 15 600, а не 15 625)
    let step = 1; if (!dec) { let x = Math.abs(Math.round(a)); while (x && x % 10 === 0 && step < 1000) { x /= 10; step *= 10; } }
    v = dec ? +v.toFixed(dec) : Math.round(v / step) * step;
    if (v !== a) return N(v);
  }
  return N(a + 1);
}
// Онлайн: будь-хто, крім автора, може перевірити останню відповідь – поки результат на екрані або до наступного кидка
function challenge(idx) {
  const lc = st.lastClaim;
  if (!claimOpen() || idx === lc.by || !st.players[idx] || ['over', 'expose'].includes(st.phase)) return;
  const acc = st.players[idx], who = st.players[lc.by];
  let v, fx;
  if (lc.cheat && st.cheat && !st.cheat.done) {
    const c = st.cheat;
    addCash(who, -((c.gain || REWARD.free) + (c.fine || REWARD.cheatFine)), `викрита чит-карта на «${c.topic}»`);
    if (st.streets[c.pos].owner === c.by) { st.streets[c.pos].owner = null; st.streets[c.pos].level = 0; }
    fx = [{ k: lc.by, v: -((c.gain || REWARD.free) + (c.fine || REWARD.cheatFine)) }];
    acc.caught = (acc.caught || 0) + 1; who.correct = Math.max(0, who.correct - 1); who.qc = Math.max(0, who.qc - 1);
    v = { ok: true, title: 'Чит-карту викрито', text: `«${lc.topic}»: показано ${lc.shown} – це неправильно. Чит-карту гравця ${who.name} викрито (перевірка – ${acc.name}). ${who.name}: –${USD(c.gain)} і ${USD(c.fine)} штрафу, вулиця звільнилася. Тепер ${acc.name} розв'язує цю задачу: правильно – вулиця й +${USD(REWARD.catcher)}.` };
    // Бонус: той, хто викрив, розв'язує ту саму задачу. Поточний крок гри ставимо на паузу.
    if (c.task && !['rolling', 'moving'].includes(st.phase)) {
      const secs = st.timer || 60;
      st.bounty = { k: idx, pos: c.pos, topic: c.topic, task: c.task, secs, deadline: Date.now() + secs * 1000, back: st.phase, at: Date.now(), done: null };
      st.phase = 'bounty';
    }
    st.cheat = null;
  } else {
    addCash(acc, REWARD.falseAlarm, `хибна перевірка відповіді ${who.name}`);
    fx = [{ k: idx, v: REWARD.falseAlarm }];
    v = { ok: false, title: 'Відповідь правильна', text: `«${lc.topic}»: відповідь гравця ${who.name} правильна. ${acc.name}: ${USD(REWARD.falseAlarm)} за хибну перевірку.` };
  }
  log(v.text);
  st.lastClaim = null;
  if (st.phase === 'result' && st.result) st.result.verdict = v;
  st.flash = { ...v, until: Date.now() + 12000 };
  st.cashFx = { id: ((st.cashFx && st.cashFx.id) || 0) + 1, at: Date.now(), items: fx };
  save(); render();
}
// Онлайн: відповідь можна перевірити 30 с – навіть якщо автор уже натиснув «Далі»
const CLAIM_WIN = 30000;
const claimOpen = () => !!(st && st.online && st.lastClaim && st.lastClaim.until && Date.now() < st.lastClaim.until);
const nextBtn = () => `<button class="btn primary" onclick="act('endTurn')">Далі</button>`;
// Рядок «Відповідь гравця … · Перевірити» для всіх фаз, крім екрана результату (там своя картка)
function lastAnsHTML() {
  if (!claimOpen() || st.phase === 'result' || st.phase === 'over') return '';
  const me = netMe(), lc = st.lastClaim; if (me < 0 || me === lc.by) return '';
  return `<div class="lastans chk"><span>Відповідь гравця ${esc(st.players[lc.by].name)} на «${esc(lc.topic)}»: <b>${esc(lc.shown || '')}</b></span>${checkBtn()}</div>`;
}
const flashHTML = () => st && st.online && st.flash && Date.now() < st.flash.until && st.phase !== 'bounty' && !(st.phase === 'result' && st.result && st.result.verdict) ? `<div class="flash">${verdictHTML(st.flash)}</div>` : '';
function bountyAnswer(raw) {
  const b = st.bounty; if (st.phase !== 'bounty' || !b || b.done) return;
  const t = b.task; let ok = false, shown = '—';
  if (raw !== null && raw !== undefined) {
    if (t.type === 'num') { const v = norm(raw); if (v === '' || isNaN(Number(v))) return; ok = numOk(v, t.ans); shown = String(raw); }
    else { if (!t.options[raw]) return; ok = t.options[raw].ok; shown = t.options[raw].text; }
  }
  const acc = st.players[b.k], s = st.streets[b.pos];
  if (ok) {
    if (s.owner === null) s.owner = b.k;
    addCash(acc, REWARD.catcher, `розв'язав задачу «${b.topic}» після викриття`);
    st.cashFx = { id: ((st.cashFx && st.cashFx.id) || 0) + 1, at: Date.now(), items: [{ k: b.k, v: REWARD.catcher }] };
    log(`${acc.name} розв'язав задачу «${b.topic}»: вулиця й +${USD(REWARD.catcher)}.`);
  } else log(`«${b.topic}»: після викриття задачу не розв'язано, вулиця вільна.`);
  b.done = { ok, shown, timeout: raw === null || raw === undefined };
  save(); render();
}
function bountyClose() {
  const b = st.bounty; if (st.phase !== 'bounty' || !b || !b.done) return;
  if (b.back === 'task' && st.task && st.task.deadline) st.task.deadline += Date.now() - b.at;
  st.phase = b.back; st.bounty = null; st.flash = null;
  save(); render();
}
function bountyHTML() {
  const b = st.bounty, t = b.task, acc = st.players[b.k], mine = !st.online || netMe() === b.k;
  const right = t.type === 'num' ? N(t.ans) : t.options.find((o) => o.ok).text;
  const head = `<div class="chips"><span class="chip" style="--dc:#D62839">Після викриття</span></div>`;
  if (!b.done) {
    const input = t.type === 'num'
      ? `<form onsubmit="event.preventDefault();act('bountyAnswer',this.a.value)"><label class="fmt">${esc(t.fmt || '')}</label><input id="answer" name="a" autocomplete="off" inputmode="decimal" placeholder="Відповідь"><button class="btn primary">Відповісти</button></form>`
      : `<div class="opts">${t.options.map((o, i) => `<button class="opt" onclick="act('bountyAnswer',${i})"><span>${'ABCD'[i]}</span>${esc(o.text)}</button>`).join('')}</div>`;
    return `${head}<div class="taskhead"><span class="chip" style="--dc:#1F5D8C">«${esc(b.topic)}»</span><span class="timer" id="btimer"></span></div>
      <p class="muted">${mine ? `Чит викрито. Розв'яжи задачу правильно – і вулиця «${esc(b.topic)}» твоя, плюс ${USD(REWARD.catcher)}.` : `${esc(acc.name)} розв'язує задачу, на якій викрили чит. Правильно – вулиця й ${USD(REWARD.catcher)}.`}</p>
      <p class="q">${esc(t.q)}</p>${vizHTML(t.viz)}${mine ? input : ''}`;
  }
  const d = b.done, steps = Array.isArray(t.how) ? `<ol class="steps">${t.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : `<p>${esc(t.how || '')}</p>`;
  return `${head}<h2>${d.ok ? `Вулиця «${esc(b.topic)}» – гравця ${esc(acc.name)}` : d.timeout ? 'Час вийшов' : 'Не розв\'язано'}</h2>
    <p class="muted">${d.ok ? `Правильна відповідь: вулиця й +${USD(REWARD.catcher)}.` : 'Вулиця лишається вільною.'}</p>
    <div class="ans ${d.ok ? 'good' : 'wrong'}"><i>${d.ok ? '✓' : '✕'}</i><div><span>Відповідь гравця ${esc(acc.name)}</span><b>${esc(d.shown)}</b></div></div>
    ${d.ok ? '' : `<div class="ans good"><i>✓</i><div><span>Правильна відповідь</span><b>${esc(right)}</b></div></div>`}
    <div class="recap"><span>Задача · ${esc(b.topic)}</span><p class="q">${esc(t.q)}</p>${vizHTML(t.viz)}</div>
    <div class="solve"><h4>Розв'язання</h4>${steps}</div>${t.sol ? `<div class="solviz"><h4>Правильний графік</h4>${vizHTML(t.sol)}</div>` : ''}
    <button class="btn primary" onclick="act('bountyClose')">Повернутися до гри</button>`;
}
const verdictHTML = (v) => `<div class="note verdict ${v.ok ? 'caught' : 'honest'}"><b>${esc(v.title)}</b> ${esc(v.text)}</div>`;
const checkBtn = () => `<button class="chkbtn" onclick="act('exposeOpen')"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>Перевірити</button>`;
function exposeOpen() { if (!st.cheat || st.phase !== 'roll') return; st.back = 'roll'; st.phase = 'expose'; st.cheat.accuser = null; save(); render(); }
function exposeWho(i) { if (st.phase !== 'expose' || i === st.cheat.by || st.cheat.done) return; st.cheat.accuser = i; render(); }
function exposeAnswer(k) {
  const c = st.cheat;
  if (st.phase !== 'expose' || c.accuser === null || c.done) return;
  const cheater = st.players[c.by], acc = st.players[c.accuser], ok = k === c.k;
  if (ok) {
    addCash(cheater, -((c.gain || REWARD.cheat) + (c.fine || REWARD.cheatFine)), `викритий звіт по «${c.topic}»`);
    if (st.streets[c.pos].owner === c.by) { st.streets[c.pos].owner = null; st.streets[c.pos].level = 0; }
    addCash(acc, REWARD.catcher, 'викрив чит-карту');
    acc.caught = (acc.caught || 0) + 1;
  } else addCash(acc, REWARD.falseAlarm, 'хибне звинувачення');
  c.done = { ok, pick: k }; st.lastClaim = null; save(); render();
}
function exposeClose() { st.cheat = null; st.lastClaim = null; st.phase = 'roll'; save(); render(); }

function takeDividend() {
  const p = P(), s = st.streets[p.pos], v = LEVELS[s.level || 0].dividend;
  addCash(p, v, `дивіденди з вулиці «${s.topic}»`);
  endTurn();
}
function upgradeStreet() {
  const p = P(), s = st.streets[p.pos], next = LEVELS[(s.level || 0) + 1];
  if (!next || p.cash < next.cost) return;
  addCash(p, -next.cost, `покращення «${s.topic}» до рівня «${next.name}»`);
  s.level = (s.level || 0) + 1;
  endTurn();
}

function chooseStreet(pos) {
  if (st.phase !== 'choose' || !st.choose.includes(pos)) return;
  const p = P(); st.choose = null; st.phase = 'moving'; render();
  log(`${p.name}: «Розвилка» – обрано «${st.streets[pos].topic}».`);
  Tokens.glide(st.cur, pos).then(() => { p.pos = pos; landStreet(p, st.streets[pos]); });
}

function pickTask(d, t) {
  // Не повторюємо умову в межах гри: спершу невикористані шаблони теми, потім домену,
  // далі – найменш використані шаблони домену, кожен генерує нові числа.
  st.seenQ = st.seenQ || [];
  const uses = (i) => st.used.filter((x) => x === i).length;
  const idx = TEMPLATES.map((x, i) => i), dom = idx.filter((i) => TEMPLATES[i].d === d);
  const order = [
    ...R.shuffle(dom.filter((i) => TEMPLATES[i].t === t && !st.used.includes(i))),
    ...R.shuffle(dom.filter((i) => TEMPLATES[i].t !== t && !st.used.includes(i))),
    ...R.shuffle(dom.filter((i) => st.used.includes(i))).sort((x, y) => (TEMPLATES[y].t === t) - (TEMPLATES[x].t === t) || uses(x) - uses(y)),
  ];
  let i = order[0], g = null;
  for (const k of order) {
    for (let n = 0; n < 40; n++) { const c = TEMPLATES[k].gen(); if (!st.seenQ.includes(c.q + (c.viz ? JSON.stringify(c.viz) : ''))) { g = c; break; } }
    if (g) { i = k; break; }
  }
  if (!g) g = TEMPLATES[i].gen();
  st.used.push(i);
  st.seenQ.push(g.q + (g.viz ? JSON.stringify(g.viz) : ''));
  if (g.options) g.options = g.options.sort(() => Math.random() - 0.5);
  return { ...g, type: TEMPLATES[i].type, d, t: TEMPLATES[i].t };
}

function openTask() {
  const p = P(), s = st.streets[p.pos];
  if (st.invest) p.invest--;
  st.task = pickTask(s.d, s.topic);
  const p2 = P(), secs = st.timer ? (p2.short ? Math.round(st.timer / 2) : st.timer) : 0;
  p2.short = false; st.task.secs = secs;
  st.task.deadline = secs ? Date.now() + secs * 1000 : null;
  st.phase = 'task'; save(); render();
  const inp = $('#answer'); if (inp) inp.focus();
}

// Числова відповідь зараховується з невеликим допуском: 1% або половина останнього знака відповіді.
// Так 1 249 замість 1 250 (округлення частини хвиль) – теж правильно, а явно інше число – ні.
function numOk(v, ans) {
  const x = Number(v), a = Number(ans); if (!isFinite(x)) return false;
  const dec = (String(ans).split('.')[1] || '').length;
  return Math.abs(x - a) <= Math.max(Math.abs(a) * 0.01, 0.5 * Math.pow(10, -dec)) + 1e-9;
}
const norm = (v) => String(v).replace(/[\s $%]/g, '').replace(',', '.').replace(/[–—−]/g, '-');

function sendAnswer(raw) {
  if (st.phase !== 'task') return;
  const t = st.task, p = P(), s = st.streets[p.pos];
  let ok = false, shown;
  if (raw === null) { shown = '—'; }
  else if (t.type === 'num') {
    const v = norm(raw);
    if (v === '' || isNaN(Number(v))) return;
    ok = numOk(v, t.ans); shown = raw;
  } else { if (!t.options[raw]) return; ok = t.options[raw].ok; shown = t.options[raw].text; }
  const timeout = raw === null;
  p.total++; p.qt++;
  let gain = 0;
  const owner = s.owner !== null ? st.players[s.owner] : null;
  if (ok) {
    p.correct++; p.qc++; p.audit = false;
    gain = st.mode === 'free' ? (st.invest ? REWARD.freeInv : REWARD.free) : (st.invest ? REWARD.chInv : REWARD.ch);
    if (p.half) { gain = Math.round(gain / 2); p.half = false; st.halved = true; } else st.halved = false;
    addCash(p, gain, `правильна відповідь на «${s.topic}»${st.invest ? ' зі ставкою' : ''}`);
    if (st.mode === 'free') {
      s.owner = st.cur;
      st.lastClaim = { by: st.cur, pos: p.pos, topic: s.topic, cheat: false, shown: t.type === 'num' ? N(t.ans) : t.options.find((o) => o.ok).text, t: Date.now(), until: Date.now() + CLAIM_WIN }; st.flash = null;
      const slotOwned = SLOTS[s.slot].every((pos) => st.streets[pos].owner === st.cur);
      if (slotOwned && !p.monos.includes(s.d)) { p.monos.push(s.d); addCash(p, REWARD.monopoly, `монополія на домен «${DOMAINS[s.d].name}»`); }
    }
    p.streak++;
    if (p.streak === 3) { p.streak = 0; addCash(p, REWARD.streak, 'три правильні поспіль'); }
  } else {
    p.streak = 0;
    if (st.invest) { gain = REWARD.lose; addCash(p, gain, 'програна ставка'); }
    else log(`${p.name}: ${timeout ? 'час вийшов' : 'помилка'} на «${s.topic}».`);
    if (owner) {
      const r = LEVELS[s.level || 0].royalty * (owner.monos.includes(s.d) ? 2 : 1);
      addCash(owner, r, `роялті з вулиці «${s.topic}»`);
      st.royalty = { name: owner.name, v: r };
    }
  }
  st.result = { ok, timeout, gain, shown, halved: ok && st.halved, claim: ok && st.mode === 'free' ? p.pos : null, royalty: !ok && owner ? st.royalty : null, mono: ok && st.mode === 'free' && p.monos.includes(s.d) && SLOTS[s.slot].every((pos) => st.streets[pos].owner === st.cur) };
  st.phase = 'result'; save(); render();
}

function message(title, text, next) { st.msg = { title, text }; st.phase = 'msg'; st.next = next.name; save(); render(); }
const NEXT = { endTurn, afterTrap };

function endTurn() {
  st.msg = null; st.via = null; st.task = null; st.result = null; st.invest = false;
  const p = P();
  if (st.pendingExtra && !p.skip) {
    st.pendingExtra = false;
    st.phase = 'roll'; st.msg = info('double'); save(); return render();
  }
  st.pendingExtra = false; st.doubles = 0;
  let guard = 0, newRound = false;
  do {
    st.cur = (st.cur + 1) % st.players.length;
    if (st.cur === 0) {
      st.round++; newRound = true;
      const allOwned = Object.values(st.streets).every((s) => s.owner !== null);
      if ((st.rounds && st.round > st.rounds) || allOwned) { st.phase = 'over'; log('Гру завершено.'); save(); return render(); }
    }
    if (P().skip) { P().skip = false; log(`${P().name} пропускає хід.`); continue; }
    break;
  } while (++guard < 20);
  if (newRound) {
    st.queue = [];
    if ((st.round - 1) % 5 === 0) st.queue.push('quarter');
  }
  nextEvent();
}

function nextEvent() {
  const ev = st.queue && st.queue.shift();
  if (ev === 'quarter') return startQuarter();
  if (ev === 'blitz') return startBlitz();
  st.phase = 'roll'; save(); render();
}

// Квартальний звіт: податок за вулиці й бонус найточнішому аналітику кварталу
function startQuarter() {
  const q = Math.floor((st.round - 1) / 5);
  const rows = st.players.map((p, i) => {
    const streets = Object.values(st.streets).filter((s) => s.owner === i).length;
    return { i, name: p.name, color: p.color, streets, tax: -1000 * streets, acc: p.qt ? p.qc / p.qt : -1, qc: p.qc, qt: p.qt };
  });
  const best = Math.max(...rows.map((r) => r.acc));
  const top = rows.filter((r) => r.acc === best && best > 0);
  const maxC = Math.max(...top.map((r) => r.qc));
  rows.forEach((r) => {
    const p = st.players[r.i];
    r.bonus = top.some((t) => t.i === r.i && t.qc === maxC) ? 3000 : 0;
    if (r.tax) addCash(p, r.tax, `квартальний податок за ${r.streets} вул.`);
    if (r.bonus) addCash(p, r.bonus, 'найточніший аналітик кварталу');
    p.qc = 0; p.qt = 0;
  });
  st.quarter = { n: q, rows };
  st.phase = 'quarter'; save(); render();
}

// Бліц: одне коротке питання для всіх, відповідає той, хто перший назвався
function startBlitz() {
  let pool = BLITZ.map((b, i) => i).filter((i) => st.domains.includes(BLITZ[i].d) && !st.usedBlitz.includes(i));
  if (!pool.length) pool = BLITZ.map((b, i) => i).filter((i) => st.domains.includes(BLITZ[i].d));
  if (!pool.length) return nextEvent();
  const i = R.pick(pool); st.usedBlitz.push(i);
  const b = BLITZ[i].gen ? { d: BLITZ[i].d, ...BLITZ[i].gen() } : BLITZ[i];
  const options = b.o.map((text, k) => ({ text, ok: k === 0 })).sort(() => Math.random() - 0.5);
  st.blitz = { q: b.q, why: b.why, d: b.d, options, who: null, locked: [], done: false, winner: null, deadline: st.timer ? Date.now() + 30000 : null };
  st.phase = 'blitz'; save(); render();
}
function blitzWho(i) { if (st.blitz.done || st.blitz.locked.includes(i)) return; st.blitz.who = i; render(); }
function blitzAnswer(k) {
  const b = st.blitz;
  if (b.done || b.who === null) return;
  const p = st.players[b.who];
  p.total++; p.qt++;
  if (b.options[k].ok) { p.correct++; p.qc++; addCash(p, 3000, 'бліц'); b.winner = b.who; b.done = true; }
  else {
    addCash(p, -1000, 'помилка в бліці'); b.locked.push(b.who); b.wrong = (b.wrong || []).concat(k); b.who = null;
    if (b.locked.length >= st.players.length) b.done = true;
  }
  save(); render();
}
function blitzTimeout() { if (st.phase === 'blitz' && !st.blitz.done) { st.blitz.done = true; save(); render(); } }

// ───────── Відображення ─────────
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [28, 50], [28, 76], [72, 24], [72, 50], [72, 76]] };
const dieHTML = (v) => `<div class="die">${PIPS[v].map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join('')}</div>`;

let lastView = '';
// Поки палець чи кнопка миші натиснуті, не перебудовуємо екран: інакше кнопка під ними
// зникає між натисканням і відпусканням, і клік губиться (доводилось тиснути двічі).
let lastCashFx = 0;
let ptrDown = false, renderLater = false, ptrT = 0;
const flushRender = () => { ptrDown = false; clearTimeout(ptrT); if (renderLater) { renderLater = false; setTimeout(render, 0); } };
document.addEventListener('pointerdown', () => { ptrDown = true; clearTimeout(ptrT); ptrT = setTimeout(flushRender, 700); }, true);
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, flushRender, true));
function render() {
  if (ptrDown && st && st.phase !== 'setup') { renderLater = true; return; }
  renderLater = false;
  const app = $('#app');
  if (!st || st.phase === 'setup') { app.innerHTML = renderSetup(); lastView = ''; return; }
  const oldPanel = document.querySelector('.panel'), oldTop = oldPanel ? oldPanel.scrollTop : 0;
  const view = st.phase + ':' + st.cur + ':' + (st.task ? st.task.q : '') + ':' + (st.result ? 1 : 0);
  app.innerHTML = `
    <div class="game">
      <div class="board-wrap">${renderBoard()}</div>
      <aside class="panel">
        <div class="panel-head">
          <div><b>${st.rounds ? `Раунд ${Math.min(st.round, st.rounds)} з ${st.rounds}` : `Раунд ${st.round}`}</b></div>
          <div class="head-actions"><button class="menubtn" onclick="quit()" aria-label="Вийти в меню"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Меню</button><button class="link" onclick="toggleSound()" aria-label="${soundOn() ? 'Вимкнути звук' : 'Увімкнути звук'}"><svg class="sndic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${soundOn() ? '<path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5"/><path d="M21 9.5l-5 5"/>'}</svg><span class="sndt">${soundOn() ? 'Звук увімк.' : 'Звук вимк.'}</span></button><button class="link" onclick="openRules()">Правила</button></div>
        </div>
        ${renderPlayers()}
        <div class="action">${flashHTML()}${st.online ? lastAnsHTML() : ''}${renderAction()}</div>
        <details class="log"><summary>Журнал</summary>${st.log.map((l) => `<div>${esc(l)}</div>`).join('')}</details>
      </aside>
    </div>`;
  netAfterRender();
  // На телефоні панель прокручується: після зміни кроку гри показуємо дію, а не список гравців
  const panel = document.querySelector('.panel');
  if (panel && window.innerWidth <= 900) {
    if (view !== lastView) { const act = panel.querySelector('.action'); panel.scrollTop = act ? Math.max(0, act.getBoundingClientRect().top - panel.getBoundingClientRect().top - 10) : 0; }
    else panel.scrollTop = oldTop;
  }
  lastView = view;
  if (st.phase === 'task') startTimer();
  if (st.phase === 'blitz') startBlitzTimer();
  const stage = $('#stage');
  if (stage && !(window.D3 && D3.Dice3D.attach(stage))) stage.innerHTML = `<div class="dice">${st.dice.map(dieHTML).join('')}</div>`;
  const board = $('.board');
  if (board) Tokens.attach(board);
  if (st.cashFx && st.cashFx.id !== lastCashFx) { const f = st.cashFx; lastCashFx = f.id; if (Date.now() - f.at < 6000) requestAnimationFrame(() => Fx.cash(f.items)); }
  if (st.phase === 'result' && !st.result.fxDone) { st.result.fxDone = true; const k = st.cur, r = st.result; requestAnimationFrame(() => Fx.result(r, k)); }
}

function renderBoard() {
  let cells = '';
  for (let i = 0; i < CELLS; i++) {
    const [r, c] = cellPos(i), s = st.streets[i], sp = SPECIAL[i];
    const choosable = st.phase === 'choose' && st.choose.includes(i);
    const side = r === SIDE - 1 ? 'b' : r === 0 ? 't' : c === 0 ? 'l' : 'r';
    const pos = `grid-row:${r + 1};grid-column:${c + 1}`;
    if (s) {
      const own = s.owner !== null ? st.players[s.owner] : null;
      cells += `<div class="cell street side-${side}${own ? ' owned' : ''}${choosable ? ' choose' : ''}" data-i="${i}" style="${pos};--dc:${TONES['s' + s.slot][0]}${own ? `;--oc:${own.color}` : ''}" ${choosable ? `onclick="act('chooseStreet',${i})"` : ''} title="${esc(DOMAINS[s.d].name)} · ${esc(s.topic)}">
        <span class="band"></span>${badge(ICONS['t:' + s.topic] ? 't:' + s.topic : s.d, 's' + s.slot)}<span class="nm">${esc(s.topic)}</span>${own ? `<span class="ownmark" title="${esc(own.name)}">${esc(own.name[0])}</span>` : ''}${s.level ? `<span class="lvl">${'<i></i>'.repeat(s.level)}</span>` : ''}</div>`;
    } else if (CORNERS.includes(i)) {
      const red = sp.kind === 'start' || sp.kind === 'audit';
      cells += `<div class="cell corner${red ? ' red' : ''}" data-i="${i}" style="${pos}">${badge(sp.kind, red ? 'red' : 's1', 'big')}<span class="cn">${sp.name}</span></div>`;
    } else {
      cells += `<div class="cell spec" data-i="${i}" style="${pos}">${badge(sp.kind, 'ice')}<span class="nm">${sp.name}</span></div>`;
    }
  }
  const p = P();
  return `<div class="board-plate"><div class="board">${boardDefs()}${cells}
    <div class="center">
      <div class="dice-stage" id="stage"></div>
      <h1 class="title">Аналітична<br>монополія</h1>
      <div class="turnpill"><span class="pdot" style="background:${p.color}"></span>Хід: <b>${esc(p.name)}</b></div>
    </div></div></div>`;
}

function renderPlayers() {
  const sorted = st.players.map((p, i) => ({ ...p, i }));
  return `<div class="players">${sorted.map((p) => {
    const streets = Object.values(st.streets).filter((s) => s.owner === p.i).length;
    return `<div class="pl${p.i === st.cur && st.phase !== 'over' ? ' active' : ''}">
      <span class="dot" style="background:${p.color}"></span>
      <span class="nm"><span class="nmt">${esc(p.name)}</span></span>
      <span class="meta">${st.online && p.uid && typeof netAbsentFor === 'function' && netAbsentFor(p.uid) > 0 ? '<em class="tag">не на зв\'язку</em> ' : ''}${p.audit ? '<em class="tag">аудит</em> ' : ''}${p.skip ? '<em class="tag">пропуск</em> ' : ''}${p.half ? '<em class="tag">½ нагороди</em> ' : ''}${p.short ? '<em class="tag">½ часу</em> ' : ''}<span class="stats">${streets} вул. · <span class="lbl">ставки </span><span title="Ставки">${'●'.repeat(p.invest)}${'○'.repeat(3 - p.invest)}</span>${p.cheats && (!st.online || netMe() === p.i) ? ` · <span class="lbl">чит </span><span title="Чит-карти">${'◆'.repeat(p.cheats)}</span>` : ''}</span></span>
      <span class="cash${p.cash < 0 ? ' neg' : ''}" id="cash-${p.i}">${USD(p.cash)}</span></div>`;
  }).join('')}</div>`;
}

// Підказка з назвою клітинки (на телефоні назви на полі сховані)
document.addEventListener('click', (e) => {
  const c = e.target.closest && e.target.closest('.cell');
  document.querySelectorAll('.celltip').forEach((t) => t.remove());
  if (!c || !st || c.classList.contains('choose') || window.innerWidth > 900) return;
  const i = +c.dataset.i, s = st.streets[i], sp = SPECIAL[i], plate = c.closest('.board');
  const own = s && s.owner !== null ? st.players[s.owner].name : null;
  const tip = document.createElement('div'); tip.className = 'celltip';
  tip.innerHTML = s ? `${esc(s.topic)}<small>${esc(DOMAINS[s.d].name)}${own ? ' · ' + esc(own) : ''}</small>` : esc(sp.name);
  const top = c.offsetTop, left = Math.min(Math.max(c.offsetLeft + c.offsetWidth / 2, 70), plate.clientWidth - 70);
  tip.style.left = left + 'px'; tip.style.top = (top < 40 ? top + c.offsetHeight + 34 : top - 4) + 'px';
  plate.appendChild(tip); setTimeout(() => tip.remove(), 1800);
});

// ───────── Графіки й таблиці в умовах кейсів ─────────
const VZC = ['#1F5D8C', '#D62839', '#2E6D99'];
const fmtv = (v) => N(v);
function vizHTML(v) {
  if (!v) return '';
  if (v.kind === 'table') {
    const hc = (ri, i) => (v.hl || []).some(([a, b]) => a === ri && b === i);
    return `<div class="viz"><table class="vt"><thead><tr>${v.cols.map((c, i) => `<th${v.newCols && i >= v.cols.length - v.newCols ? ' class="new"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r, ri) => `<tr class="${v.hlRow === ri ? 'hl' : ''}${(v.bad || []).includes(ri) ? ' bad' : ''}">${r.map((c, i) => `<td class="${i ? 'num' : ''}${hc(ri, i) ? ' hc' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${v.note ? `<div class="vcap">${esc(v.note)}</div>` : ''}</div>`;
  }
  if (v.kind === 'funnel') {
    const max = v.steps[0].value;
    return `<div class="viz vf">${v.steps.map((s, i) => `${i ? `<div class="vfconv${v.hl === i ? ' up' : ''}">↓ ${Math.round(s.value / v.steps[i - 1].value * 100)}% переходять далі${v.hl === i ? ' (+10 п.п.)' : ''}</div>` : ''}<div class="vfrow"><span class="vfl">${esc(s.label)}</span><div class="vfbar">${s.was != null && s.was !== s.value ? `<em style="width:${Math.max(2, s.value / max * 100)}%"></em><i style="width:${Math.max(2, s.was / max * 100)}%"></i>` : `<i style="width:${Math.max(2, s.value / max * 100)}%"></i>`}</div><b>${fmtv(s.value)}${s.was != null && s.was !== s.value ? `<small class="vup">+${fmtv(s.value - s.was)}</small>` : ''}</b></div>`).join('')}${v.note ? `<div class="vcap">${esc(v.note)}</div>` : ''}</div>`;
  }
  if (v.kind === 'cohort') {
    const cell = (x, j, r) => x == null ? '<td class="empty"></td>' : `<td style="background:rgba(31,93,140,${(0.1 + x / 100 * 0.8).toFixed(2)});color:${x > 45 ? '#fff' : 'var(--ink)'}"${j === v.ask ? ` class="${v.solved ? 'got' : 'ask'}"` : ''}>${x}%${v.solved && j === v.ask && r.people != null ? `<small>${fmtv(r.people)} люд.</small>` : ''}</td>`;
    return `<div class="viz"><table class="vc"><thead><tr><th></th>${v.cols.map((c, j) => `<th${j === v.ask ? ` class="${v.solved ? 'got' : 'ask'}"` : ''}>${esc(c)}${j === v.ask && !v.solved ? ' ?' : ''}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r) => `<tr><th>${esc(r.label)}</th>${r.cells.map((x, j) => cell(x, j, r)).join('')}</tr>`).join('')}${v.total != null ? `<tr class="vsum"><th>Разом</th>${v.cols.map((_, j) => j === v.ask ? `<td class="got">${fmtv(v.total)}</td>` : '<td></td>').join('')}</tr>` : ''}</tbody></table>${v.note ? `<div class="vcap">${esc(v.note)}</div>` : ''}</div>`;
  }
  if (v.kind === 'line') {
    const W = 430, H = 220, L = 38, R = 94, T = 26, B = 28, all = v.series.flatMap((s) => s.values);
    const yMax = Math.ceil(Math.max(...all) / 10) * 10, xs = (i) => L + (W - L - R) * i / (v.x.length - 1), ys = (y) => T + (H - T - B) * (1 - y / yMax);
    let g = '';
    for (const y of [0, yMax / 2, yMax]) g += `<line x1="${L}" x2="${W - R}" y1="${ys(y)}" y2="${ys(y)}" class="vg"/><text x="${L - 8}" y="${ys(y) + 4}" class="vy">${y}${v.unit}</text>`;
    v.x.forEach((x, i) => { g += `<text x="${xs(i)}" y="${H - 8}" class="vx">${esc(x)}</text>`; });
    if (v.band) { const [a, b] = v.band; g += `<rect x="${xs(a) - 10}" y="${T - 6}" width="${xs(b) - xs(a) + 20}" height="${H - T - B + 6}" rx="8" fill="#2E8B57" opacity=".09"/><text x="${(xs(a) + xs(b)) / 2}" y="${T + 6}" class="vv" fill="#2E7D4F">${esc(v.bandLabel || '')}</text>`; }
    v.series.forEach((s, k) => {
      const c = VZC[k];
      if (v.focus != null) g += `<g opacity="${v.focus === k ? 1 : 0.35}">`;
      g += `<polyline points="${s.values.map((y, i) => `${xs(i)},${ys(y)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
      s.values.forEach((y, i) => {
        const other = v.series[1 - k] ? v.series[1 - k].values[i] : -1;
        const above = y > other || (y === other && k === 1);
        const same = Math.abs(y - other) < 0.6 && k === 0;
        g += `<circle cx="${xs(i)}" cy="${ys(y)}" r="4.5" fill="#fff" stroke="${c}" stroke-width="2.5"/>`;
        g += `<text x="${xs(i)}" y="${ys(y) + (above ? -11 : 19)}" class="vv" fill="${c}">${N(y)}${v.unit}</text>`;
      });
      const last = s.values.length - 1, ly = ys(s.values[last]), ol = v.series[1 - k] ? s.values[last] >= v.series[1 - k].values[last] : true;
      g += `<text x="${W - R + 16}" y="${ly + (ol ? -2 : 12)}" class="vn" fill="${c}">${esc(s.name)}</text>`;
      if (v.focus != null) g += '</g>';
    });
    return `<div class="viz"><svg viewBox="0 0 ${W} ${H}" class="vsvg" role="img" aria-label="Графік: ${v.series.map((s) => esc(s.name)).join(' і ')}">${g}</svg>${v.note ? `<div class="vcap">${esc(v.note)}</div>` : ''}</div>`;
  }
  if (v.kind === 'bars') {
    const W = 420, H = 190, L = 8, R = v.marks ? 92 : 8, T = 22, B = 26, n = v.values.length, max = Math.max(...v.values);
    const bw = (W - L - R) / n, ys = (y) => T + (H - T - B) * (1 - y / max);
    let g = `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" class="vaxis"/>`;
    v.values.forEach((y, i) => {
      const x = L + bw * i + bw * 0.18, w = bw * 0.64;
      g += `<rect x="${x}" y="${ys(y)}" width="${w}" height="${H - B - ys(y)}" rx="5" fill="${(v.hl && v.hl[i]) || '#1F5D8C'}"/><text x="${x + w / 2}" y="${ys(y) - 7}" class="vv" fill="#0E2233">${y}</text><text x="${x + w / 2}" y="${H - 8}" class="vx">${i + 1}</text>`;
    });
    const ms = (v.marks || []).map((m) => ({ ...m, y: ys(m.y), ty: ys(m.y) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ms.length; i++) if (ms[i].ty - ms[i - 1].ty < 22) ms[i].ty = ms[i - 1].ty + 22;
    ms.forEach((m) => {
      g += `<line x1="${L}" x2="${W - R + 6}" y1="${m.y}" y2="${m.y}" stroke="${m.color}" stroke-width="2" stroke-dasharray="6 5"/>${m.ty !== m.y ? `<line x1="${W - R + 6}" x2="${W - R + 10}" y1="${m.y}" y2="${m.ty}" stroke="${m.color}" stroke-width="1.5"/>` : ''}<rect x="${W - R + 10}" y="${m.ty - 10}" width="${R - 12}" height="20" rx="10" fill="#fff" stroke="${m.color}" stroke-width="1.2"/><text x="${W - R + 10 + (R - 12) / 2}" y="${m.ty + 4}" class="vml" text-anchor="middle" fill="${m.color}">${esc(m.label)}</text>`;
    });
    return `<div class="viz"><svg viewBox="0 0 ${W} ${H}" class="vsvg" role="img" aria-label="${esc(v.title || '')}: ${v.values.join(', ')}">${g}</svg>${v.title ? `<div class="vcap">${esc(v.title)}</div>` : ''}</div>`;
  }
  if (v.kind === 'dots') {
    const W = 420, H = 112, L = 16, R = 16, max = Math.ceil(Math.max(...v.values) / 10) * 10, xs = (x) => L + (W - L - R) * x / max, base = 78;
    const seen = {};
    let g = `<line x1="${L}" x2="${W - R}" y1="${base}" y2="${base}" class="vaxis"/>`;
    for (let t = 0; t <= max; t += max <= 50 ? 10 : 20) g += `<line x1="${xs(t)}" x2="${xs(t)}" y1="${base}" y2="${base + 5}" class="vaxis"/><text x="${xs(t)}" y="${base + 22}" class="vx">${t}</text>`;
    [...v.values].sort((p, q) => p - q).forEach((x) => {
      const n = seen[x] = (seen[x] || 0) + 1, cy = base - 12 - (n - 1) * 20;
      g += `<circle cx="${xs(x)}" cy="${cy}" r="8" fill="#1F5D8C" opacity=".9"/>${n === 1 ? `<text x="${xs(x)}" y="${cy - 14 - (v.values.filter((z) => z === x).length - 1) * 20}" class="vv" fill="#0E2233">${x}</text>` : ''}`;
    });
    g += `<text x="${W - R}" y="${base + 22}" class="vx" text-anchor="end" dx="0">${esc(v.unit)}</text>`;
    return `<div class="viz"><svg viewBox="0 0 ${W} ${H}" class="vsvg" role="img" aria-label="Точки: ${v.values.join(', ')} ${esc(v.unit)}">${g}</svg></div>`;
  }
  return '';
}

const acc = (c, t) => t ? `<b>${Math.round(c / t * 100)}%</b> <small class="accn">${c} з ${t}</small>` : '—';
function noteHTML(m) {
  if (!m) return '';
  const tone = m.icon === 'audit' || m.icon === 'start' ? 'red' : m.icon ? 'ice' : null;
  return `<div class="note withicon">${m.icon ? badge(m.icon, tone) : ''}<div><b>${esc(m.title)}</b><span>${esc(m.text)}</span></div></div>`;
}

function renderAction() {
  const p = P();
  switch (st.phase) {
    case 'roll':
    case 'rolling':
    case 'moving':
      return `${noteHTML(st.msg)}${st.online ? '' : st.cheat && st.phase === 'roll' && st.cheat.by !== st.cur ? `<div class="suspect">${badge('cheat', 'red')}<div><b>Підозрілий звіт від ${esc(st.players[st.cheat.by].name)}</b><p>«${esc(CHEATS[st.cheat.k].r)}»</p><button class="btn" onclick="act('exposeOpen')">Викрити</button></div></div>` : ''}
        <p class="muted yourturn">${esc(p.name)}, твій хід.</p>
        <button class="btn primary accent" ${st.phase !== 'roll' ? 'disabled' : ''} onclick="act('roll')">${st.phase === 'rolling' ? 'Кубики котяться…' : 'Кинути кубики'}</button>
        <p class="hint kbd">Пробіл або Enter – кинути</p>`;
    case 'choose':
      return noteHTML(st.msg);
    case 'msg':
      return `<div class="msghead">${st.msg.icon ? badge(st.msg.icon, st.msg.icon === 'audit' || st.msg.icon === 'start' ? 'red' : 'ice', 'big') : ''}<h2>${esc(st.msg.title)}</h2></div>${st.msg.lead ? `<p class="muted">${esc(st.msg.lead)}</p>` : ''}<p>${esc(st.msg.text)}</p><button class="btn primary" onclick="act('next')">Далі</button>`;
    case 'street': {
      const s = st.streets[p.pos], dom = DOMAINS[s.d];
      const owner = s.owner !== null ? st.players[s.owner] : null;
      const canInv = p.invest > 0 && !p.audit;
      const win = st.mode === 'free' ? (st.invest ? REWARD.freeInv : REWARD.free) : (st.invest ? REWARD.chInv : REWARD.ch);
      const lose = st.invest ? REWARD.lose : 0;
      return `${noteHTML(st.via)}<div class="chips"><span class="chip" style="--dc:${DOMAIN_COLORS[s.slot]}">${dom.name}</span><span class="chip ghost">${dom.group}</span></div>
        <h2>${esc(s.topic)}</h2>
        <p class="muted">${st.mode === 'free' ? 'Вільна вулиця. Правильна відповідь – і вона твоя.' : `Вулиця гравця ${esc(owner.name)}. Правильна відповідь – бонус тобі; помилка – роялті власнику (+${USD(LEVELS[s.level || 0].royalty * (owner.monos.includes(s.d) ? 2 : 1))}${s.level ? `, рівень «${LEVELS[s.level].name}»` : ''}).`}</p>
        <div class="note">${st.timer ? `${st.timer / 60} хв і одна спроба. Таймер стартує, щойно відкриєш завдання.` : 'Одна спроба, без таймера.'}</div>
        <div class="stakes"><div><small>Правильно</small><b>+${USD(win)}</b></div><div><small>Помилка або час вийшов</small><b>${lose ? USD(lose) : '$0'}</b></div></div>
        <label class="toggle${canInv ? '' : ' off'}"><input type="checkbox" ${st.invest ? 'checked' : ''} ${canInv ? '' : 'disabled'} onchange="act('invest',this.checked)">
          <span><b>Ставка «Інвестиція»</b><br><small>${p.audit ? 'Недоступна: ти на аудиті.' : p.invest ? `Лишилось ${p.invest} з 3. Знаєш тему – вмикай.` : 'Усі три ставки використано.'}</small></span></label>
        <button class="btn primary" onclick="act('openTask')">Відкрити завдання</button>
        ${st.mode === 'free' && p.cheats > 0 && !st.online ? `<button class="btn cheatbtn" onclick="act('playCheat')">${badge('cheat', 'red')}<span><b>Зіграти чит-карту</b><small>+${USD(REWARD.cheat)} і вулиця без відповіді. Викриють – повернеш ${USD(REWARD.cheat)} і заплатиш ${USD(REWARD.cheatFine)} штрафу.</small></span></button>` : ''}`;
    }
    case 'tax': {
      const n = st.dice[0] + st.dice[1];
      return `<div class="msghead">${badge('tax', 'red', 'big')}<h2>Рахунок за хмару</h2></div><p class="muted">${INFO.tax.s}</p>
        <div class="stakes"><div><small>Навантаження – очки на кубиках</small><b>${st.dice[0]} + ${st.dice[1]} = ${n}</b></div><div><small>До сплати</small><b>${USD(taxBill())}</b></div></div>
        <button class="btn primary" onclick="act('payTax')">Оплатити</button>`;
    }
    case 'cheat': {
      const c = st.cheat, card = CHEATS[c.k];
      return `<div class="msghead">${badge('cheat', 'red', 'big')}<h2>Звіт здано</h2></div>
        <div class="report"><small>Звіт по «${esc(c.topic)}»</small><p>«${esc(card.r)}»</p></div>
        <p>Вулиця твоя, +${USD(REWARD.cheat)}. До наступного кидка інші гравці можуть знайти, що не так у звіті.</p>
        <button class="btn primary" onclick="act('endTurn')">Далі</button>`;
    }
    case 'bounty': return bountyHTML();
    case 'expose': {
      const c = st.cheat, card = CHEATS[c.k], cheater = st.players[c.by];
      const who = st.players.map((q, i) => i === c.by ? '' : `<button class="who${c.accuser === i ? ' on' : ''}" style="--pc:${q.color}" onclick="act('exposeWho',${i})" ${c.done ? 'disabled' : ''}><span class="dot" style="background:${q.color}"></span>${esc(q.name)}</button>`).join('');
      const opts = c.options.map((k, j) => { const cls = c.done ? (k === c.k ? ' right' : k === c.done.pick ? ' wrong' : '') : ''; return `<button class="opt${cls}" onclick="act('exposeAnswer',${k})" ${c.done || c.accuser === null ? 'disabled' : ''}><span>${'ABCD'[j]}</span>${esc(CHEATS[k].n)}</button>`; }).join('');
      return `<div class="chips"><span class="chip" style="--dc:#D62839">Викриття</span></div><h2>Що не так у звіті?</h2>
        <div class="report"><small>${esc(cheater.name)} · «${esc(c.topic)}»</small><p>«${esc(card.r)}»</p></div>
        <p class="muted">Хто викриває? Правильно – ${esc(cheater.name)} повертає ${USD(REWARD.cheat)}, платить ${USD(REWARD.cheatFine)} штрафу й втрачає вулицю, а ти отримуєш +${USD(REWARD.catcher)}. Помилка – ${USD(REWARD.falseAlarm)} тобі.</p>
        <div class="chips who">${who}</div><div class="opts">${opts}</div>
        ${c.done ? `<div class="note"><b>${c.done.ok ? 'Викрито!' : 'Хибне звинувачення.'}</b> ${esc(card.n)}. ${esc(card.why)}</div><button class="btn primary" onclick="act('exposeClose')">Далі</button>` : ''}`;
    }
    case 'own': {
      const s = st.streets[p.pos], lv = s.level || 0, cur = LEVELS[lv], next = LEVELS[lv + 1];
      const canUp = next && p.cash >= next.cost;
      const steps = LEVELS.map((L, i) => `<div class="lv${i <= lv ? ' done' : ''}${i === lv + 1 ? ' next' : ''}"><b>${L.name}</b><small>${i ? `${USD(L.cost)} · ` : ''}роялті ${USD(L.royalty)} · дивіденди ${USD(L.dividend)}</small></div>`).join('');
      return `${noteHTML(st.via)}<div class="chips"><span class="chip" style="--dc:${DOMAIN_COLORS[s.slot]}">${DOMAINS[s.d].name}</span><span class="chip ghost">твоя вулиця</span></div>
        <h2>${esc(s.topic)}</h2>
        <p class="muted">Забери дивіденди або вклади гроші в покращення: тоді кожен, хто помилиться тут, платитиме тобі більше роялті.</p>
        <div class="levels">${steps}</div>
        <button class="btn primary" onclick="act('takeDividend')">Забрати дивіденди +${USD(cur.dividend)}</button>
        ${next ? `<button class="btn" ${canUp ? '' : 'disabled'} onclick="act('upgradeStreet')">Покращити до «${next.name}» за ${USD(next.cost)}</button>${canUp ? '' : `<p class="hint">Потрібно щонайменше ${USD(next.cost)} капіталу.</p>`}` : '<p class="hint">Вулиця на максимальному рівні.</p>'}`;
    }
    case 'task': {
      const t = st.task;
      const input = t.type === 'num'
        ? `<form onsubmit="event.preventDefault();act('sendAnswer',this.a.value)"><label class="fmt">${esc(t.fmt)}</label><input id="answer" name="a" autocomplete="off" inputmode="decimal" placeholder="Відповідь"><button class="btn primary">Відповісти</button></form>`
        : `<div class="opts">${t.options.map((o, i) => `<button class="opt" onclick="act('sendAnswer',${i})"><span>${'ABCD'[i]}</span>${esc(o.text)}</button>`).join('')}</div>`;
      return `<div class="taskhead"><span class="chip" style="--dc:${DOMAIN_COLORS[st.streets[p.pos].slot]}">${DOMAINS[t.d].name} · ${esc(st.streets[p.pos].topic)}</span>${t.deadline ? '<span class="timer" id="timer"></span>' : ''}</div>
        ${t.deadline ? '<div class="tbar"><i id="tbar"></i></div>' : ''}${t.secs && t.secs < st.timer ? '<p class="muted">Яма «Часовий пояс у SQL»: часу вдвічі менше.</p>' : ''}
        <p class="q">${esc(t.q)}</p>${vizHTML(t.viz)}${input}${st.online && st.mode === 'free' && p.cheats > 0 ? `<button class="btn cheatbtn mine" onclick="act('playCheat')">${badge('cheat', 'red')}<span><b>Зіграти чит-карту</b><small>Вулиця твоя, +${USD(st.invest ? REWARD.freeInv : REWARD.free)}${st.invest ? ' (зі ставкою)' : ''}, а іншим покажемо правдоподібну, але неправильну відповідь. Хто помітить і перевірить – ти повернеш гроші, заплатиш ${USD(st.invest ? REWARD.cheatFine * 2 : REWARD.cheatFine)} штрафу${st.invest ? ' (подвійного через ставку)' : ''} й втратиш вулицю.</small></span></button>` : ''}`;
    }
    case 'result': {
      const r = st.result, t = st.task;
      const right = t.type === 'num' ? N(t.ans) : t.options.find((o) => o.ok).text;
      if (r.cheat && netMe() === st.cur) {
        const lc = st.lastClaim;
        return `<div class="msghead">${badge('cheat', 'red', 'big')}<h2>Чит-карту зіграно</h2></div>
        ${r.verdict ? verdictHTML(r.verdict) : `<p>Для інших вулиця твоя, +${USD(r.gain)}. Але їм показано <b>неправильну</b> відповідь – хто помітить, може перевірити протягом 30 секунд.</p>
        <div class="ans wrong"><i>✕</i><div><span>Бачать інші</span><b>${esc(lc ? lc.shown : '')}</b></div></div>
        <div class="ans good"><i>✓</i><div><span>Правильна відповідь</span><b>${esc(right)}</b></div></div>`}
        ${nextBtn()}`;
      }
      if (st.online && r.ok && r.claim != null && netMe() !== st.cur) {
        const who = st.players[st.cur];
        return `<div class="res ok">
          <svg class="drawmark" viewBox="0 0 64 64" aria-hidden="true"><circle class="ring" cx="32" cy="32" r="27"/><path class="tick" d="M20 33.5l8.5 8.5L45 25"/></svg>
          <div class="rt">Відповідь прийнято</div>
          <div class="amt" id="amt">+${USD(r.gain)}</div></div>
          <p>Вулиця «${esc(st.streets[r.claim].topic)}» тепер належить гравцю ${esc(who.name)}. Відповідь і розв'язання бачить лише ${esc(who.name)}.</p>

          ${r.royalty ? `<p class="muted">${esc(r.royalty.name)} отримує роялті +${USD(r.royalty.v)}.</p>` : ''}
          ${r.mono ? `<div class="note"><b>Монополія!</b> Усі вулиці домену – гравця ${esc(who.name)}: +${USD(REWARD.monopoly)}.</div>` : ''}
          <div class="recap"><span>Задача · ${esc(st.streets[r.claim].topic)}</span><p class="q">${esc(t.q)}</p>${vizHTML(t.viz)}</div>
          ${r.verdict ? verdictHTML(r.verdict) : claimOpen() ? `<div class="ans good chk"><i>✓</i><div><span>Відповідь гравця ${esc(who.name)}</span><b>${esc(st.lastClaim.shown)}</b><p class="chkhint">Здається, що неправильно? ${checkBtn()}<small>Якщо відповідь правильна – ти платиш ${USD(-REWARD.falseAlarm)}.</small></p></div></div>` : ''}
          ${nextBtn()}`;
      }
      const recap = `<div class="recap"><span>Задача · ${esc(st.streets[p.pos].topic)}</span><p class="q">${esc(t.q)}</p>${vizHTML(t.viz)}</div>`;
      const sol = t.sol ? `<div class="solviz"><h4>Правильний графік</h4>${vizHTML(t.sol)}</div>` : '';
      const picked = t.type === 'choice' && !r.ok ? t.options.find((o) => o.text === r.shown) : null;
      const whyNot = picked && picked.why ? picked.why : '';
      const steps = Array.isArray(t.how) ? `<ol class="steps">${t.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : `<p>${esc(t.how)}</p>`;
      return `<div class="res ${r.ok ? 'ok' : 'bad'}">
          <svg class="drawmark" viewBox="0 0 64 64" aria-hidden="true"><circle class="ring" cx="32" cy="32" r="27"/>${r.ok ? '<path class="tick" d="M20 33.5l8.5 8.5L45 25"/>' : '<path class="tick" d="M23 23l18 18"/><path class="tick t2" d="M41 23L23 41"/>'}</svg>
          <div class="rt">${r.ok ? 'Правильно' : r.timeout ? 'Час вийшов' : 'Неправильно'}</div>
          <div class="amt" id="amt">${r.gain > 0 ? '+' : ''}${USD(r.gain)}</div></div>
        <div class="ans ${r.ok ? 'good' : 'wrong'}"><i>${r.ok ? '✓' : '✕'}</i><div><span>Твоя відповідь</span><b>${esc(r.shown)}</b>${whyNot ? `<p class="whynot"><em>Чому ні:</em> ${esc(whyNot)}</p>` : ''}</div></div>
        ${r.ok ? '' : `<div class="ans good"><i>✓</i><div><span>Правильна відповідь</span><b>${esc(right)}</b></div></div>`}
        ${r.verdict ? verdictHTML(r.verdict) : ''}
        ${r.royalty ? `<p class="muted">${esc(r.royalty.name)} отримує роялті +${USD(r.royalty.v)}.</p>` : ''}
        ${r.halved ? '<p class="muted">Нагороду зменшено вдвічі через яму «Дублі подій у трекінгу».</p>' : ''}
        ${r.mono ? `<div class="note"><b>Монополія!</b> Усі вулиці домену твої: +${USD(REWARD.monopoly)}.</div>` : ''}
        ${recap}
        <div class="solve"><h4>Розв'язання</h4>${steps}</div>
        ${sol}
        <h4>Що це означає на практиці</h4><p>${esc(t.impact)}</p>
        ${nextBtn()}`;
    }
    case 'trap': {
      const c = st.trap;
      return `<div class="chips"><span class="chip" style="--dc:#0E2233">Яма</span></div>
        <h2>${esc(c.t)}</h2><p>${esc(c.s)}</p>
        <div class="note"><b>${esc(c.fxText)}</b></div>
        <h4>Як не потрапити</h4><p>${esc(c.tip)}</p>
        <button class="btn primary" onclick="act('afterTrap')">Далі</button>`;
    }
    case 'quarter': {
      const q = st.quarter;
      return `<div class="chips"><span class="chip" style="--dc:#0E2233">Квартальний звіт</span></div>
        <h2>Квартал ${q.n} закрито</h2>
        <p class="muted">Податок – $1 000 за кожну вулицю. Найточніший аналітик кварталу отримує +$3 000.</p>
        <table class="final"><tr><th>Гравець</th><th>Вулиць</th><th>Точність</th><th>Разом</th></tr>
        ${q.rows.map((r) => `<tr><td style="white-space: nowrap"><span class="dot" style="background:${r.color}"></span> ${esc(r.name)}</td><td>${r.streets}</td><td>${r.qt ? acc(r.qc, r.qt) : '—'}</td><td><b>${USD(r.tax + r.bonus)}</b>${r.bonus ? ' <em class="tag good">найточніший</em>' : ''}</td></tr>`).join('')}</table>
        <button class="btn primary" onclick="act('nextEvent')">Далі</button>`;
    }
    case 'blitz': {
      const b = st.blitz;
      const right = b.options.find((o) => o.ok).text;
      const who = st.players.map((pl, i) => `<button class="who${b.who === i ? ' on' : ''}" ${b.locked.includes(i) || b.done ? 'disabled' : ''} onclick="act('blitzWho',${i})" style="--pc:${pl.color}"><span class="dot" style="background:${pl.color}"></span>${esc(pl.name)}</button>`).join('');
      const opts = b.options.map((o, k) => `<button class="opt${(b.wrong || []).includes(k) ? ' wrong' : ''}${b.done && o.ok ? ' right' : ''}" ${b.who === null || b.done || (b.wrong || []).includes(k) ? 'disabled' : ''} onclick="act('blitzAnswer',${k})"><span>${'ABCD'[k]}</span>${esc(o.text)}</button>`).join('');
      return `<div class="taskhead"><span class="chip" style="--dc:#D62839">Бліц · ${DOMAINS[b.d].name}</span>${b.deadline && !b.done ? '<span class="timer" id="btimer"></span>' : ''}</div>
        <p class="q">${esc(b.q)}</p>
        ${b.done ? '' : `<p class="fmt">${b.who === null ? 'Хто знає відповідь – називається першим. Оберіть гравця:' : `Відповідає ${esc(st.players[b.who].name)}. Правильно: +$3 000, помилка: –$1 000.`}</p><div class="whos">${who}</div>`}
        <div class="opts">${opts}</div>
        ${b.done ? `<div class="note">${b.winner !== null ? `<b>${esc(st.players[b.winner].name)}</b> +$3 000.` : 'Ніхто не відповів правильно.'} ${esc(b.why)}</div><button class="btn primary" onclick="act('nextEvent')">Далі</button>` : ''}`;
    }
    case 'over': {
      const rank = [...st.players].sort((a, b) => b.cash - a.cash || b.correct - a.correct);
      return `<h2>Гру завершено</h2><p>Переміг <b>${esc(rank[0].name)}</b> з капіталом ${USD(rank[0].cash)}.</p>
        <table class="final"><tr><th>#</th><th>Гравець</th><th>Капітал</th><th>Точність</th></tr>
        ${rank.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td>${USD(p.cash)}</td><td>${acc(p.correct, p.total)}</td></tr>`).join('')}</table>
        <p class="hint">Точність – частка правильних відповідей на вулицях. Питань у гравців різна кількість: на своїх вулицях і спецклітинках питань немає.</p>
        <button class="btn primary" onclick="${st.online ? 'netAgain()' : 'newGame()'}">Зіграти ще раз</button>
        <button class="btn" onclick="${st.online ? 'netEnd()' : "st=null;try{localStorage.removeItem('amono')}catch(e){};render()"}">${st.online ? 'Закрити кімнату' : 'Змінити налаштування'}</button>`;
    }
  }
  return '';
}

let timerId = null;
function startTimer() {
  clearInterval(timerId);
  if (!st.task || !st.task.deadline) return;
  const total = (st.task.secs || st.timer) * 1000;
  const tick = () => {
    if (st.phase !== 'task') return clearInterval(timerId);
    const left = Math.max(0, st.task.deadline - Date.now());
    const s = Math.ceil(left / 1000);
    const el = $('#timer'), bar = $('#tbar');
    if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.classList.toggle('low', s <= 15); }
    if (bar) bar.style.width = (left / total * 100) + '%';
    if (left <= 0) { clearInterval(timerId); if (!isClient()) sendAnswer(null); }
  };
  tick(); timerId = setInterval(tick, 250);
}

let btimer = null;
function startBlitzTimer() {
  clearInterval(btimer);
  const b = st.blitz; if (!b.deadline || b.done) return;
  const tick = () => {
    if (st.phase !== 'blitz' || st.blitz.done) return clearInterval(btimer);
    const left = Math.max(0, b.deadline - Date.now()), s = Math.ceil(left / 1000), el = $('#btimer');
    if (el) { el.textContent = `0:${String(s).padStart(2, '0')}`; el.classList.toggle('low', s <= 10); }
    if (left <= 0) { clearInterval(btimer); blitzTimeout(); }
  };
  tick(); btimer = setInterval(tick, 250);
}

// ───────── Налаштування ─────────
// Значки обраних доменів пливуть навколо назви гри по замкненому контуру:
// однакова швидкість і рівні інтервали – значки не наздоганяють один одного й не заходять на напис.
function orbitSet() {
  const d = setup.preset === 'custom' ? setup.custom : (PRESETS.find((p) => p.id === setup.preset) || PRESETS[0]).domains;
  return d.length ? d : PRESETS[0].domains;
}
// Кожен домен має власний колір і детальний двотонний символ
const ORB = {
  acq:   { c: ['#3A86C4', '#163E66'], a: '#9FD0EE', g: '<path d="M4 13.2v-3.4c0-.8.6-1.4 1.4-1.4H8l6.6-4.2c.6-.4 1.4.1 1.4.8v12c0 .7-.8 1.2-1.4.8L8 13.6H5.4c-.8 0-1.4-.6-1.4-1.4z" fill="#fff"/><path d="M8 8.4v5.2" stroke="var(--oa)" stroke-width="1.6"/><path d="M8.6 14l1.2 4.6c.2.7.8 1.1 1.5 1.1.9 0 1.6-.9 1.3-1.8l-1-3.2" fill="var(--oa)"/><path d="M18.6 9.2a3.4 3.4 0 0 1 0 4.4M20.6 7.2a6.4 6.4 0 0 1 0 8.4" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/>' },
  act:   { c: ['#5FA4D2', '#215F8E'], a: '#FF6B5E', g: '<path d="M12 2.6c3.4 2.2 5 5.8 5 9.6v4.4H7v-4.4c0-3.8 1.6-7.4 5-9.6z" fill="#fff"/><circle cx="12" cy="10" r="2.1" fill="var(--oc)" stroke="var(--oa2)" stroke-width="1"/><path d="M7 13.4l-2.6 2.4v3h2.6zM17 13.4l2.6 2.4v3H17z" fill="var(--oa2)"/><path d="M9.6 17.6h4.8l-.8 2.4c-.4 1.3-1.2 2-1.6 2.4-.4-.4-1.2-1.1-1.6-2.4z" fill="var(--oa)"/>' },
  mon:   { c: ['#2E8FA0', '#0F4C5C'], a: '#FFD27A', g: '<ellipse cx="9.2" cy="16.6" rx="6" ry="2.4" fill="var(--oa2)"/><path d="M3.2 14v2.6c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V14" fill="var(--oa2)"/><ellipse cx="9.2" cy="14" rx="6" ry="2.4" fill="#fff"/><circle cx="15.4" cy="9.4" r="5.6" fill="var(--oa)"/><circle cx="15.4" cy="9.4" r="4.1" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".9"/><path d="M16.9 7.6c-.3-.6-.9-.9-1.5-.9-.8 0-1.5.5-1.5 1.2s.7 1 1.5 1.2 1.5.5 1.5 1.2-.7 1.2-1.5 1.2c-.6 0-1.2-.3-1.5-.9M15.4 5.9v.8M15.4 11.9v.8" stroke="var(--od)" stroke-width="1.15" fill="none" stroke-linecap="round"/>' },
  ret:   { c: ['#6C8FB8', '#2F4E75'], a: '#FF6B5E', g: '<path d="M5 3.5h4.6v8.2a2.4 2.4 0 0 0 4.8 0V3.5H19v8.2a7 7 0 0 1-14 0z" fill="#fff"/><path d="M5 3.5h4.6v3.4H5zM14.4 3.5H19v3.4h-4.6z" fill="var(--oa)"/><path d="M3 15.5l-1.4 1M21 15.5l1.4 1M12 21.4v1.4" stroke="var(--oa2)" stroke-width="1.4" stroke-linecap="round"/>' },
  exp:   { c: ['#7A8C9E', '#3B4957'], a: '#7FE0C0', g: '<path d="M9 2.8h6M10 3v6.2L4.6 18.4c-.8 1.4.2 3.1 1.8 3.1h11.2c1.6 0 2.6-1.7 1.8-3.1L14 9.2V3" fill="#fff"/><path d="M6.4 15.4h11.2l1.2 3c.6 1.1-.2 2.4-1.4 2.4H6.6c-1.2 0-2-1.3-1.4-2.4z" fill="var(--oa)"/><circle cx="10.2" cy="17.6" r=".9" fill="#fff"/><circle cx="13.4" cy="18.6" r=".65" fill="#fff"/><circle cx="12.4" cy="12.2" r=".8" fill="var(--oa)"/><path d="M8.6 2.8h6.8" stroke="var(--oa2)" stroke-width="1.6" stroke-linecap="round"/>' },
  pay:   { c: ['#4B5FB8', '#212E6E'], a: '#FFD27A', g: '<rect x="2.2" y="5" width="19.6" height="14" rx="2.8" fill="#fff"/><path d="M2.2 8.6h19.6v2.6H2.2z" fill="var(--od)"/><rect x="4.6" y="13" width="4.4" height="3.4" rx=".9" fill="var(--oa)"/><path d="M6.8 13v3.4M4.6 14.7H9" stroke="var(--od)" stroke-width=".6" stroke-opacity=".5"/><path d="M12 15.6h3.4" stroke="var(--oa2)" stroke-width="1.4" stroke-linecap="round"/><circle cx="17.2" cy="15" r="1.5" fill="#FF6B5E"/><circle cx="18.8" cy="15" r="1.5" fill="#FFB547" fill-opacity=".9"/>' },
  fraud: { c: ['#E5474F', '#8E1420'], a: '#FFD0CC', g: '<path d="M12 2.6l7.8 3v5.8c0 4.8-3.3 8.7-7.8 10-4.5-1.3-7.8-5.2-7.8-10V5.6z" fill="#fff"/><path d="M12 5.1l5.4 2.1v4.2c0 3.4-2.3 6.2-5.4 7.3z" fill="var(--oa)"/><path d="M8.6 12l2.3 2.3 4.6-4.6" stroke="var(--od)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' },
  perf:  { c: ['#2EA6CC', '#14607F'], a: '#FF6B5E', g: '<circle cx="11" cy="13" r="8.4" fill="#fff"/><circle cx="11" cy="13" r="5.6" fill="var(--oa2)"/><circle cx="11" cy="13" r="3" fill="#fff"/><circle cx="11" cy="13" r="1.3" fill="var(--oa)"/><path d="M11 13l8.4-8.4" stroke="var(--od)" stroke-width="1.6" stroke-linecap="round"/><path d="M17.2 3.4l2.4 1-.4-2.6zM19.6 5.8l1 2.4 1.6-2z" fill="var(--oa)"/>' },
  crm:   { c: ['#33506E', '#0E2236'], a: '#FF6B5E', g: '<rect x="2.6" y="6" width="17" height="12.6" rx="2.4" fill="#fff"/><path d="M3.4 7.4l7.7 5.6c.4.3 1 .3 1.4 0l7.5-5.6" stroke="var(--oa2)" stroke-width="1.5" fill="none" stroke-linejoin="round"/><path d="M3.6 17.6l5.6-4.4M18.6 17.6L13 13.2" stroke="var(--oa2)" stroke-width="1" stroke-opacity=".7"/><circle cx="19.4" cy="6" r="3.4" fill="var(--oa)" stroke="var(--oc)" stroke-width="1.2"/><path d="M19.4 4.6v2.1" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><circle cx="19.4" cy="7.7" r=".55" fill="#fff"/>' },
};
function orbBadge(d) {
  const o = ORB[d] || ORB.acq, id = 'ob-' + d;
  return `<svg class="obadge" viewBox="0 0 64 64" aria-hidden="true" style="--oa:${o.a};--oa2:${shade(o.c[0], 0.55)};--od:${o.c[1]};--oc:${o.c[0]}">
<defs><linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${shade(o.c[0], 0.12)}"/><stop offset="1" stop-color="${o.c[1]}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="${id}g" cx=".3" cy=".18" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect x="4" y="7" width="56" height="54" rx="18" fill="${shade(o.c[1], -0.35)}"/>
<rect x="4" y="3" width="56" height="54" rx="18" fill="url(#${id})"/>
<rect x="4" y="3" width="56" height="54" rx="18" fill="url(#${id}g)"/>
<path d="M22 3.6h20c8 0 15 5 17 12-9-3-22-4.4-37-1.6C11 16 6 18 4.4 19.6 5 10 12.6 3.6 22 3.6z" fill="url(#${id}s)" opacity=".55"/>
<rect x="4.6" y="3.6" width="54.8" height="52.8" rx="17.4" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>
<g transform="translate(14.8 13.2) scale(1.43)"><g transform="translate(.35 .8)" opacity=".3">${o.g.replace(/fill="(?!none)[^"]*"/g, `fill="${shade(o.c[1], -0.5)}"`).replace(/stroke="[^"]*"/g, `stroke="${shade(o.c[1], -0.5)}"`)}</g>${o.g}</g>
</svg>`;
}
const Orbit = (() => {
  let raf = 0, prev = [], last = 0, T = 0;
  const off = {}, born = {};
  const ease = (x) => 1 - Math.pow(1 - x, 3), back = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
  // Контур: прямокутник назви, розширений на свій відступ з кожного боку (t, r, b, l), з еліптичними кутами.
  // at(s) повертає точку, дотичну й половину розміру значка в цій точці (з тіснішого боку значки менші).
  function path(hw, hh, m, h) {
    const arc = (rx, ry) => (Math.PI / 2) * Math.sqrt((rx * rx + ry * ry) / 2);
    const corner = (a, b) => Math.min((h[a] + h[b]) / 2, Math.min(m[a], m[b]) - 4);
    const segs = [2 * hw, arc(m.r, m.t), 2 * hh, arc(m.r, m.b), 2 * hw, arc(m.l, m.b), 2 * hh, arc(m.l, m.t)];
    const P = segs.reduce((x, y) => x + y, 0);
    const lerp = (x, y, u) => x + (y - x) * u;
    function at(s) {
      s = ((s % P) + P) % P;
      let i = 0; while (i < 7 && s > segs[i]) { s -= segs[i]; i++; }
      const u = Math.min(1, s / segs[i]), A = (k) => k * Math.PI / 2 + u * Math.PI / 2;
      const cs = (cx0, cy0, rx, ry, a, h0, h1, hc) => [cx0 + rx * Math.cos(a), cy0 + ry * Math.sin(a), -Math.sin(a), Math.min(lerp(h0, h1, u), hc)];
      switch (i) {
        case 0: return [-hw + 2 * hw * u, -hh - m.t, 1, h.t];
        case 1: return cs(hw, -hh, m.r, m.t, A(-1), h.t, h.r, corner('t', 'r'));
        case 2: return [hw + m.r, -hh + 2 * hh * u, 0, h.r];
        case 3: return cs(hw, hh, m.r, m.b, A(0), h.r, h.b, corner('r', 'b'));
        case 4: return [hw - 2 * hw * u, hh + m.b, -1, h.b];
        case 5: return cs(-hw, hh, m.l, m.b, A(1), h.b, h.l, corner('b', 'l'));
        case 6: return [-hw - m.l, hh - 2 * hh * u, 0, h.l];
        default: return cs(-hw, -hh, m.l, m.t, A(2), h.l, h.t, corner('l', 't'));
      }
    }
    return { P, at };
  }
  function frame(now) {
    const box = document.querySelector('.orbit'), h1 = box && box.parentNode.querySelector('h1');
    if (!box || !h1) { raf = 0; return; }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dt = last ? Math.min(64, now - last) : 16; last = now;
    if (!still) T += dt / 1000;
    const items = [...box.children], ds = items.map((e) => e.dataset.d), n = items.length;
    if (ds.join() !== prev.join()) { ds.forEach((d) => { if (!prev.includes(d)) born[d] = prev.length ? now + 120 * ds.indexOf(d) : now - 1e4; }); prev = ds; }
    const size = items[0] ? items[0].offsetWidth : 72, half = size / 2, gap = Math.max(6, size * 0.11);
    // Межі в координатах блоку: край екрана, панель налаштувань, текст під назвою
    const wr = box.parentNode.getBoundingClientRect(), hr = h1.getBoundingClientRect();
    const set = document.querySelector('.settings'), lead = box.parentNode.parentNode.querySelector('.lead');
    const sr = set && set.getBoundingClientRect(), lr = lead && lead.getBoundingClientRect();
    const side = !!sr && sr.left > hr.right - 1;
    const lim = {
      l: Math.max(0, -wr.left) + 6,
      r: Math.min(box.clientWidth, innerWidth - wr.left, side ? sr.left - wr.left : 1e9) - 10,
      t: Math.max(0, -wr.top) + 4,
      b: Math.min(box.clientHeight, lr ? lr.top - wr.top : 1e9) - 6,
    };
    const hw = h1.offsetWidth / 2 + 6, hh = h1.offsetHeight / 2 + 4;
    const cx = h1.offsetLeft + h1.offsetWidth / 2 + 4, cy = h1.offsetTop + h1.offsetHeight / 2 + 4;
    const room = { l: cx - hw - lim.l, r: lim.r - cx - hw, t: cy - hh - lim.t, b: lim.b - cy - hh - 3 };
    const h = {}, m = {};
    for (const k of ['t', 'r', 'b', 'l']) {
      h[k] = Math.max(12, Math.min(half, (room[k] - gap) / 2.1));
      m[k] = Math.max(h[k] + gap, Math.min(room[k] - h[k] * 1.05, h[k] + gap + (k === 't' || k === 'b' ? 30 : 26)));
    }
    const { P, at } = path(hw, hh, m, h);
    const lap = 80; // секунд на коло
    const k = 1 - Math.exp(-dt / 450);
    items.forEach((el, i) => {
      const d = ds[i], target = i / n;
      if (off[d] == null) off[d] = target;
      let df = target - off[d]; df -= Math.round(df); off[d] += df * k;
      const [x, y, tx, hl] = at((off[d] + T / lap) * P), fit = hl / half;
      const e = Math.max(0, Math.min(1, (now - (born[d] || 0)) / 700));
      const bob = Math.sin(T * 1.05 + i * 1.9) * 2.5 * fit, tilt = Math.sin(T * 0.7 + i * 2.4) * 4 + tx * 3;
      const s = fit * (0.97 + 0.03 * Math.sin(T * 0.9 + i * 1.3)) * (0.35 + 0.65 * back(e));
      el.style.transform = `translate3d(${(cx + x).toFixed(1)}px, ${(cy + y + bob).toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
      el.style.opacity = ease(e).toFixed(3);
      el.style.zIndex = Math.round(cy + y);
    });
    raf = still && T > 0 ? 0 : requestAnimationFrame(frame);
  }
  return { start() { if (!raf) raf = requestAnimationFrame(frame); } };
})();

function renderSetup() {
  const saved = load();
  const groups = ['Продукт', 'Платежі', 'Маркетинг'];
  const custom = setup.preset === 'custom';
  const presetCard = (id, name, domains, sub) => `<label class="preset${setup.preset === id ? ' on' : ''}" title="${esc(sub)}"><input type="radio" name="pr" ${setup.preset === id ? 'checked' : ''} onchange="setup.preset='${id}';saveSetup();render()">
      <b>${name}</b></label>`;
  const optsHTML = `
    <h3>Домени</h3>
    <div class="presets">
      ${PRESETS.map((p) => presetCard(p.id, p.name, p.domains, p.domains.map((d) => DOMAINS[d].name).join(', '))).join('')}
      ${presetCard('custom', 'Свій набір', custom ? setup.custom : [], 'Будь-які 5 із 9 доменів')}
    </div>
    ${custom ? `<div class="custom">${groups.map((g) => `<div class="cgroup"><small>${g}</small><div class="cchips">${Object.keys(DOMAINS).filter((d) => DOMAINS[d].group === g).map((d) => { const k = setup.custom.indexOf(d); return `<button class="cchip${k >= 0 ? ' on' : ''}" onclick="toggleDomain('${d}',${k < 0})"><i>${k >= 0 ? k + 1 : ''}</i>${DOMAINS[d].name}</button>`; }).join('')}</div></div>`).join('')}<small class="muted">Обрано ${setup.custom.length} з 5</small></div>` : ''}
    <div class="two">
      <label><h3>Тривалість</h3><select onchange="setup.rounds=+this.value;saveSetup();render()">${[[6, 'Коротка – 6 раундів'], [10, 'Стандартна – 10 раундів'], [0, 'До останньої вулиці']].map(([v, l]) => `<option value="${v}" ${setup.rounds === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label><h3>Час на завдання</h3><select onchange="setup.timer=+this.value;saveSetup();render()">${[[60, '1 хвилина'], [120, '2 хвилини'], [180, '3 хвилини'], [0, 'Без таймера']].map(([v, l]) => `<option value="${v}" ${setup.timer === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    </div>
`;
  return `<div class="setup-wrap">${boardDefs()}
  <section class="hero">
    <div class="orbit-wrap">
    <h1>Аналітична<br>монополія</h1></div>
    <p class="lead">Кидай кубики, розв'язуй кейси з продукту, платежів і маркетингу та збирай капітал.</p>
    <button class="link rules-link" onclick="openRules()">Як грати</button>
  </section>
  <section class="settings">
    <div class="modes" role="tablist" aria-label="Режим гри"><button role="tab" aria-selected="${!setup.online}" class="${!setup.online ? 'on' : ''}" onclick="setup.online=false;saveSetup();render()">На одному пристрої<small>Сам або з друзями за одним екраном</small></button><button role="tab" aria-selected="${!!setup.online}" class="${setup.online ? 'on' : ''}" onclick="setup.online=true;saveSetup();render()">Онлайн<small>Кожен на своєму пристрої</small></button></div>
    ${setup.online ? netSetupHTML() + (Net.status === 'lobby' ? (Net.role === 'host' ? optsHTML : '') + netFootHTML(custom) : '') : `
    ${saved && saved.phase && saved.phase !== 'over' ? `<div class="note resume"><span>Є незавершена гра.</span><button class="btn small" onclick="st=load();if(['rolling','moving'].includes(st.phase))st.phase='roll';st.moving=false;render()">Продовжити</button></div>` : ''}
    <h3>Гравці</h3>
    <div class="pgrid">
      ${setup.players.map((n, i) => `<div class="prow${setup.picker === i ? ' picking' : ''}"><button class="pawnpick" aria-label="Колір фішки: ${PALETTE[setup.colors[i]].n}. Змінити" title="Змінити колір фішки" onclick="setup.picker=${setup.picker === i ? 'null' : i};render()">${pawnSVG(PALETTE[setup.colors[i]].c, 'pv' + i)}</button><input value="${esc(n)}" placeholder="Ім'я гравця ${i + 1}" maxlength="18" aria-label="Ім'я гравця ${i + 1}" oninput="setup.players[${i}]=this.value;saveSetup()">${setup.players.length > 1 ? `<button class="x" aria-label="Прибрати гравця" onclick="removePlayer(${i})">×</button>` : ''}</div>
        ${setup.picker === i ? `<div class="palette" role="group" aria-label="Колір фішки">${PALETTE.map((p, ci) => { const who = setup.colors.indexOf(ci); return `<button class="sw${ci === setup.colors[i] ? ' on' : ''}" style="--sc:${p.c}" title="${p.n}${who >= 0 && who !== i ? ` – зараз у ${esc(setup.players[who] || 'гравця ' + (who + 1))}` : ''}" aria-label="${p.n}" onclick="pickColor(${i},${ci})">${who >= 0 && who !== i ? `<span>${esc((setup.players[who] || String(who + 1))[0])}</span>` : ''}</button>`; }).join('')}</div>` : ''}`).join('')}
      ${setup.players.length < 6 ? `<button class="addp" onclick="addPlayer()">+ Гравець</button>` : ''}
    </div>
    ${optsHTML}
    <div class="foot"><span class="muted">${estimate()}</span><button class="btn primary accent big" ${custom && setup.custom.length !== 5 ? 'disabled' : ''} onclick="newGame()">Почати гру</button></div>`}
  </section>
</div>`;
}
function toggleDomain(d, on) {
  if (on && setup.custom.length < 5) setup.custom.push(d);
  if (!on) setup.custom = setup.custom.filter((x) => x !== d);
  saveSetup(); render();
}
function estimate() {
  // ~1,45 хв на хід (третина ходів без завдання, дублі дають додаткові), плюс квартальні звіти
  const n = setup.players.length, rounds = setup.rounds || 12;
  const per = setup.timer === 0 ? 1.8 : setup.timer === 180 ? 1.7 : setup.timer === 60 ? 1.1 : 1.45;
  const min = n * rounds * per + Math.floor((rounds - 1) / 5);
  const lo = Math.round(min / 5) * 5;
  return `${setup.rounds ? '' : 'до '}${lo}–${lo + 10} хв для ${n} гравців`;
}
function soundOn() { return !(window.D3 && D3.Dice3D.muted); }
function toggleSound() { if (!window.D3) return; D3.Dice3D.setMuted(!D3.Dice3D.muted); try { localStorage.setItem('amono-mute', D3.Dice3D.muted ? '1' : ''); } catch (e) {} render(); }
try { if (window.D3 && localStorage.getItem('amono-mute')) D3.Dice3D.setMuted(true); } catch (e) {}
function quit() {
  if (st && st.online) return netQuit();
  const d = document.createElement('div');
  d.className = 'overlay';
  d.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="qt"><h2 id="qt">Вийти в меню?</h2><p class="muted">Партія збережеться – її можна буде продовжити зі стартового екрана.</p><div class="dbtns"><button class="btn" id="qno">Лишитися</button><button class="btn primary" id="qyes">Вийти в меню</button></div></div>`;
  const close = () => d.remove();
  d.onclick = (e) => { if (e.target === d) close(); };
  document.body.appendChild(d);
  d.querySelector('#qno').onclick = close;
  d.querySelector('#qyes').onclick = () => { close(); save(); st = null; render(); };
  d.querySelector('#qyes').focus();
}

// ───────── Правила: вікно з вкладками ─────────
let rulesTab = 'basics';
const RT = [['basics', 'Як грати'], ['cells', 'Клітинки'], ['money', 'Гроші'], ['events', 'Події']];
const amt = (v, cls = '') => `<span class="amt-pill ${cls}">${v}</span>`;
function rulesBody() {
  const item = (icon, tone, title, text, pill = '') => `<div class="ritem">${badge(icon, tone)}<div class="rtext"><b>${title}</b><span>${text}</span></div>${pill ? `<div class="rside">${pill}</div>` : ''}</div>`;
  const tile = (icon, tone, title, text) => `<div class="rtile">${badge(icon, tone)}<b>${title}</b><span>${text}</span></div>`;
  switch (rulesTab) {
    case 'basics': return `
      <div class="rsteps">
        <div class="rstep"><i>1</i>${badge('dice', 'red')}<b>Кидай кубики</b><span>Фішка проходить стільки клітинок, скільки випало.</span></div>
        <div class="rstep"><i>2</i>${badge('exp', 's1')}<b>Розв'язуй кейс</b><span>На вулиці – завдання: одна спроба й таймер.</span></div>
        <div class="rstep"><i>3</i>${badge('mon', 's0')}<b>Збирай капітал</b><span>Наприкінці виграє той, у кого найбільше грошей.</span></div>
      </div>
      <h4 class="rh">Коли стаєш на вулицю</h4>
      <div class="rcards">
        <div class="rcard"><b>Вільна</b><span>Правильно – вулиця стає твоєю.</span>${amt('+$10 000', 'good')}</div>
        <div class="rcard"><b>Чужа</b><span>Правильно – бонус тобі. Помилка – роялті власнику.</span>${amt('+$5 000', 'good')}</div>
        <div class="rcard"><b>Своя</b><span>Забираєш дивіденди або покращуєш вулицю.</span>${amt('від +$1 000', 'good')}</div>
      </div>
      <p class="rnote">Поле – 36 клітинок: 25 вулиць (по 5 на кожен із 5 доменів) і 11 спецклітинок. Грати можна самому, до 6 гравців за одним екраном або онлайн – кожен на своєму пристрої. Гра закінчується після останнього раунду або коли всі вулиці мають власників.</p>`;
    case 'cells': return `
      <h4 class="rh first">Кути поля</h4>
      <div class="rgrid">
        ${item('start', 'red', 'Старт', 'Щоразу, коли проходиш, – зарплата.', amt('+$2 000', 'good'))}
        ${item('audit', 'red', 'На аудит!', 'Хід завершено, ставка заблокована до правильної відповіді.')}
        ${item('fork', 's1', 'Розвилка', 'Сам обираєш будь-яку вільну вулицю.')}
        ${item('hotfix', 's1', 'Хотфікс', 'Переносить на найближчу вільну вулицю.')}
      </div>
      <h4 class="rh">Між вулицями</h4>
      <div class="rtiles">
        ${tile('insight', 'ice', 'Інсайт', 'Бонусний кидок – кидаєш ще раз.')}
        ${tile('treasury', 'ice', 'Скарбниця', 'Подія в компанії: гроші, пропуск ходу чи аудит.')}
        ${tile('pit', 'ice', 'Яма ×2', 'Типова помилка аналітика: штраф і порада.')}
        ${tile('tax', 'red', 'Рахунок за хмару', 'Очки на кубиках × $500: чим більше навантаження, тим дорожче.')}
      </div>`;
    case 'money': return `
      <div class="ritem big">${badge('mon', 's0')}<div class="rtext"><b>Ставка «Інвестиція»</b><span>Три на гру. Вмикаєш, коли бачиш тему вулиці, але ще не завдання.</span></div><div class="rside col">${amt('+$15 000', 'good')}${amt('–$5 000', 'bad')}</div></div>
      <h4 class="rh">Покращення своєї вулиці</h4>
      <div class="rlevels">${LEVELS.map((L, i) => `<div class="rlv${i ? '' : ' base'}"><div class="rlvh"><b>${L.name}</b><small>${i ? USD(L.cost) : 'базовий рівень'}</small></div><div class="rlvr"><span>Роялті</span><b>${USD(L.royalty)}</b></div><div class="rlvr"><span>Дивіденди</span><b>${USD(L.dividend)}</b></div></div>`).join('<div class="rarrow" aria-hidden="true">›</div>')}</div>
      <h4 class="rh">Бонуси</h4>
      <div class="rrows">
        <div class="rrow"><span>Три правильні відповіді поспіль</span>${amt('+$2 500', 'good')}</div>
        <div class="rrow"><span>Монополія – усі п'ять вулиць домену твої</span>${amt('+$5 000, роялті ×2', 'good')}</div>
      </div>
      <p class="rnote">Капітал може піти в мінус.</p>`;
    case 'events': return `<div class="rlist">
      ${item('cheat', 'red', 'Чит-карта', 'Одна на старті, ще одну можна отримати в «Скарбниці». На вільній вулиці замість відповіді: вулиця твоя і +$5 000. До наступного кидка інший гравець може назвати, що не так у звіті: тоді шахрай повертає $5 000, платить $5 000 штрафу й втрачає вулицю, а викривач отримує +$3 000. Хибне звинувачення – –$2 000. Онлайн чит прихований: після кожної зайнятої вулиці всі бачать відповідь гравця. З чит-картою вона правдоподібна, але неправильна. Помітив помилку – тисни «Перевірити» (протягом 30 с): якщо там чит, шахрай повертає гроші, платить штраф і втрачає вулицю, а ти розв\'язуєш ту саму задачу – правильно: вулиця твоя і +$3 000. Якщо відповідь була правильна – –$2 000.', amt('+$5 000', 'good') + amt('–$10 000', 'bad'))}
      ${item('chart', 's0', 'Квартальний звіт', 'Кожні 5 раундів (приблизно раз на коло): податок $1 000 за кожну вулицю, а найточніший аналітик кварталу отримує бонус.', amt('+$3 000', 'good'))}
      ${item('dice', 'red', 'Дублі', 'Дубль – ще один хід. Третій дубль поспіль – на аудит.')}
      ${item('pen', 's2', 'Як вводити відповідь', 'Число – так, як просить умова. Пробіли, $ і % не важать, кома й крапка однакові.')}
    </div>`;
  }
  return '';
}
function renderRulesInner() {
  return `<div class="rules" role="dialog" aria-modal="true" aria-labelledby="rt">
    <div class="rtop"><h2 id="rt">Правила</h2><button class="x close" aria-label="Закрити" onclick="this.closest('.overlay').remove()">×</button></div>
    <div class="rtabs" role="tablist">${RT.map(([id, n]) => `<button role="tab" aria-selected="${rulesTab === id}" class="${rulesTab === id ? 'on' : ''}" onclick="rulesTab='${id}';this.closest('.overlay').innerHTML=renderRulesInner()">${n}</button>`).join('')}</div>
    <div class="rbody">${rulesBody()}</div>
  </div>`;
}
function openRules() {
  const d = document.createElement('div');
  d.className = 'overlay';
  d.innerHTML = renderRulesInner();
  d.onclick = (e) => { if (e.target === d) d.remove(); };
  document.body.appendChild(d);
}

document.addEventListener('keydown', (e) => {
  // Затиснута клавіша чи Enter/пробіл на кнопці не мають запускати дію вдруге: кнопку натискає сам браузер
  if (e.repeat) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if ((e.code === 'Enter' || e.code === 'Space') && (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || tag === 'SELECT')) return;
  if (e.code === 'Escape') { const o = document.querySelector('.overlay'); if (o) { o.remove(); return; } if (st && st.phase !== 'over') return quit(); }
  if (!st || $('.overlay')) return;
  if (st.phase === 'roll' && (e.code === 'Space' || e.code === 'Enter') && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); act('roll'); }
  else if (st.phase === 'task' && st.task.type === 'choice' && /^Digit[1-4]$/.test(e.code)) act('sendAnswer', +e.code.slice(5) - 1);
  else if (st.phase === 'msg' && e.code === 'Enter') { e.preventDefault(); act('next'); }
  else if (st.phase === 'trap' && e.code === 'Enter') { e.preventDefault(); act('afterTrap'); }
  else if (st.phase === 'quarter' && e.code === 'Enter') { e.preventDefault(); act('nextEvent'); }
  else if ((st.phase === 'result') && e.code === 'Enter' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); act('endTurn'); }
});

render();
netInit();
