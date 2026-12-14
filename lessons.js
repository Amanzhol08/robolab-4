// RoboLab 4 — сабақтар мен робот қозғалтқышы (engine).
// Бұл файлда браузерге тәуелді код жоқ, сондықтан оны Node.js-те тексеруге болады.

const SECTION = "2-бөлім. Робототехника. Лабиринт және кегль-ринг";
const THEMES = "Ортақ тақырыптар: «Мәдени мұра», «Мамандықтар әлемі»";

const OBJECTIVES = {
  color: { code: "4.5.3.1", text: "түс датчигін қолдану" },
  sonar: { code: "4.5.3.2", text: "ультрадыбыс датчигін қолдану" },
};

// Карта белгілері:
// #  қабырға          O  кедергі (қорап)     S  бастау
// .  ақ еден          G  мәре ★              R  қызыл тор
// N  жасыл тор        K  қара сызық          T  бағдаршам торы
// _  ринг сыртындағы аймақ                   P  кегль
const lessons = [
  {
    id: "color-03", theme: { kind: "Мамандықтар әлемі", title: "Такси жүргізушісі", story: "Робот-такси жолаушыны қызыл аялдамада түсіреді. Жүргізуші аялдаманы дәл тауып, сонда тоқтауы керек." },
    title: "Түс датчигі: қызыл аялдама", topic: "Түс датчигі", icon: "◉",
    objectives: ["color"], goal: "red",
    caption: "Қызыл торды тауып, сонда тоқта.",
    intro: "Робот түзу жолмен жүреді. Қызыл тор қай жерде екені белгісіз — оны түс датчигі табуы керек. Қызыл торға жеткенде тоқта.",
    hint: "«түс = қызыл болғанша қайтала» блогының ішіне «Алға» қой. Циклдан кейін «Тоқта» қос. Алгоритм екі түрлі картада тексеріледі.",
    blocks: ["forward", "stop", "repeat_until", "color_is"],
    legend: ["Қ — қызыл тор"],
    variants: [
      { map: ["########", "S....R..", "########"] },
      { map: ["########", "S.R.....", "########"] },
    ],
  },
  {
    id: "color-10", theme: { kind: "Мәдени мұра", title: "Ұлы Жібек жолы", story: "Ертеде керуендер жол белгілері бойынша бағыт тапқан. Робот-керуен де түсті белгілерге қарап бұрылады." },
    title: "Түс датчигі: түсті белгілер", topic: "Түс датчигі", icon: "◑",
    objectives: ["color"], goal: "reach",
    caption: "Түсті белгілер бойынша бұрыл.",
    intro: "Жолда түсті белгілер бар: жасыл — солға бұрыл, қызыл — оңға бұрыл. Роботты ★ мәресіне жеткіз.",
    hint: "«Үнемі қайтала» ішіне: «Алға», содан кейін «Егер түс = жасыл болса → Солға бұрыл» және «Егер түс = қызыл болса → Оңға бұрыл».",
    blocks: ["forward", "left", "right", "forever", "if", "color_is"],
    legend: ["Ж — солға", "Қ — оңға", "★ Мәре"],
    variants: [
      { map: ["#######", "S..R###", "###.###", "###N.G#", "#######"] },
      { map: ["#######", "###R.G#", "###.###", "S..N###", "#######"] },
    ],
  },
  {
    id: "traffic-17", theme: { kind: "Мамандықтар әлемі", title: "Жол инспекторы", story: "Жол инспекторы жол ережесін сақтауды қадағалайды. Робот та қызылда тоқтап, жасылда ғана өтеді." },
    title: "Бағдаршам-робот", topic: "Түс датчигі", icon: "◍",
    objectives: ["color"], goal: "reach",
    caption: "Жасыл сигналды күтіп, жолдан өт.",
    intro: "Робот бағдаршамның алдына дейін барып, жасыл сигнал жанғанша күтуі керек. Қызылда өтуге болмайды! Қызыл сигнал әр картада әр түрлі уақыт жанады.",
    hint: "«2 рет қайтала → Алға». Содан кейін «бағдаршам жасыл болғанша қайтала → Күт». Соңында «4 рет қайтала → Алға».",
    blocks: ["forward", "wait", "repeat_n", "repeat_until", "light_green"],
    legend: ["Бағдаршам: Қ / Ж", "★ Мәре"],
    variants: [
      { map: ["#######", "S..T..G", "#######"], light: 0 },
      { map: ["#######", "S..T..G", "#######"], light: 3 },
    ],
  },
  {
    id: "sonar-24", theme: { kind: "Мамандықтар әлемі", title: "Қойма қызметкері", story: "Қоймадағы робот-тиегіш тауарды сөреге дейін апарып, оған соғылмай тоқтауы керек." },
    title: "Ультрадыбыс датчигі: дәл тоқта", topic: "Ультрадыбыс датчигі", icon: "◔",
    objectives: ["sonar"], goal: "wall",
    caption: "Кедергіге жақындап, соғылмай тоқта.",
    intro: "Робот қабырғаға дейін жүріп, оған соғылмай, дәл алдында тоқтауы керек. Қабырғаға дейінгі қашықтықты ультрадыбыс датчигі өлшейді.",
    hint: "«қашықтық < 1 тор болғанша қайтала → Алға», содан кейін «Тоқта».",
    blocks: ["forward", "stop", "repeat_until", "distance_lt"],
    legend: ["▦ Қабырға"],
    variants: [
      { map: ["########", "S.....##", "########"] },
      { map: ["########", "S...####", "########"] },
    ],
  },
  {
    id: "sonar-01", theme: { kind: "Мамандықтар әлемі", title: "Құтқарушы", story: "Құтқарушы робот жолдағы кедергіні айналып өтіп, көмек күтіп тұрған жерге жетеді." },
    title: "Ультрадыбыс датчигі: айналып өт", topic: "Ультрадыбыс датчигі", icon: "◒",
    objectives: ["sonar"], goal: "reach",
    caption: "Кедергіні айналып өт.",
    intro: "Жолда қорап тұр. Ультрадыбыс датчигі кедергіні көрсе, робот оны жоғарғы жолмен айналып өтуі керек. Қораптың орны әр картада әр түрлі.",
    hint: "«Үнемі қайтала» ішіне «Егер алда кедергі бар болса»: Солға, Алға, Оңға, Алға, Алға, Оңға, Алға, Солға. «Әйтпесе»: Алға.",
    blocks: ["forward", "left", "right", "forever", "if_else", "obstacle"],
    legend: ["▣ Кедергі", "★ Мәре"],
    variants: [
      { map: ["##########", "..........", "S..O.....G", "##########"] },
      { map: ["##########", "..........", "S.....O..G", "##########"] },
    ],
  },
  {
    id: "maze", theme: { kind: "Мәдени мұра", title: "Ою-өрнек лабиринті", story: "Шебер кілемге күрделі ою-өрнек салыпты. Робот оюдың арасындағы жолмен шығуды табуы керек." },
    title: "Лабиринттен шығу", topic: "Ультрадыбыс датчигі", icon: "⌗",
    objectives: ["sonar"], goal: "reach",
    caption: "Датчикпен лабиринттен жол тап.",
    intro: "Робот лабиринттің картасын білмейді. Ультрадыбыс датчигімен алдын, сол жағын және оң жағын тексеріп, ★ мәресіне жол тапсын. Алгоритм екі түрлі лабиринтте тексеріледі.",
    hint: "«Үнемі қайтала» ішіне: «Егер алда кедергі бар емес болса → Алға». «Әйтпесе»: «Егер солда кедергі бар емес болса → Солға бұрыл», «әйтпесе → Оңға бұрыл».",
    blocks: ["forward", "left", "right", "forever", "if", "if_else", "obstacle", "not"],
    legend: ["▦ Қабырға", "★ Мәре"],
    variants: [
      { map: ["#######", "S..#.G#", "##.#.##", "##...##", "#######"] },
      { map: ["########", "S...#..#", "###.#.##", "#...#.##", "#.###.##", "#.....G#", "########"] },
    ],
  },
  {
    id: "ring-test", theme: { kind: "Мәдени мұра", title: "Асық ату", story: "Қазақтың ұлттық ойыны асық атуда асықтарды шеңберден шығарады. Робот та кегльдерді рингтен шығарады." },
    title: "Кегль-ринг. Аралық бақылау №2", topic: "Бақылау жұмысы", icon: "✎",
    objectives: ["color", "sonar"], goal: "pins", assessment: true, par: 9,
    caption: "2 кегльді рингтен шығар. Бағаланады.",
    intro: "Аралық бақылау. Робот кегльді ультрадыбыс датчигімен тауып, рингтен итеріп шығаруы керек. Қара сызықты түс датчигі көреді — робот рингтен шықпауы тиіс. Неғұрлым аз блок қолдансаң, соғұрлым жоғары баға аласың.",
    hint: "«Үнемі қайтала» ішіне «Егер кегль көрінеді болса»: «түс = қара болғанша қайтала → Алға», содан кейін «Артқа». «Әйтпесе»: «Оңға бұрыл».",
    blocks: ["forward", "back", "left", "right", "forever", "repeat_until", "if_else", "pin_seen", "color_is"],
    legend: ["♦ Кегль", "Қара сызық — ринг шекарасы"],
    variants: [
      { map: ["_________", "_KKKKKKK_", "_K.....K_", "_K.....K_", "_K.PS..K_", "_K.....K_", "_KP....K_", "_KKKKKKK_", "_________"], dir: 3 },
    ],
  },
  {
    id: "ring", theme: { kind: "Мәдени мұра", title: "Асық ату", story: "Ұлттық ойын асық атудағыдай, барлық «асықты» (кегльді) шеңберден шығар." },
    title: "Кегль-ринг", topic: "Робот жарысы", icon: "◎",
    objectives: ["color", "sonar"], goal: "pins",
    caption: "Барлық кегльді рингтен шығар.",
    intro: "Ринг ішінде 3 кегль тұр. Робот оларды ультрадыбыс датчигімен іздеп тауып, рингтен итеріп шығаруы керек. Түс датчигі қара шекараны көрсе, робот кері шегінеді.",
    hint: "Аралық бақылаудағы алгоритм осында да жұмыс істейді. Кегльдер саны көп, сондықтан алгоритм әмбебап болуы керек.",
    blocks: ["forward", "back", "left", "right", "forever", "repeat_n", "repeat_until", "if", "if_else", "pin_seen", "color_is", "distance_lt", "not"],
    legend: ["♦ Кегль", "Қара сызық — ринг шекарасы"],
    variants: [
      { map: ["_________", "_KKKKKKK_", "_KP....K_", "_K..P..K_", "_KP.S..K_", "_K.....K_", "_K.....K_", "_KKKKKKK_", "_________"], dir: 3 },
      { map: ["_________", "_KKKKKKK_", "_K..P.PK_", "_K.....K_", "_K..S..K_", "_K....PK_", "_K.....K_", "_KKKKKKK_", "_________"], dir: 0 },
    ],
  },
];

