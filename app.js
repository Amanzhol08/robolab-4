const byId = (id) => document.getElementById(id);
const board = byId("board");
const studio = byId("studio");
const workspaceNode = byId("workspace");
const statusNode = byId("status");
const limit = 40;
const progressKey = "robolab4-completed";
let completed = new Set();
try {
  const saved = JSON.parse(window.localStorage.getItem(progressKey));
  if (Array.isArray(saved)) completed = new Set(saved.filter((id) => lessons.some((item) => item.id === id)));
} catch {
  // Жаттығулар storage бұғатталса да жұмыс істейді.
}

let workspace;
let lesson;
let state;
let run = null;
let running = false;
let task = 0;
let pendingVariant = false;
const drafts = new Map();

const make = (tag, className, value) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
};

const objectiveText = (item) => item.objectives.map((key) => `${OBJECTIVES[key].code} ${OBJECTIVES[key].text}`).join("; ");

function renderCards() {
  const cards = byId("lesson-cards");
  cards.replaceChildren();
  for (const item of lessons) {
    const card = make("a", "lesson-card");
    card.href = `#${item.id}`;
    const icon = make("span", "card-icon", item.icon);
    icon.setAttribute("aria-hidden", "true");
    const codes = make("span", "card-code", item.objectives.map((key) => OBJECTIVES[key].code).join(" · "));
    const theme = make("span", "card-theme", `${item.theme.kind}: ${item.theme.title}`);
    card.append(icon, make("strong", "", item.title), make("span", "card-caption", item.caption), theme, codes);
    if (completed.has(item.id)) card.append(make("span", "done", "✓ Орындалды"));
    cards.append(card);
  }
  byId("progress").textContent = `${completed.size} / ${lessons.length} орындалды`;
}

const picker = byId("lesson-picker");
for (const item of lessons) {
  const option = make("option", "", item.title);
  option.value = item.id;
  picker.append(option);
}
picker.addEventListener("change", () => { location.hash = picker.value; });

// ---------- Blockly блоктары ----------
const LOOP = 28;
const LOGIC = 195;
const SENSOR = 290;

function defineBlocks() {
  const statement = (type, message0, args0, extra = {}) => ({
    type, message0, args0, previousStatement: null, nextStatement: null, colour: LOOP, ...extra,
  });
  const condition = (type, message0, args0, colour = SENSOR) => ({ type, message0, args0, output: "Boolean", colour });
  Blockly.defineBlocksWithJsonArray([
    ...Object.entries(ACTIONS).map(([type, { label, hue }]) => ({
      type, message0: label, previousStatement: null, nextStatement: null, colour: hue, tooltip: label,
    })),
    statement("repeat_n", "%1 рет қайтала %2 %3", [
      { type: "field_number", name: "TIMES", value: 2, min: 1, max: 20, precision: 1 },
      { type: "input_dummy" }, { type: "input_statement", name: "DO" },
    ]),
    statement("repeat_until", "%1 болғанша қайтала %2 %3", [
      { type: "input_value", name: "COND", check: "Boolean" },
      { type: "input_dummy" }, { type: "input_statement", name: "DO" },
    ], { inputsInline: true }),
    {
      type: "forever", message0: "Үнемі қайтала %1 %2",
      args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }],
      previousStatement: null, colour: LOOP,
    },
    statement("if", "Егер %1 болса %2 %3", [
      { type: "input_value", name: "COND", check: "Boolean" },
      { type: "input_dummy" }, { type: "input_statement", name: "DO" },
    ], { colour: LOGIC, inputsInline: true }),
    {
      type: "if_else", message0: "Егер %1 болса %2 %3", message1: "әйтпесе %1",
      args0: [{ type: "input_value", name: "COND", check: "Boolean" }, { type: "input_dummy" }, { type: "input_statement", name: "DO" }],
      args1: [{ type: "input_statement", name: "ELSE" }],
      previousStatement: null, nextStatement: null, colour: LOGIC, inputsInline: true,
    },
    condition("color_is", "түс = %1", [{
      type: "field_dropdown", name: "COLOR",
      options: Object.entries(COLOR_NAMES).map(([value, name]) => [name, value]),
    }]),
    condition("light_green", "бағдаршам жасыл", []),
    condition("distance_lt", "қашықтық < %1 тор", [{
      type: "field_dropdown", name: "N", options: [["1", "1"], ["2", "2"], ["3", "3"]],
    }]),
    condition("obstacle", "%1 кедергі бар", [{
      type: "field_dropdown", name: "DIR", options: [["алда", "ahead"], ["солда", "left"], ["оңда", "right"]],
    }]),
    condition("pin_seen", "кегль көрінеді", []),
    { type: "not", message0: "%1 емес", args0: [{ type: "input_value", name: "BOOL", check: "Boolean" }], output: "Boolean", colour: LOGIC },
  ]);
}

