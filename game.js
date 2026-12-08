'use strict';

const beliefs = [
  { id: 'plain-worship', faction: 'roundheads', text: 'Plain worship. I prefer simple religious practice.', clue: 'Many Parliamentarian Puritans wanted simpler worship with fewer ceremonies.' },
  { id: 'puritan-reform', faction: 'roundheads', text: 'I support Puritan religious reforms.', clue: 'Many Puritans looked to Parliament to reform the Church of England.' },
  { id: 'plain-life', faction: 'roundheads', text: 'I value a plain and disciplined lifestyle.', clue: 'Simplicity and self-discipline were ideals often associated with Puritans on Parliament’s side.' },
  { id: 'military-promotion', faction: 'roundheads', text: 'I favor military promotion based on ability.', clue: 'Parliament’s New Model Army gave some capable men opportunities to advance regardless of their social rank.' },
  { id: 'parliament-authority', faction: 'roundheads', text: 'I support the authority of Parliament.', clue: 'Roundheads backed Parliament in its struggle over who should govern England.' },
  { id: 'limited-king', faction: 'roundheads', text: "I believe the king's power must be limited.", clue: 'Many Parliamentarians wanted legal limits on what the king could do on his own.' },
  { id: 'parliament-taxes', faction: 'roundheads', text: 'I believe Parliament must approve taxes.', clue: 'The Petition of Right called for Parliament’s consent before the king could levy taxes.' },
  { id: 'royal-taxes', faction: 'cavaliers', text: 'I favor greater royal control over taxation.', clue: 'Charles I claimed the right to raise money on his own, including through ship money. Support for broad royal powers fits the Royalist camp.' },
  { id: 'aristocratic-leadership', faction: 'cavaliers', text: 'I support traditional aristocratic leadership.', clue: 'Many Royalist leaders came from the nobility and traditional landowning families. Parliament also had aristocratic supporters.' },
  { id: 'loyalty', faction: 'cavaliers', text: 'I am loyal to King Charles I.', clue: 'Cavaliers were Royalists who rallied to the king’s cause.' },
  { id: 'anglican-church', faction: 'cavaliers', text: 'I support the traditional Anglican Church.', clue: 'Charles I supported the established Church of England and its bishops.' },
  { id: 'ceremonies', faction: 'cavaliers', text: 'I favor elaborate religious ceremonies.', clue: 'The king and his bishops emphasized ceremony in worship, which many Puritans opposed.' },
  { id: 'royal-court', faction: 'cavaliers', text: 'I value the customs of the royal court.', clue: 'The royal court centered on the monarch. Loyalty to its customs fits the Royalist camp.' },
  { id: 'divine-right', faction: 'cavaliers', text: 'I believe in the divine right of kings.', clue: 'Charles I believed that his royal authority came from God. This belief supported his claim to govern without Parliament’s consent.' },
];

const total = beliefs.length;
const byId = new Map(beliefs.map(belief => [belief.id, belief]));
const sections = { unsorted: 'Unsorted', roundheads: 'Roundheads', cavaliers: 'Cavaliers' };
const storageKey = 'english-civil-war.choose-your-side.v1';
const $ = id => document.getElementById(id);
const camps = [...document.querySelectorAll('[data-zone]')];
const places = [...document.querySelectorAll('[data-place]')];
const form = $('enlist');
let selected = null;
let dragging = null;
let game = load();

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function load() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    if (!value || !Array.isArray(value.order) || new Set(value.order).size !== total
        || value.order.length !== total || !value.order.every(id => byId.has(id))
        || !value.student || !value.placements || !value.reviewed) return null;
    return value;
  } catch {
    $('storage-note').hidden = false;
    return null;
  }
}

function save() {
  try {
    if (game) localStorage.setItem(storageKey, JSON.stringify(game));
    else localStorage.removeItem(storageKey);
  } catch {
    $('storage-note').hidden = false;
  }
}

function shuffledIds() {
  const ids = beliefs.map(belief => belief.id);
  for (let index = ids.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [ids[index], ids[swap]] = [ids[swap], ids[index]];
  }
  return ids;
}

function locationOf(id) {
  return game.placements[id] || 'unsorted';
}

function dateText(instant) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(new Date(instant));
}

function scoreText(score) {
  return `${score}/${total} (${Math.round(score / total * 100)}%)`;
}

function studentText(instant) {
  const { firstName, lastName, classColor } = game.student;
  return `${firstName} ${lastName} · Class color ${classColor} · ${dateText(instant)}`;
}

function describe(id, target) {
  $(id).textContent = target;
}