// Блоктар: түрі, мәтіні, түсі.
const ACTIONS = {
  forward: { label: "Алға", hue: 142 },
  back: { label: "Артқа", hue: 142 },
  left: { label: "Солға бұрыл", hue: 211 },
  right: { label: "Оңға бұрыл", hue: 211 },
  wait: { label: "Күт", hue: 42 },
  stop: { label: "Тоқта", hue: 0 },
};

const COLOR_NAMES = { red: "қызыл", green: "жасыл", black: "қара", white: "ақ" };
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const STEP_LIMIT = 200;
const OPS_LIMIT = 5000;
const LIGHT_CYCLE = 9;
const LIGHT_RED = 6;

const tileAt = (map, x, y) => map[y]?.[x];
const isBlocked = (tile) => tile === undefined || tile === "#" || tile === "O";
const findAll = (map, marker) => {
  const found = [];
  map.forEach((row, y) => [...row].forEach((tile, x) => { if (tile === marker) found.push({ x, y }); }));
  return found;
};

function initialState(lesson, variantIndex = 0) {
  const variant = lesson.variants[variantIndex];
  const [start] = findAll(variant.map, "S");
  return {
    variant: variantIndex, map: variant.map, x: start.x, y: start.y, direction: variant.dir ?? 0,
    pins: findAll(variant.map, "P"), pinsTotal: findAll(variant.map, "P").length,
    lightOffset: variant.light ?? 0, tick: 0, steps: 0, stopped: false, leftRed: false,
    visited: new Set(), outcome: "", message: "Блоктардан алгоритм құрастырып, роботты іске қос.",
  };
}