const toolbox = (item) => ({ kind: "flyoutToolbox", contents: item.blocks.map((type) => ({ kind: "block", type })) });

function initWorkspace() {
  if (workspace || !window.Blockly) return;
  Object.assign(Blockly.Msg, {
    DELETE_BLOCK: "Блокты жою", DUPLICATE_BLOCK: "Көшіру",
    UNDO: "Болдырмау", REDO: "Қайталау", CLEAN_UP: "Реттеу",
    DELETE_X_BLOCKS: "%1 блокты жою", COLLAPSE_BLOCK: "Жинау",
    EXPAND_BLOCK: "Ашу", DISABLE_BLOCK: "Өшіру", ENABLE_BLOCK: "Қосу",
  });
  defineBlocks();
  workspace = Blockly.inject(workspaceNode, {
    toolbox: toolbox(lesson), media: "./vendor/media/", renderer: "zelos", sounds: false,
    grid: { spacing: 19, length: 2, colour: "#a8c1b0", snap: false },
    move: { scrollbars: true, drag: true, wheel: false },
    zoom: { startScale: 0.8, controls: true },
    trashcan: true, maxBlocks: limit,
  });
  workspace.addChangeListener((event) => {
    if (workspace.isDragging() || event.isUiEvent) return;
    if (running || run || state?.outcome) resetBoard();
    updateControls();
  });
  new ResizeObserver(() => {
    if (!studio.hidden) Blockly.svgResize(workspace);
  }).observe(workspaceNode);
}

// Blockly блоктарын жай объектіге (AST) айналдыру.
function condOf(block) {
  if (!block || !block.isEnabled()) return null;
  return {
    type: block.type, id: block.id,
    value: block.getFieldValue("COLOR") ?? block.getFieldValue("N") ?? block.getFieldValue("DIR"),
    arg: block.type === "not" ? condOf(block.getInputTargetBlock("BOOL")) : undefined,
  };
}

function toAst(first) {
  const nodes = [];
  for (let block = first; block; block = block.getNextBlock()) {
    if (!block.isEnabled()) continue;
    const node = { type: block.type, id: block.id };
    if (block.getInput("COND")) node.cond = condOf(block.getInputTargetBlock("COND"));
    if (block.getInput("DO")) node.body = toAst(block.getInputTargetBlock("DO"));
    if (block.getInput("ELSE")) node.else = toAst(block.getInputTargetBlock("ELSE"));
    if (block.type === "repeat_n") node.n = Number(block.getFieldValue("TIMES"));
    nodes.push(node);
  }
  return nodes;
}

// ---------- Алаң ----------
function cancelRun() {
  task += 1;
  running = false;
}

function loadVariant(index) {
  state = initialState(lesson, index);
  run = null;
  pendingVariant = false;
  workspace?.highlightBlock(null);
  renderBoard();
}

function resetBoard() {
  cancelRun();
  loadVariant(0);
  updateControls();
}