function renderCard(id) {
  const belief = byId.get(id);
  const card = node('div', null, 'card');
  const button = node('button', null, 'belief');
  button.type = 'button';
  button.id = `card-${id}`;
  button.dataset.card = id;
  button.disabled = Boolean(game.completedAt);
  button.draggable = !button.disabled;
  if (!button.disabled) button.setAttribute('aria-pressed', String(selected === id));
  const grip = node('span', button.disabled ? '•' : '⠿', 'grip');
  grip.setAttribute('aria-hidden', 'true');
  button.append(grip, node('span', belief.text));
  card.append(button);
  if (Object.hasOwn(game.reviewed, id)) {
    const correct = game.reviewed[id] === belief.faction;
    const status = node('p', correct ? '✓ Correct' : `↺ Reconsider. ${belief.clue}`, `status ${correct ? 'correct' : 'incorrect'}`);
    status.id = `review-${id}`;
    card.append(status);
    button.setAttribute('aria-describedby', status.id);
  }
  return card;
}

function renderBoard() {
  for (const zone of Object.keys(sections)) {
    const pile = $(`pile-${zone}`);
    const cards = game.order.filter(id => locationOf(id) === zone).map(renderCard);
    const empty = zone === 'unsorted' ? 'All dispatches have been assigned.' : 'No statements in this camp yet.';
    pile.replaceChildren(...(cards.length ? cards : [node('p', empty, 'empty')]));
  }
}

function renderPlacement() {
  document.body.classList.toggle('choosing', Boolean(selected));
  $('placement').hidden = !selected;
  for (const button of document.querySelectorAll('.belief[aria-pressed]')) {
    button.setAttribute('aria-pressed', String(button.dataset.card === selected));
  }
  if (!selected) return;
  describe('selected-text', byId.get(selected).text);
  for (const target of places) target.disabled = locationOf(selected) === target.dataset.place;
}

function renderReview() {
  const review = $('review');
  review.hidden = !game.attempts || Boolean(game.completedAt);
  if (review.hidden) return;
  const score = game.lastScore;
  review.replaceChildren(
    node('h2', 'Fie! A scurvy knave has mixed up the dispatches.'),
    node('p', `You placed ${score} of ${total} correctly on your last check. Read the clues marked “Reconsider,” move those statements, and check again.`),
  );
}