const lightGreen = (state) => (state.tick + state.lightOffset) % LIGHT_CYCLE >= LIGHT_RED;
const pinAt = (state, x, y) => state.pins.some((pin) => pin.x === x && pin.y === y);

function colorUnder(state) {
  const tile = tileAt(state.map, state.x, state.y);
  return { R: "red", N: "green", K: "black" }[tile] ?? "white";
}

// Алдыңғы бағытта қанша бос тор бар (ультрадыбыс датчигі).
function freeAhead(state) {
  const [dx, dy] = DIRS[state.direction];
  let count = 0;
  for (let x = state.x + dx, y = state.y + dy; ; x += dx, y += dy) {
    if (isBlocked(tileAt(state.map, x, y)) || pinAt(state, x, y)) return count;
    count += 1;
  }
}

function obstacleAt(state, side) {
  const turn = { ahead: 0, right: 1, left: 3 }[side];
  const [dx, dy] = DIRS[(state.direction + turn) % 4];
  const x = state.x + dx;
  const y = state.y + dy;
  return isBlocked(tileAt(state.map, x, y)) || pinAt(state, x, y);
}

// Ультрадыбыс сәулесі ринг ішіндегі кегльді көре ме.
function pinSeen(state) {
  const [dx, dy] = DIRS[state.direction];
  for (let x = state.x + dx, y = state.y + dy; ; x += dx, y += dy) {
    const tile = tileAt(state.map, x, y);
    if (tile === undefined || tile === "_" || isBlocked(tile)) return false;
    if (pinAt(state, x, y)) return true;
  }
}

