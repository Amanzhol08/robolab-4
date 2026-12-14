const byId = (id) => document.getElementById(id);
const board = byId("board");
const studio = byId("studio");
const workspaceNode = byId("workspace");
const statusNode = byId("status");
const limit = 32;
const progressKey = "robolab4-completed";
let completed = new Set();
try {
  const saved = JSON.parse(window.localStorage.getItem(progressKey));
  if (Array.isArray(saved)) completed = new Set(saved.filter((id) => lessons.some((item) => item.id === id)));
} catch {
  // The exercises also work with storage blocked.
}

let workspace;
let lesson;
let state;
let cursor = 0;
let sequence = [];
let running = false;
let task = 0;
const drafts = new Map();

const make = (tag, className, value) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
};

function renderCards() {
  const cards = byId("lesson-cards");
  cards.replaceChildren();
  for (const item of lessons) {
    const card = make("a", "lesson-card");
    card.href = `#${item.id}`;
    const icon = make("span", "card-icon", item.icon);
    icon.setAttribute("aria-hidden", "true");
    card.append(icon, make("strong", "", item.title), make("span", "card-caption", item.caption));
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

function initWorkspace() {
  if (workspace || !window.Blockly) return;
  const labels = {
    DELETE_BLOCK: "Команданы жою", DUPLICATE_BLOCK: "Көшіру",
    UNDO: "Болдырмау", REDO: "Қайталау", CLEAN_UP: "Реттеу",
    DELETE_X_BLOCKS: "%1 команданы жою", COLLAPSE_BLOCK: "Жинау",
    EXPAND_BLOCK: "Ашу", DISABLE_BLOCK: "Өшіру", ENABLE_BLOCK: "Қосу",
  };
  Object.assign(Blockly.Msg, labels);
  Blockly.defineBlocksWithJsonArray(moves.map((move) => ({
    type: move.id, message0: move.label, previousStatement: null, nextStatement: null,
    colour: move.hue, tooltip: move.label,
  })));
  workspace = Blockly.inject(workspaceNode, {
    media: "./vendor/media/", renderer: "zelos", sounds: false,
    grid: { spacing: 19, length: 2, colour: "#a8c1b0", snap: false },
    move: { scrollbars: true, drag: true, wheel: false },
    maxBlocks: limit,
  });
  workspace.addChangeListener((event) => {
    if (workspace.isDragging() || event.isUiEvent) return;
    if (running || cursor || state?.outcome) resetBoard();
    updateControls();
  });
  new ResizeObserver(() => {
    if (!studio.hidden) Blockly.svgResize(workspace);
  }).observe(workspaceNode);
}

function cancelRun() {
  task += 1;
  running = false;
}

function resetBoard() {
  cancelRun();
  state = initialState(lesson);
  cursor = 0;
  sequence = [];
  workspace?.highlightBlock(null);
  renderBoard();
  updateControls();
}

function renderBoard() {
  board.style.gridTemplateColumns = `repeat(${lesson.map[0].length}, minmax(0, 1fr))`;
  const squares = [];
  for (const [y, row] of lesson.map.entries()) {
    for (const [x, tile] of [...row].entries()) {
      const cell = make("div", "cell");
      cell.setAttribute("aria-hidden", "true");
      if (tile === "#") cell.classList.add("wall");
      if (tile === "G") {
        cell.classList.add(lesson.extra === "color" ? "green" : "goal");
        cell.textContent = lesson.extra === "color" ? "Ж" : "★";
      }
      if (tile === "R") {
        cell.classList.add("red");
        cell.textContent = "Қ";
      }
      if (tile === "T") {
        cell.classList.add(state.greenSignal ? "green" : "red");
        cell.textContent = state.greenSignal ? "Ж" : "Қ";
      }
      if (tile === "X") {
        cell.classList.add("goal");
        cell.textContent = "◎";
      }
      if (state.visited.has(`${x},${y}`)) cell.classList.add("visited");
      if (state.pin?.x === x && state.pin.y === y) cell.append(make("span", "pin", "♦"));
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
  statusNode.className = `status ${state.outcome}`;
  statusNode.textContent = state.message;
}

function renderLegend() {
  const items = ["Робот"];
  if (["maze", "distance", "traffic"].includes(lesson.id)) items.push("★ Мәре");
  if (["color", "traffic"].includes(lesson.id)) items.push("Ж — жасыл", "Қ — қызыл");
  if (lesson.id === "ring") items.push("♦ Кегль", "◎ Сақина шеті");
  byId("legend").replaceChildren(...items.map((item) => make("span", "", item)));
}

function updateControls() {
  const count = workspace?.getAllBlocks(false).length ?? 0;
  byId("block-count").textContent = `${count} команда`;
  byId("run").textContent = running ? "Тоқтату" : "Іске қосу";
  byId("run").disabled = !count;
  byId("step").disabled = !count || running;
  byId("undo").disabled = !workspace || running || !workspace.getUndoStack().length;
  byId("clear").disabled = !count || running;
  for (const button of byId("commands").children) button.disabled = !workspace || running || count >= limit;
  workspaceNode.inert = running;
}

function addCommand(id) {
  if (!workspace || running || workspace.getAllBlocks(false).length >= limit) return;
  if (cursor || state.outcome) resetBoard();
  const stacks = workspace.getTopBlocks(true);
  Blockly.Events.setGroup(true);
  try {
    const block = workspace.newBlock(id);
    block.initSvg();
    block.render();
    if (stacks.length) {
      let end = stacks[0];
      while (end.getNextBlock()) end = end.getNextBlock();
      end.nextConnection.connect(block.previousConnection);
    } else {
      block.moveBy(20, 16);
    }
  } finally {
    Blockly.Events.setGroup(false);
  }
  updateControls();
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
  byId("lesson-topic").textContent = item.topic;
  byId("lesson-title").textContent = item.title;
  byId("lesson-intro").textContent = item.intro;
  byId("hint-text").textContent = item.hint;
  document.querySelector(".hint").open = false;
  picker.value = item.id;
  initWorkspace();
  if (changed && workspace) {
    workspace.clear();
    if (drafts.has(item.id)) Blockly.serialization.workspaces.load(drafts.get(item.id), workspace);
    workspace.clearUndo();
  }
  const commands = moves.filter((move, index) => index < 3 || move.id === item.extra);
  byId("commands").replaceChildren(...commands.map((move) => {
    const button = make("button", "button command");
    button.type = "button";
    const symbol = make("span", "", move.symbol);
    symbol.setAttribute("aria-hidden", "true");
    button.append(symbol, document.createTextNode(move.label));
    button.addEventListener("click", () => addCommand(move.id));
    return button;
  }));
  renderLegend();
  resetBoard();
  if (!workspace) {
    statusNode.textContent = "Командалар редакторы жүктелмеді. Бетті жаңартып көр.";
  } else {
    Blockly.svgResize(workspace);
  }
  byId("lesson-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function route() {
  const page = location.hash.slice(1);
  const item = lessons.find((candidate) => candidate.id === page);
  const inLessons = item || page === "lessons";
  byId(inLessons ? "lessons-link" : "home-link").setAttribute("aria-current", "page");
  byId(inLessons ? "home-link" : "lessons-link").removeAttribute("aria-current");
  if (item) {
    showLesson(item);
    return;
  }
  cancelRun();
  studio.hidden = true;
  byId("home").hidden = false;
  byId("lessons").hidden = false;
  if (page === "lessons") byId("lessons").scrollIntoView();
  if (page === "home") window.scrollTo(0, 0);
}

function prepareSequence() {
  if (state.outcome || !cursor) resetBoard();
  if (sequence.length) return true;
  const stacks = workspace.getTopBlocks(true);
  if (stacks.length !== 1) {
    state.message = "Командаларды бір тізбекке жалға.";
    renderBoard();
    return false;
  }
  for (let block = stacks[0]; block; block = block.getNextBlock()) sequence.push(block);
  return true;
}

function playStep() {
  const command = sequence[cursor];
  cursor += 1;
  workspace.highlightBlock(command.id);
  state = advance(lesson, state, command.type);
  if (state.outcome === "success" && !completed.has(lesson.id)) {
    completed.add(lesson.id);
    try { window.localStorage.setItem(progressKey, JSON.stringify([...completed])); } catch {}
    renderCards();
  }
  if (cursor === sequence.length && !state.outcome) {
    state.outcome = "error";
    state.message = `${state.message} Тапсырма әлі орындалмады.`;
  }
  renderBoard();
  return !state.outcome;
}

byId("run").addEventListener("click", async () => {
  if (running) {
    cancelRun();
    state.message = "Тоқтатылды. Келесі қадамды орындауға болады.";
    renderBoard();
    updateControls();
    return;
  }
  if (!prepareSequence()) return;
  running = true;
  updateControls();
  const current = ++task;
  while (current === task && playStep()) {
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  if (current !== task) return;
  running = false;
  updateControls();
});
byId("step").addEventListener("click", () => { if (prepareSequence()) playStep(); });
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