function renderResults() {
  $('results').hidden = !game.completedAt;
  if (!game.completedAt) return;
  describe('result-student', studentText(game.completedAt));
  const scorePairs = [
    ['First attempt', scoreText(game.firstScore)],
    ['Final score', scoreText(game.lastScore)],
    ['Total attempts', String(game.attempts)],
  ];
  $('result-scores').replaceChildren(...scorePairs.map(([label, value]) => {
    const item = node('div');
    item.append(node('dt', label), node('dd', value));
    return item;
  }));
  const { firstName, lastName } = game.student;
  const safe = name => name.replace(/[<>:"/\\|?*\s]+/g, '_');
  describe('pdf-name', `English_Civil_War_${safe(lastName)}_${safe(firstName)}.pdf`);

  const heading = node('header', null, 'print-heading');
  heading.append(
    node('h1', 'The English Civil War · 1642–1651'),
    node('h2', 'Choose Your Side · Mission Complete'),
    node('p', studentText(game.completedAt)),
    node('p', scorePairs.map(([label, value]) => `${label} ${value}`).join(' · ')),
  );
  const columns = node('div', null, 'print-columns');
  for (const zone of ['roundheads', 'cavaliers']) {
    const camp = node('section', null, 'print-camp');
    const title = zone === 'roundheads' ? 'Roundheads · Parliamentarians' : 'Cavaliers · Royalists';
    const img = document.querySelector(`[data-zone="${zone}"] img`).cloneNode();
    const list = node('ol');
    list.append(...beliefs.filter(belief => belief.faction === zone).map(belief => node('li', belief.text)));
    camp.append(node('h2', title), img, list);
    columns.append(camp);
  }
  const historyNote = document.querySelector('.history-note').textContent;
  $('print-sheet').replaceChildren(heading, columns, node('p', historyNote, 'print-note'));
}

function render() {
  $('briefing').hidden = Boolean(game);
  $('mission').hidden = !game;
  renderPlacement();
  if (!game) {
    $('print-sheet').replaceChildren();
    return;
  }
  describe('student-line', studentText(game.startedAt));
  const sorted = game.order.filter(id => locationOf(id) !== 'unsorted').length;
  describe('progress-label', `${sorted} of ${total} beliefs sorted`);
  describe('remaining', `${total - sorted} remaining`);
  $('progress').value = sorted;
  $('check-bar').hidden = Boolean(game.completedAt);
  $('check').disabled = sorted !== total || Boolean(game.completedAt);
  describe('check-hint', sorted === total ? 'All beliefs assigned. Ready to check.' : 'Assign all 14 beliefs to unlock the answer check.');
  renderBoard();
  renderReview();
  renderResults();
}

function selectCard(id, keyboard) {
  if (selected === id) {
    selected = null;
    renderPlacement();
    return;
  }
  selected = id;
  renderPlacement();
  describe('announce', `Selected. ${byId.get(id).text} Choose a destination.`);
  if (keyboard) places.find(target => !target.disabled).focus();
}

function cancelSelection() {
  const id = selected;
  selected = null;
  renderPlacement();
  if (id) {
    $(`card-${id}`).focus();
    describe('announce', 'Selection cancelled.');
  }
}

function placeCard(id, zone, keyboard) {
  if (!game || game.completedAt || !byId.has(id) || !Object.hasOwn(sections, zone)) return;
  const source = locationOf(id);
  if (source === zone) return;
  game.placements[id] = zone;
  delete game.reviewed[id];
  selected = null;
  save();
  render();
  describe('announce', `Moved to ${sections[zone]}. ${$('progress-label').textContent}.`);
  if (keyboard) {
    const next = $(`pile-${source}`).querySelector('button');
    (next || (!$('check').disabled ? $('check') : $(`card-${id}`))).focus();
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const student = {};
  for (const field of form.querySelectorAll('input')) {
    const value = field.value.trim();
    field.setCustomValidity(value ? '' : 'Please enter a value.');
    student[field.dataset.field] = value;
  }
  if (!form.reportValidity()) return;
  game = {
    student,
    startedAt: new Date().toISOString(),
    order: shuffledIds(),
    placements: {},
    reviewed: {},
    firstScore: null,
    lastScore: null,
    attempts: 0,
    completedAt: null,
  };
  save();
  render();
  $('mission-title').focus();
});

form.addEventListener('input', event => event.target.setCustomValidity(''));

$('reset').addEventListener('click', () => {
  if (!window.confirm('Start over? This clears your saved progress and first-attempt score in this browser.')) return;
  game = null;
  selected = null;
  save();
  form.reset();
  render();
  $('first-name').focus();
});

$('check').addEventListener('click', () => {
  if (!game || game.completedAt || game.order.some(id => locationOf(id) === 'unsorted')) return;
  const score = beliefs.filter(belief => belief.faction === locationOf(belief.id)).length;
  game.firstScore ??= score;
  game.lastScore = score;
  game.attempts += 1;
  game.reviewed = { ...game.placements };
  if (score === total) game.completedAt = new Date().toISOString();
  selected = null;
  save();
  render();
  if (game.completedAt) {
    $('results').classList.add('celebrate');
    $('results').focus();
  } else {
    $('review').focus();
  }
});

for (const camp of camps) {
  camp.addEventListener('click', event => {
    const card = event.target.closest('[data-card]');
    if (card && !card.disabled) selectCard(card.dataset.card, event.detail === 0);
    else if (selected) placeCard(selected, camp.dataset.zone, false);
  });
  camp.addEventListener('dragstart', event => {
    const button = event.target.closest('[data-card]');
    if (!button || button.disabled || !event.dataTransfer) return;
    selected = null;
    renderPlacement();
    dragging = button.dataset.card;
    event.dataTransfer.setData('text/plain', dragging);
    event.dataTransfer.effectAllowed = 'move';
  });
  camp.addEventListener('dragover', event => {
    if (!dragging || locationOf(dragging) === camp.dataset.zone) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    camp.classList.add('drop-ready');
  });
  camp.addEventListener('dragleave', event => {
    if (!camp.contains(event.relatedTarget)) camp.classList.remove('drop-ready');
  });
  camp.addEventListener('drop', event => {
    if (!dragging) return;
    event.preventDefault();
    const id = dragging;
    endDrag();
    placeCard(id, camp.dataset.zone, false);
  });
}

function endDrag() {
  dragging = null;
  for (const camp of camps) camp.classList.remove('drop-ready');
}

document.addEventListener('dragend', endDrag);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && selected) cancelSelection();
});
for (const target of places) {
  target.addEventListener('click', event => placeCard(selected, target.dataset.place, event.detail === 0));
}
$('cancel').addEventListener('click', cancelSelection);
for (const button of document.querySelectorAll('[data-print]')) {
  button.addEventListener('click', () => window.print());
}

render();