function sensors(state) {
  return {
    color: colorUnder(state), distance: freeAhead(state), light: lightGreen(state),
    pin: pinSeen(state), ahead: obstacleAt(state, "ahead"),
  };
}

const fail = (state, message) => ({ ...state, outcome: "error", message });
const win = (state, message) => ({ ...state, outcome: "success", message });

function act(lesson, state, command) {
  let next = { ...state, steps: state.steps + 1, tick: state.tick + 1, message: `${ACTIONS[command].label}.` };
  if (next.steps > STEP_LIMIT) return fail(next, "Робот тым көп қадам жасады. Циклдан шығу шартын тексер.");

  if (command === "left" || command === "right") {
    next.direction = (state.direction + (command === "left" ? 3 : 1)) % 4;
    return next;
  }
  if (command === "wait") {
    next.message = lightGreen(next) ? "Күттім. Бағдаршам — жасыл." : "Күттім. Бағдаршам — әлі қызыл.";
    return next;
  }
  if (command === "stop") {
    next.stopped = true;
    next.message = "Робот тоқтады.";
    return next;
  }

  // forward / back
  const sign = command === "forward" ? 1 : -1;
  const [dx, dy] = DIRS[state.direction].map((value) => value * sign);
  const nx = state.x + dx;
  const ny = state.y + dy;
  const target = tileAt(state.map, nx, ny);
  const here = tileAt(state.map, state.x, state.y);

  if (isBlocked(target)) return fail(next, "Робот кедергіге соғылды! Ультрадыбыс датчигін қолданып көр.");
  if (target === "_") return fail(next, "Робот рингтен шығып кетті! Қара сызықты түс датчигімен бақыла.");
  if (target === "T" && !lightGreen(state)) return fail(next, "Қызыл сигналда өтуге болмайды! Жасыл жанғанша күт.");
  if (lesson.goal === "red" && here === "R") return fail(next, "Қызыл тордан өтіп кеттің. Робот қызылда тоқтауы керек.");

  if (pinAt(state, nx, ny)) {
    const px = nx + dx;
    const py = ny + dy;
    const pinTile = tileAt(state.map, px, py);
    if (isBlocked(pinTile) || pinAt(state, px, py)) return fail(next, "Кегльді бұл бағытта итеру мүмкін емес.");
    const others = state.pins.filter((pin) => !(pin.x === nx && pin.y === ny));
    next.pins = pinTile === "_" ? others : [...others, { x: px, y: py }];
  }

  next.x = nx;
  next.y = ny;
  next.visited = new Set([...state.visited, `${state.x},${state.y}`]);

  if (lesson.goal === "pins") {
    const out = next.pinsTotal - next.pins.length;
    if (out > state.pinsTotal - state.pins.length) next.message = `Кегль рингтен шықты! (${out} / ${next.pinsTotal})`;
    if (!next.pins.length) return win(next, "Барлық кегль рингтен шығарылды!");
  }
  if (target === "G") return win(next, "Робот мәреге жетті!");
  return next;
}

