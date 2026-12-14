// RoboLab 4 — бастапқы/қорытынды тест, оқушы нәтижесі және мұғалім беті.
const resultsKey = "robolab4-results";
const QUIZ_PAGES = { "test-pre": "pre", "test-post": "post" };
const ASSESS_PAGES = ["test-pre", "test-post", "results", "teacher"];

const QUESTIONS = [
  {
    q: "Алгоритм дегеніміз не?",
    a: ["Нәтижеге жеткізетін нақты командалар тізбегі", "Роботтың бір бөлшегі", "Компьютер ойыны", "Датчиктің бір түрі"],
  },
  {
    q: "Робот 5 рет алға жүруі керек. Қай алгоритм ең қысқа әрі дұрыс?",
    a: ["«5 рет қайтала → Алға»", "«Алға, Солға бұрыл, Алға»", "«Егер түс = қызыл болса → Алға»", "«Артқа» блогын 5 рет қою"],
  },
  {
    q: "Робот жолдан қызыл торды табуы керек. Қай датчик қажет?",
    a: ["Түс датчигі", "Ультрадыбыс датчигі", "Температура датчигі", "Дыбыс датчигі"],
  },
  {
    q: "Ультрадыбыс датчигі нені өлшейді?",
    a: ["Кедергіге дейінгі қашықтықты", "Еденнің түсін", "Ауаның температурасын", "Роботтың жылдамдығын"],
  },
  {
    q: "Алгоритм: «Егер алда кедергі бар болса → Оңға бұрыл, әйтпесе → Алға». Алда кедергі ЖОҚ. Робот не істейді?",
    a: ["Алға жүреді", "Оңға бұрылады", "Тоқтайды", "Артқа жүреді"],
  },
  {
    q: "Робот «түс = қара болғанша қайтала → Алға» алгоритмін орындап тұр. Ол қашан тоқтайды?",
    a: ["Қара түске жеткенде", "Бірден", "Ешқашан тоқтамайды", "Тура 3 қадамнан кейін"],
  },
  {
    q: "«Үнемі қайтала → Солға бұрыл» алгоритмін орындағанда не болады?",
    a: ["Робот бір орнында айнала береді", "Робот мәреге жетеді", "Робот бірден тоқтайды", "Робот артқа жүреді"],
  },
  {
    q: "Кегль-рингте робот рингтен шығып кетпеу үшін не істейді?",
    a: ["Түс датчигімен қара шекараны анықтайды", "Ультрадыбыспен кегльді іздейді", "Көзін жұмып жүреді", "Ештеңе істемейді"],
  },
];
// Әр сұрақтың бірінші жауабы — дұрыс. Экранда жауаптар араластырылып көрсетіледі.

const DESCRIPTORS = [
  {
    code: "4.5.3.1", title: "Түс датчигін қолдану", lessons: "Түс датчигі 03, Түс датчигі 10, Бағдаршам-робот 17, Кегль-ринг",
    items: [
      "түс датчигінің көрсеткішін цикл немесе шарттың шарты ретінде қолданады;",
      "түске байланысты робот әрекетін таңдайды (тоқтау, бұрылу, күту);",
      "қара шекараны анықтап, роботты ринг ішінде ұстайды.",
    ],
  },
  {
    code: "4.5.3.2", title: "Ультрадыбыс датчигін қолдану", lessons: "Ультрадыбыс датчигі 24, 01, Лабиринттен шығу, Кегль-ринг",
    items: [
      "кедергіге дейінгі қашықтықты шарт ретінде қолданады;",
      "кедергіні айналып өтетін тармақталған алгоритм құрады;",
      "лабиринттен шығу үшін кірістірілген шартты қолданады;",
      "кегльді ультрадыбыс датчигімен іздеп табады.",
    ],
  },
  {
    code: "Алгоритмдік ойлау", title: "Барлық сабақта", lessons: "1–8 сабақтар",
    items: [
      "сызықтық, циклдық және тармақталған алгоритм құрады;",
      "алгоритмді бірнеше картада жұмыс істейтіндей жалпылайды;",
      "алгоритмдегі қатені тауып, түзетеді (қадамдап орындау арқылы);",
      "есепті аз блокпен тиімді шешеді (аралық бақылау).",
    ],
  },
];

