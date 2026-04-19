/* =============================================
   PANEL DE EQUIPOS — app.js
   Lógica principal: CRUD + localStorage + filtros
   ============================================= */

const STORAGE_KEY = 'panel_jugadores';

// ── Cargar desde localStorage ──────────────────
function loadPlayers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// ── Guardar en localStorage ────────────────────
function savePlayers(players) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
}

// ── Estado global ──────────────────────────────
let players      = loadPlayers();
let currentFilter = 'all';

// ── Agregar jugador ────────────────────────────
function addPlayer() {
  const nameInput = document.getElementById('playerName');
  const teamInput = document.getElementById('teamSelect');
  const msg       = document.getElementById('addMsg');

  const name = nameInput.value.trim();
  const team = teamInput.value;

  // Validaciones
  if (!name) {
    showMsg(msg, '⚠️ Escribe el nombre del jugador.', 'err');
    nameInput.focus();
    return;
  }
  if (!team) {
    showMsg(msg, '⚠️ Selecciona un equipo.', 'err');
    teamInput.focus();
    return;
  }

  // Evitar duplicado por nombre
  const exists = players.some(p => p.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    showMsg(msg, '❌ Ya existe un jugador con ese nombre.', 'err');
    return;
  }

  const newPlayer = {
    id:   Date.now(),
    name: name,
    team: team,
    paid: false,
  };

  players.push(newPlayer);
  savePlayers(players);

  // Limpiar form
  nameInput.value = '';
  teamInput.value = '';
  showMsg(msg, `✅ ${name} agregado al Equipo ${team}.`, 'ok');

  renderList();
  updateStats();
}

// ── Eliminar jugador ───────────────────────────
function deletePlayer(id) {
  const player = players.find(p => p.id === id);
  if (!player) return;
  if (!confirm(`¿Eliminar a "${player.name}"?`)) return;

  players = players.filter(p => p.id !== id);
  savePlayers(players);
  renderList();
  updateStats();
}

// ── Toggle pago ────────────────────────────────
function togglePaid(id, checked) {
  const player = players.find(p => p.id === id);
  if (!player) return;
  player.paid = checked;
  savePlayers(players);
  renderList();
  updateStats();
}

// ── Filtrar ────────────────────────────────────
function filterPlayers(filter, btn) {
  currentFilter = filter;

  // Actualizar botones activos
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  renderList();
}

function getFiltered() {
  switch (currentFilter) {
    case 'A':      return players.filter(p => p.team === 'A');
    case 'P':      return players.filter(p => p.team === 'P');
    case 'unpaid': return players.filter(p => !p.paid);
    default:       return [...players];
  }
}

// ── Renderizar lista ───────────────────────────
function renderList() {
  const list     = document.getElementById('playerList');
  const emptyMsg = document.getElementById('emptyMsg');
  const filtered = getFiltered();

  list.innerHTML = '';

  if (filtered.length === 0) {
    emptyMsg.style.display = 'block';
    return;
  }

  emptyMsg.style.display = 'none';

  filtered.forEach(player => {
    const item = document.createElement('div');
    item.className = 'player-item' + (player.paid ? ' paid-row' : '');
    item.dataset.id = player.id;

    const badgeClass = player.team === 'A' ? 'badge-a' : 'badge-p';
    const teamLabel  = player.team === 'A' ? '⚡ Equipo A' : '🛡️ Equipo P';

    item.innerHTML = `
      <span class="team-badge ${badgeClass}">${teamLabel}</span>
      <span class="player-name">${escapeHTML(player.name)}</span>
      <label class="pay-label ${player.paid ? 'paid-text' : ''}">
        <input
          type="checkbox"
          ${player.paid ? 'checked' : ''}
          onchange="togglePaid(${player.id}, this.checked)"
          title="Marcar como pagado"
        />
        ${player.paid ? 'Pagó ✅' : 'Sin pagar'}
      </label>
      <button class="btn-delete" onclick="deletePlayer(${player.id})" title="Eliminar jugador">🗑</button>
    `;

    list.appendChild(item);
  });
}

// ── Estadísticas ───────────────────────────────
function updateStats() {
  document.getElementById('statTotal').textContent = players.length;
  document.getElementById('statA').textContent     = players.filter(p => p.team === 'A').length;
  document.getElementById('statP').textContent     = players.filter(p => p.team === 'P').length;
  document.getElementById('statPaid').textContent  = players.filter(p => p.paid).length;
}

// ── Helpers ────────────────────────────────────
function showMsg(el, text, type) {
  el.textContent = text;
  el.className   = 'msg ' + type;
  setTimeout(() => { el.textContent = ''; el.className = 'msg'; }, 3500);
}

function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Permitir Enter en el input de nombre
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('playerName').addEventListener('keydown', e => {
    if (e.key === 'Enter') addPlayer();
  });

  renderList();
  updateStats();
});