// Бағдарлама аяқталғанда нәтижені тексеру.
function finish(lesson, state) {
  if (state.outcome) return state;
  if (lesson.goal === "red") {
    return colorUnder(state) === "red"
      ? win(state, "Робот қызыл түсті тауып, дәл сонда тоқтады!")
      : fail(state, "Робот қызыл торда тоқтаған жоқ. Түс датчигін циклдың шарты ретінде қолдан.");
  }
  if (lesson.goal === "wall") {
    const free = freeAhead(state);
    return free === 0
      ? win(state, "Робот кедергінің дәл алдында, соғылмай тоқтады!")
      : fail(state, `Робот ерте тоқтады: кедергіге дейін әлі ${free} бос тор бар.`);
  }
  if (lesson.goal === "pins") return fail(state, `Бағдарлама аяқталды, бірақ рингте әлі ${state.pins.length} кегль қалды.`);
  return fail(state, "Бағдарлама аяқталды, бірақ робот мәреге жетпеді.");
}

class RunError extends Error {}

function test(ctx, cond) {
  if (!cond) throw new RunError("Шарт ұясы бос тұр. Оған датчик блогын сал.");
  const s = ctx.state;
  switch (cond.type) {
    case "color_is": return colorUnder(s) === cond.value;
    case "light_green": return lightGreen(s);
    case "distance_lt": return freeAhead(s) < Number(cond.value);
    case "obstacle": return obstacleAt(s, cond.value);
    case "pin_seen": return pinSeen(s);
    case "not": return !test(ctx, cond.arg);
    default: throw new RunError("Белгісіз шарт блогы.");
  }
}

function guard(ctx) {
  ctx.ops += 1;
  if (ctx.ops > OPS_LIMIT) throw new RunError("Цикл тым ұзақ қайталанды. Циклдың ішінде робот қозғала ма, тексер.");
}

// Бағдарламаны (AST) қадам-қадаммен орындайтын генератор.
function* interpret(ctx, nodes) {
  for (const node of nodes) {
    if (ctx.state.outcome || ctx.state.stopped) return;
    guard(ctx);
    switch (node.type) {
      case "repeat_n":
        for (let i = 0; i < node.n; i += 1) {
          yield* interpret(ctx, node.body);
          if (ctx.state.outcome || ctx.state.stopped) return;
          guard(ctx);
        }
        break;
      case "repeat_until":
        while (!test(ctx, node.cond)) {
          yield* interpret(ctx, node.body);
          if (ctx.state.outcome || ctx.state.stopped) return;
          guard(ctx);
        }
        break;
      case "forever":
        for (;;) {
          yield* interpret(ctx, node.body);
          if (ctx.state.outcome || ctx.state.stopped) return;
          guard(ctx);
        }
      case "if":
        if (test(ctx, node.cond)) yield* interpret(ctx, node.body);
        break;
      case "if_else":
        yield* interpret(ctx, test(ctx, node.cond) ? node.body : node.else);
        break;
      default:
        if (!ACTIONS[node.type]) throw new RunError("Бұл блокты робот түсінбейді.");
        ctx.state = act(ctx.lesson, ctx.state, node.type);
        yield node.id;
    }
  }
}

function createRun(lesson, state, program) {
  const ctx = { lesson, state, ops: 0 };
  const generator = interpret(ctx, program);
  return {
    get state() { return ctx.state; },
    step() {
      if (ctx.state.outcome) return null;
      let result;
      try {
        result = generator.next();
      } catch (error) {
        if (!(error instanceof RunError)) throw error;
        ctx.state = fail(ctx.state, error.message);
        return null;
      }
      if (result.done) {
        ctx.state = finish(lesson, ctx.state);
        return null;
      }
      return result.value;
    },
  };
}

// Аралық бақылау бағасы.
function grade(lesson, blockCount, steps) {
  const stars = blockCount <= lesson.par ? 3 : blockCount <= lesson.par + 4 ? 2 : 1;
  return { stars, text: `Бағалау: ${"★".repeat(stars)}${"☆".repeat(3 - stars)} (блок саны: ${blockCount}, қадам: ${steps})` };
}

if (typeof module !== "undefined") {
  module.exports = { lessons, ACTIONS, OBJECTIVES, COLOR_NAMES, initialState, act, sensors, createRun, grade };
}
