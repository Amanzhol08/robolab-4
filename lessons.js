const lessons = [
  {
    id: "maze", title: "Лабиринттен шығу", topic: "Алгоритм", icon: "⌗",
    caption: "Командаларды ретімен орында.",
    intro: "Роботты ★ белгісіне жеткіз. Ол бастапқыда оңға қарап тұр.",
    hint: "Алдымен екі рет алға жүр. Қабырғаға жеткенде солға бұрыл да, бір тор алға жүр.",
    map: ["######", "##...#", "S..#.G", "######"],
  },
  {
    id: "color", title: "Түс датчигі", topic: "Датчиктер", icon: "◉",
    caption: "Жасыл және қызыл түсті анықта.",
    intro: "Жасыл торда түсті анықта да, жүрісті жалғастыр. Қызыл торға жеткенде түсті қайта анықтап, тоқта.",
    hint: "Жасыл торға дейін бір қадам жүр. «Түсті анықтау» командасын сол торда қолдан. Қызыл торға келгенде осы команданы қайта қолдан.",
    map: ["......", "SG..R#", "......", "......"], extra: "color",
  },
  {
    id: "traffic", title: "Бағдаршам-робот", topic: "Бағдаршам", icon: "◍",
    caption: "Жасыл сигналды күтіп, жолдан өт.",
    intro: "Бағдаршамға дейін жүр. Бағдаршамның алдында жасыл сигналды күтіп, содан кейін ★ белгісіне жет.",
    hint: "Бір қадам алға жүр де, «Жасылды күту» командасын қос. Жасыл жанғанда алға қозғала бер.",
    map: ["######", "S.T..G", "######", "######"], extra: "wait",
  },
  {
    id: "distance", title: "Ультрадыбыс датчигі", topic: "Датчиктер", icon: "◔",
    caption: "Кедергіні қашықтықтан тап.",
    intro: "Қабырғаға бір тор қалғанда қашықтықты өлше. Содан кейін кедергіні айналып өтіп, ★ белгісіне жет.",
    hint: "Бір қадам алға жүр, содан кейін қашықтықты өлше. Қабырғаны төменгі жолмен айналып өте аласың.",
    map: ["######", "S.#..G", "......", "######"], extra: "distance",
  },
  {
    id: "ring", title: "Кегль-ринг", topic: "Робот жарысы", icon: "◎",
    caption: "Кегльді сақинадан итеріп шығар.",
    intro: "Кегльді (♦) сақинаның шетіндегі белгіленген торға дейін итер.",
    hint: "Робот кегльге қарай қарап тұр. Алға жүрсең, ол кегльді өзімен бірге бір торға жылжытады.",
    map: ["......", ".SP.X.", "......", "......"],
  },
];

const moves = [
  { id: "forward", label: "Алға", symbol: "↑", hue: 142 },
  { id: "left", label: "Солға бұрыл", symbol: "↶", hue: 211 },
  { id: "right", label: "Оңға бұрыл", symbol: "↷", hue: 211 },
  { id: "color", label: "Түсті анықтау", symbol: "◉", hue: 300 },
  { id: "wait", label: "Жасылды күту", symbol: "◍", hue: 42 },
  { id: "distance", label: "Қашықтықты өлшеу", symbol: "◔", hue: 300 },
];

const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const tileAt = (lesson, x, y) => lesson.map[y]?.[x];
const isWall = (tile) => !tile || tile === "#";
const locate = (map, marker) => {
  const y = map.findIndex((row) => row.includes(marker));
  return y < 0 ? null : { x: map[y].indexOf(marker), y };
};

function initialState(lesson) {
  return {
    ...locate(lesson.map, "S"), direction: 0, pin: locate(lesson.map, "P"),
    greenSeen: false, greenSignal: false, measured: false, steps: 0,
    visited: new Set(), outcome: "", message: "Командаларды ретімен қосып, роботты іске қос.",
  };
}

function advance(lesson, state, command) {
  const [dx, dy] = directions[state.direction];
  const nx = state.x + dx;
  const ny = state.y + dy;
  const ahead = tileAt(lesson, nx, ny);
  const current = tileAt(lesson, state.x, state.y);
  const fail = (message) => ({ outcome: "error", message });
  const win = (message) => ({ outcome: "success", message });
  const next = { ...state, steps: state.steps + 1, message: `${state.steps + 1}-команда орындалды.` };

  if (command === "left" || command === "right") {
    next.direction = (state.direction + (command === "left" ? 3 : 1)) % 4;
  }
  if (command === "color") {
    if (current === "R") {
      Object.assign(next, state.greenSeen
        ? win("Робот жасыл түсті анықтап, қызыл торда тоқтады!")
        : fail("Қызыл түс анықталды. Алдымен жасыл тордағы түсті анықта."));
    } else if (current === "G") {
      next.greenSeen = true;
      next.message = "Жасыл түс анықталды. Алға жүруге болады.";
    } else {
      next.message = "Бұл торда жасыл немесе қызыл белгі жоқ.";
    }
  }
  if (command === "wait") {
    if (ahead !== "T") {
      return { ...next, ...fail("Жасыл сигналды бағдаршамның дәл алдында күт.") };
    }
    next.greenSignal = true;
    next.message = "Жасыл сигнал жанды. Өтуге болады.";
  }
  if (command === "distance") {
    let x = nx;
    let y = ny;
    let space = 0;
    while (!isWall(tileAt(lesson, x, y))) {
      space += 1;
      x += dx;
      y += dy;
    }
    next.measured = state.measured || ahead === "#";
    next.message = space === 0 ? "Кедергі келесі торда. Бұрылып, оны айналып өт." : `Кедергіге дейін бос тор саны: ${space}.`;
  }
  if (command === "forward") {
    if (isWall(ahead)) return { ...next, ...fail("Робот қабырғаға тірелді. Бұрылу командасын қосып көр.") };
    if (ahead === "T" && !state.greenSignal) return { ...next, ...fail("Қызыл сигнал жанып тұр. Алдымен жасыл сигналды күт.") };
    if (lesson.extra === "color" && current === "R") return { ...next, ...fail("Қызыл тордан өтіп кеттің. Онда түсті анықтап, тоқта.") };

    next.x = nx;
    next.y = ny;
    next.visited = new Set([...state.visited, `${state.x},${state.y}`]);

    if (state.pin?.x === nx && state.pin.y === ny) {
      const pinTile = tileAt(lesson, nx + dx, ny + dy);
      if (isWall(pinTile)) return { ...next, x: state.x, y: state.y, ...fail("Бұл бағытта кегльді итеруге болмайды.") };
      next.pin = { x: nx + dx, y: ny + dy };
      if (pinTile === "X") Object.assign(next, win("Кегль сақинадан шықты!"));
    }
    if (lesson.extra !== "color" && ahead === "G") {
      Object.assign(next,
        lesson.extra === "distance" && !state.measured
          ? fail("Мәреге жеттің. Енді қабырғаға жақындап, датчикпен қашықтықты өлшеп көр.")
          : win("Тапсырма орындалды! Робот мәреге жетті."));
    }
  }
  return next;
}

if (typeof module !== "undefined") module.exports = { lessons, moves, initialState, advance };