function renderBoard() {
  const map = state.map;
  board.style.gridTemplateColumns = `repeat(${map[0].length}, minmax(0, 1fr))`;
  const green = sensors(state).light;
  const squares = [];
  for (const [y, row] of map.entries()) {
    for (const [x, tile] of [...row].entries()) {
      const cell = make("div", "cell");
      cell.setAttribute("aria-hidden", "true");
      if (tile === "#") cell.classList.add("wall");
      if (tile === "O") { cell.classList.add("box"); cell.textContent = "▣"; }
      if (tile === "G") { cell.classList.add("goal"); cell.textContent = "★"; }
      if (tile === "R") { cell.classList.add("red"); cell.textContent = "Қ"; }
      if (tile === "N") { cell.classList.add("green"); cell.textContent = "Ж"; }
      if (tile === "K") cell.classList.add("black");
      if (tile === "_") cell.classList.add("outside");
      if (tile === "T") {
        cell.classList.add(green ? "green" : "red", "light");
        cell.textContent = green ? "Ж" : "Қ";
      }
      if (state.visited.has(`${x},${y}`)) cell.classList.add("visited");
      if (state.pins.some((pin) => pin.x === x && pin.y === y)) cell.append(make("span", "pin", "♦"));
      if (state.x === x && state.y === y) {
        const robot = make("div", "bot");
        robot.style.setProperty("--direction", state.direction);
        robot.append(make("span", "bot-face"));
        cell.append(robot);
      }
      squares.push(cell);
    }
  }
  board.replaceChildren(...squares);
  const facing = ["оңға", "төмен", "солға", "жоғары"][state.direction];
  board.setAttribute("aria-label", `Робот ${state.y + 1}-қатарда, ${state.x + 1}-бағанда, ${facing} қарап тұр.`);
  byId("step-count").textContent = `${state.steps} қадам`;
  const total = lesson.variants.length;
  byId("variant").textContent = total > 1 ? `Карта ${state.variant + 1} / ${total}` : "";
  renderSensors();
  statusNode.className = `status ${state.outcome}`;
  statusNode.textContent = state.message;
}

function renderSensors() {
  const s = sensors(state);
  const items = [];
  if (lesson.blocks.includes("color_is")) items.push(`Түс датчигі: ${COLOR_NAMES[s.color]}`);
  if (lesson.blocks.includes("light_green")) items.push(`Бағдаршам: ${s.light ? "жасыл" : "қызыл"}`);
  if (lesson.blocks.includes("distance_lt") || lesson.blocks.includes("obstacle")) items.push(`Ультрадыбыс: алда ${s.distance} бос тор`);
  if (lesson.blocks.includes("pin_seen")) items.push(`Кегль: ${s.pin ? "көрінеді" : "көрінбейді"}`);
  byId("sensors").replaceChildren(...items.map((text) => make("span", "", text)));
}

function renderLegend() {
  byId("legend").replaceChildren(...["Робот", ...lesson.legend].map((item) => make("span", "", item)));
}

function blockCount() {
  return workspace?.getAllBlocks(false).length ?? 0;
}

function updateControls() {
  const count = blockCount();
  byId("block-count").textContent = `${count} блок`;
  byId("run").textContent = running ? "Тоқтату" : "Іске қосу";
  byId("run").disabled = !count;
  byId("step").disabled = !count || running;
  byId("undo").disabled = !workspace || running || !workspace.getUndoStack().length;
  byId("clear").disabled = !count || running;
  workspaceNode.inert = running;
}

function saveDraft() {
  if (lesson && workspace) drafts.set(lesson.id, Blockly.serialization.workspaces.save(workspace));
}