function loadResults() {
  try {
    const data = JSON.parse(window.localStorage.getItem(resultsKey));
    if (data && typeof data === "object") return data;
  } catch {}
  return {};
}

function saveResults(data) {
  try { window.localStorage.setItem(resultsKey, JSON.stringify(data)); } catch {}
}

function saveAssessmentGrade(gradeInfo) {
  const data = loadResults();
  if (!data.ring || gradeInfo.stars >= data.ring.stars) data.ring = gradeInfo;
  saveResults(data);
}

function completedLessons() {
  try {
    const saved = JSON.parse(window.localStorage.getItem("robolab4-completed"));
    return Array.isArray(saved) ? saved.filter((id) => lessons.some((item) => item.id === id)) : [];
  } catch {
    return [];
  }
}

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

// Детерминистік араластыру: жауаптардың орны әр сұрақта әр түрлі, бірақ тұрақты.
function shuffledOptions(index) {
  const order = [0, 1, 2, 3];
  const shift = (index * 3 + 1) % 4;
  return order.map((_, i) => order[(i + shift) % 4]);
}

function today() {
  return new Date().toLocaleDateString("kk-KZ");
}

// ---------- Тест ----------
function renderQuiz(mode) {
  const root = document.getElementById("assess");
  const data = loadResults();
  const title = mode === "pre" ? "Бастапқы тест" : "Қорытынды тест";
  const intro = mode === "pre"
    ? "Сабақтарды бастамас бұрын осы тестті тапсыр. Бұл бағалау үшін емес — алгоритм туралы бастапқы біліміңді анықтау үшін."
    : "Барлық сабақты өткен соң осы тестті тапсыр. Нәтижесі бастапқы тестпен салыстырылады.";
  const header = el("div", "section-heading");
  const head = el("div");
  head.append(el("p", "eyebrow", "БАҒАЛАУ"), el("h1", "page-title", title), el("p", "page-intro", intro));
  header.append(head);

  const form = el("form", "panel quiz");
  const nameLabel = el("label", "field-label", "Аты-жөнің");
  const name = el("input", "text-input");
  name.required = true;
  name.maxLength = 60;
  name.name = "student";
  name.value = data.name ?? "";
  name.placeholder = "Мысалы: Айдана С.";
  nameLabel.append(name);
  form.append(nameLabel);

  QUESTIONS.forEach((question, index) => {
    const set = el("fieldset", "question");
    set.append(el("legend", "", `${index + 1}. ${question.q}`));
    for (const optionIndex of shuffledOptions(index)) {
      const label = el("label", "option");
      const input = el("input");
      input.type = "radio";
      input.name = `q${index}`;
      input.value = String(optionIndex);
      input.required = true;
      label.append(input, el("span", "", question.a[optionIndex]));
      set.append(label);
    }
    form.append(set);
  });

  const previous = data[mode];
  const note = el("p", "quiz-note", previous ? `Сен бұл тестті ${previous.date} күні тапсырдың: ${previous.score} / ${previous.total}. Қайта тапсырсаң, жаңа нәтиже сақталады.` : "");
  const submit = el("button", "button primary", "Тестті тапсыру");
  submit.type = "submit";
  const out = el("div", "quiz-result");
  out.setAttribute("aria-live", "polite");
  form.append(note, submit, out);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    let score = 0;
    QUESTIONS.forEach((_, index) => { if (formData.get(`q${index}`) === "0") score += 1; });
    const fresh = loadResults();
    fresh.name = String(formData.get("student")).trim();
    fresh[mode] = { score, total: QUESTIONS.length, date: today() };
    saveResults(fresh);
    form.querySelectorAll("fieldset").forEach((set, index) => {
      const chosen = formData.get(`q${index}`);
      set.querySelectorAll(".option").forEach((option) => {
        const value = option.querySelector("input").value;
        option.classList.toggle("right", value === "0");
        option.classList.toggle("wrong", value === chosen && value !== "0");
      });
    });
    out.replaceChildren(
      el("strong", "", `Нәтиже: ${score} / ${QUESTIONS.length}`),
      el("span", "", mode === "pre" ? " Енді сабақтарға көш!" : " Нәтижелер бетінде өсіміңді көр."),
    );
    const next = el("a", "button secondary", mode === "pre" ? "Сабақтарға өту" : "Нәтижемді көру");
    next.href = mode === "pre" ? "#lessons" : "#results";
    out.append(next);
    out.scrollIntoView({ block: "center" });
  });

  root.replaceChildren(header, form);
}