function showLesson(item) {
  cancelRun();
  const changed = lesson?.id !== item.id;
  if (changed) saveDraft();
  lesson = item;
  byId("home").hidden = true;
  byId("lessons").hidden = true;
  studio.hidden = false;
  byId("lesson-topic").textContent = `${item.topic} · 2-бөлім`;
  byId("lesson-title").textContent = item.title;
  byId("lesson-objective").textContent = `Оқу мақсаты: ${objectiveText(item)}`;
  byId("lesson-intro").textContent = item.intro;
  byId("lesson-theme").replaceChildren(make("b", "", `${item.theme.kind} · ${item.theme.title}. `), document.createTextNode(item.theme.story));
  byId("hint-text").textContent = item.hint;
  document.querySelector(".hint").open = false;
  picker.value = item.id;
  initWorkspace();
  if (changed && workspace) {
    workspace.updateToolbox(toolbox(item));
    workspace.clear();
    if (drafts.has(item.id)) Blockly.serialization.workspaces.load(drafts.get(item.id), workspace);
    workspace.clearUndo();
  }
  renderLegend();
  resetBoard();
  if (!workspace) {
    statusNode.textContent = "Блоктар редакторы жүктелмеді. Бетті жаңартып көр.";
  } else {
    Blockly.svgResize(workspace);
  }
  byId("lesson-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function route() {
  const page = location.hash.slice(1);
  const item = lessons.find((candidate) => candidate.id === page);
  const assess = ASSESS_PAGES.includes(page);
  const group = item || page === "lessons" ? "lessons" : assess ? page.replace(/-(pre|post)$/, "") : "home";
  for (const link of document.querySelectorAll("nav a[data-group]")) {
    if (link.dataset.group === group) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  byId("assess").hidden = !assess;
  if (item) {
    showLesson(item);
    return;
  }
  cancelRun();
  studio.hidden = true;
  if (assess) {
    byId("home").hidden = true;
    byId("lessons").hidden = true;
    showAssessPage(page);
    window.scrollTo(0, 0);
    return;
  }
  byId("home").hidden = false;
  byId("lessons").hidden = false;
  if (page === "lessons") byId("lessons").scrollIntoView();
  if (page === "home") window.scrollTo(0, 0);
}

// ---------- Орындау ----------
function prepare() {
  if (pendingVariant) {
    loadVariant(state.variant + 1);
  } else if (state.outcome) {
    loadVariant(0);
  }
  if (run) return true;
  const stacks = workspace.getTopBlocks(true).filter((block) => !block.outputConnection);
  if (stacks.length !== 1) {
    state.message = stacks.length ? "Барлық блокты бір тізбекке жалға." : "Алдымен блоктарды алгоритмге жалға.";
    renderBoard();
    return false;
  }
  run = createRun(lesson, state, toAst(stacks[0]));
  return true;
}

function markCompleted() {
  if (lesson.assessment) {
    const result = grade(lesson, blockCount(), state.steps);
    state.message = `${state.message} ${result.text}`;
    saveAssessmentGrade({ stars: result.stars, blocks: blockCount() });
  }
  if (lesson.variants.length > 1) state.message = `${state.message} Алгоритм ${lesson.variants.length} картаның бәрінде дұрыс жұмыс істеді!`;
  if (!completed.has(lesson.id)) {
    completed.add(lesson.id);
    try { window.localStorage.setItem(progressKey, JSON.stringify([...completed])); } catch {}
    renderCards();
  }
}

// Бір әрекетті орындайды. Нәтижесі: "more", "next" (келесі карта) немесе "end".
function playStep() {
  const id = run.step();
  state = run.state;
  if (id) workspace.highlightBlock(id);
  let result = state.outcome ? "end" : "more";
  if (state.outcome === "success") {
    if (state.variant < lesson.variants.length - 1) {
      state = { ...state, outcome: "pass", message: `✓ ${state.variant + 1}-карта өтті! Енді алгоритмді келесі картада тексереміз…` };
      pendingVariant = true;
      result = "next";
    } else {
      markCompleted();
    }
  }
  renderBoard();
  return result;
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

byId("run").addEventListener("click", async () => {
  if (running) {
    cancelRun();
    state.message = "Тоқтатылды. «Бір қадам» арқылы жалғастыруға болады.";
    renderBoard();
    updateControls();
    return;
  }
  if (!prepare()) return;
  running = true;
  updateControls();
  const current = ++task;
  while (current === task) {
    const result = playStep();
    if (result === "end") break;
    await pause(result === "next" ? 1300 : 320);
    if (current !== task) return;
    if (result === "next" && !prepare()) break;
  }
  if (current !== task) return;
  running = false;
  updateControls();
});
byId("step").addEventListener("click", () => {
  if ((!run || pendingVariant || state.outcome) && !prepare()) return;
  playStep();
});
byId("reset").addEventListener("click", resetBoard);
byId("undo").addEventListener("click", () => { workspace.undo(false); resetBoard(); });
byId("clear").addEventListener("click", () => {
  Blockly.Events.setGroup(true);
  try { workspace.clear(); } finally { Blockly.Events.setGroup(false); }
  resetBoard();
});
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  byId("main").focus();
});
window.addEventListener("hashchange", route);
renderCards();
route();