// ---------- Оқушы нәтижесі ----------
function encodeResult(data) {
  const payload = {
    n: data.name ?? "", pre: data.pre?.score ?? null, post: data.post?.score ?? null, t: QUESTIONS.length,
    done: completedLessons().length, ring: data.ring?.stars ?? null,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return `RL4-${btoa(String.fromCharCode(...bytes))}`;
}

function decodeResult(code) {
  const raw = code.trim();
  if (!raw.startsWith("RL4-")) return null;
  try {
    const binary = atob(raw.slice(4));
    const json = new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
    const data = JSON.parse(json);
    return typeof data === "object" && data ? data : null;
  } catch {
    return null;
  }
}

function scoreText(part) {
  return part ? `${part.score} / ${part.total} (${Math.round((part.score / part.total) * 100)}%)` : "тапсырылмаған";
}

function renderResults() {
  const root = document.getElementById("assess");
  const data = loadResults();
  const done = completedLessons();
  const header = el("div", "section-heading");
  const head = el("div");
  head.append(el("p", "eyebrow", "МЕНІҢ НӘТИЖЕМ"), el("h1", "page-title", data.name ? data.name : "Нәтижем"),
    el("p", "page-intro", "Бастапқы және қорытынды тест нәтижелері, орындалған сабақтар және аралық бақылау бағасы."));
  header.append(head);

  const stats = el("div", "stat-grid");
  const stat = (label, value, hint) => {
    const box = el("div", "stat");
    box.append(el("span", "stat-label", label), el("strong", "", value));
    if (hint) box.append(el("span", "stat-hint", hint));
    return box;
  };
  const growth = data.pre && data.post ? data.post.score - data.pre.score : null;
  stats.append(
    stat("Бастапқы тест", scoreText(data.pre), data.pre?.date),
    stat("Қорытынды тест", scoreText(data.post), data.post?.date),
    stat("Өсім", growth === null ? "—" : `${growth >= 0 ? "+" : ""}${growth} балл`, growth === null ? "Екі тестті де тапсыр" : ""),
    stat("Сабақтар", `${done.length} / ${lessons.length}`),
    stat("Аралық бақылау №2", data.ring ? `${"★".repeat(data.ring.stars)}${"☆".repeat(3 - data.ring.stars)}` : "—", data.ring ? `${data.ring.blocks} блок` : ""),
  );

  const chart = el("div", "panel compare");
  chart.append(el("h2", "", "Тест нәтижелерін салыстыру"));
  for (const [label, part] of [["Бастапқы", data.pre], ["Қорытынды", data.post]]) {
    const row = el("div", "bar-row");
    const bar = el("div", "bar");
    const fill = el("span", label === "Бастапқы" ? "fill pre" : "fill post");
    fill.style.width = part ? `${(part.score / part.total) * 100}%` : "0";
    bar.append(fill);
    row.append(el("span", "bar-label", label), bar, el("span", "bar-value", part ? `${part.score}/${part.total}` : "—"));
    chart.append(row);
  }

  const list = el("div", "panel");
  list.append(el("h2", "", "Сабақтар"));
  const ul = el("ul", "lesson-status");
  for (const item of lessons) {
    const li = el("li", done.includes(item.id) ? "ok" : "", `${done.includes(item.id) ? "✓" : "○"} ${item.title}`);
    ul.append(li);
  }
  list.append(ul);

  const share = el("div", "panel");
  share.append(el("h2", "", "Мұғалімге жіберу"),
    el("p", "page-intro", "Төмендегі кодты көшіріп, мұғаліміңе жібер. Мұғалім оны «Мұғалімге» бетіне қойып, сыныптың нәтижесін көреді."));
  const code = el("textarea", "code-box");
  code.readOnly = true;
  code.rows = 2;
  code.value = encodeResult(data);
  const copy = el("button", "button primary", "Кодты көшіру");
  copy.type = "button";
  copy.addEventListener("click", async () => {
    code.select();
    try { await navigator.clipboard.writeText(code.value); copy.textContent = "Көшірілді ✓"; } catch { copy.textContent = "Кодты қолмен белгілеп көшір"; }
  });
  const print = el("button", "button secondary", "Басып шығару");
  print.type = "button";
  print.addEventListener("click", () => window.print());
  const tools = el("div", "toolbar");
  tools.append(copy, print);
  share.append(code, tools);

  const links = el("div", "toolbar");
  const pre = el("a", "button secondary", "Бастапқы тест");
  pre.href = "#test-pre";
  const post = el("a", "button secondary", "Қорытынды тест");
  post.href = "#test-post";
  links.append(pre, post);

  root.replaceChildren(header, stats, chart, list, share, links);
}

// ---------- Мұғалім беті ----------
function renderTeacher() {
  const root = document.getElementById("assess");
  const header = el("div", "section-heading");
  const head = el("div");
  head.append(el("p", "eyebrow", "МҰҒАЛІМГЕ"), el("h1", "page-title", "Бағалау және талдау"),
    el("p", "page-intro", "Оқу мақсаттары бойынша бағалау дескрипторлары және сынып нәтижелерін салыстыру."));
  header.append(head);

  const flow = el("div", "panel");
  flow.append(el("h2", "", "Жұмыс тәртібі"));
  const ol = el("ol", "flow-list");
  ["Оқушылар «Бастапқы тестті» тапсырады (8 сұрақ).", "8 практикалық сабақты өтеді; 7-сабақ — аралық бақылау №2.",
    "«Қорытынды тестті» тапсырады.", "«Нәтижем» бетіндегі кодты мұғалімге жібереді.",
    "Мұғалім кодтарды төменгі өріске қойып, сыныптың өсімін көреді және CSV файлын жүктейді."]
    .forEach((text) => ol.append(el("li", "", text)));
  flow.append(ol);

  const desc = el("div", "panel");
  desc.append(el("h2", "", "Бағалау дескрипторлары"));
  const table = el("table", "desc-table");
  const thead = el("tr");
  ["Оқу мақсаты", "Сабақтар", "Дескрипторлар — білім алушы:"].forEach((text) => thead.append(el("th", "", text)));
  table.append(thead);
  for (const row of DESCRIPTORS) {
    const tr = el("tr");
    const first = el("td");
    first.append(el("strong", "", row.code), el("br"), document.createTextNode(row.title));
    const items = el("td");
    const ul = el("ul");
    row.items.forEach((item) => ul.append(el("li", "", item)));
    items.append(ul);
    tr.append(first, el("td", "", row.lessons), items);
    table.append(tr);
  }
  desc.append(table);

  const scale = el("div", "panel");
  scale.append(el("h2", "", "Аралық бақылау №2 бағасы"));
  const scaleList = el("ul");
  ["★★★ — 9 блок немесе одан аз: алгоритм тиімді;", "★★☆ — 10–13 блок: алгоритм дұрыс, бірақ артық блоктар бар;", "★☆☆ — 14 блоктан көп: тапсырма орындалды, алгоритмді ықшамдау керек."]
    .forEach((text) => scaleList.append(el("li", "", text)));
  scale.append(scaleList);

  const analyze = el("div", "panel");
  analyze.append(el("h2", "", "Сынып нәтижелері"),
    el("p", "page-intro", "Оқушылардан келген кодтарды осы өріске қой — әр код жаңа жолда."));
  const input = el("textarea", "code-box");
  input.rows = 6;
  input.placeholder = "RL4-...\nRL4-...";
  const run = el("button", "button primary", "Талдау");
  run.type = "button";
  const output = el("div", "class-output");
  run.addEventListener("click", () => renderClass(input.value, output));
  const tools = el("div", "toolbar");
  tools.append(run);
  analyze.append(input, tools, output);

  root.replaceChildren(header, flow, desc, scale, analyze);
}

const percent = (score, total) => (score === null || score === undefined ? null : Math.round((score / total) * 100));
const average = (values) => {
  const list = values.filter((value) => value !== null);
  return list.length ? Math.round(list.reduce((sum, value) => sum + value, 0) / list.length) : null;
};

function renderClass(text, output) {
  const rows = text.split(/\s+/).filter(Boolean).map(decodeResult);
  const valid = rows.filter(Boolean);
  const bad = rows.length - valid.length;
  if (!valid.length) {
    output.replaceChildren(el("p", "status error", "Дұрыс код табылмады. Кодтар «RL4-» деп басталуы керек."));
    return;
  }
  const table = el("table", "desc-table");
  const head = el("tr");
  ["№", "Аты-жөні", "Бастапқы", "Қорытынды", "Өсім", "Сабақтар", "Бақылау №2"].forEach((title) => head.append(el("th", "", title)));
  table.append(head);
  valid.forEach((row, index) => {
    const tr = el("tr");
    const growth = row.pre !== null && row.post !== null ? row.post - row.pre : null;
    [String(index + 1), row.n || "—", row.pre ?? "—", row.post ?? "—", growth === null ? "—" : `${growth >= 0 ? "+" : ""}${growth}`,
      `${row.done} / ${lessons.length}`, row.ring ? "★".repeat(row.ring) : "—"].forEach((value) => tr.append(el("td", "", String(value))));
    table.append(tr);
  });
  const total = valid[0].t || QUESTIONS.length;
  const pre = average(valid.map((row) => percent(row.pre, row.t || total)));
  const post = average(valid.map((row) => percent(row.post, row.t || total)));
  const summary = el("div", "stat-grid");
  const box = (label, value) => {
    const node = el("div", "stat");
    node.append(el("span", "stat-label", label), el("strong", "", value));
    return node;
  };
  summary.append(
    box("Оқушы саны", String(valid.length)),
    box("Бастапқы тест, орташа", pre === null ? "—" : `${pre}%`),
    box("Қорытынды тест, орташа", post === null ? "—" : `${post}%`),
    box("Орташа өсім", pre === null || post === null ? "—" : `${post - pre >= 0 ? "+" : ""}${post - pre}%`),
  );
  const csv = [["Аты-жөні", "Бастапқы", "Қорытынды", "Өсім", "Сабақтар", "Бақылау_жұлдыз"].join(";"),
    ...valid.map((row) => [row.n, row.pre ?? "", row.post ?? "", row.pre !== null && row.post !== null ? row.post - row.pre : "", row.done, row.ring ?? ""].join(";"))].join("\n");
  const download = el("a", "button secondary", "CSV жүктеу (Excel)");
  download.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  download.download = "robolab4-natizheler.csv";
  const parts = [summary, table, download];
  if (bad) parts.unshift(el("p", "status error", `${bad} код оқылмады, олар өткізіліп жіберілді.`));
  output.replaceChildren(...parts);
}

function showAssessPage(page) {
  if (QUIZ_PAGES[page]) renderQuiz(QUIZ_PAGES[page]);
  if (page === "results") renderResults();
  if (page === "teacher") renderTeacher();
}
