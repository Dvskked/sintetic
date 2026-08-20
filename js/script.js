/* =============================================
   PANEL DE EQUIPOS — script.js
   Lógica: CRUD + localStorage + filtros + búsqueda
   + export/import + toast + modal + edición
   ============================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'panel_jugadores';

  /* ── Storage helpers ───────────────────────── */

  function loadPlayers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function savePlayers(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (err) {
      showToast('Error al guardar datos. El almacenamiento puede estar lleno.', 'err');
    }
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  /* ── State ─────────────────────────────────── */

  let players = loadPlayers();
  let currentFilter = 'all';
  let searchQuery = '';

  /* ── DOM refs ──────────────────────────────── */

  const $nameInput     = document.getElementById('playerName');
  const $teamSelect    = document.getElementById('teamSelect');
  const $addMsg        = document.getElementById('addMsg');
  const $btnAdd        = document.getElementById('btnAdd');
  const $playerList    = document.getElementById('playerList');
  const $emptyMsg      = document.getElementById('emptyMsg');
  const $searchInput   = document.getElementById('searchInput');
  const $btnExport     = document.getElementById('btnExport');
  const $btnImport     = document.getElementById('btnImport');
  const $fileInput     = document.getElementById('fileInput');
  const $modalOverlay  = document.getElementById('modalOverlay');
  const $modalTitle    = document.getElementById('modalTitle');
  const $modalBody     = document.getElementById('modalBody');
  const $modalCancel   = document.getElementById('modalCancel');
  const $modalConfirm  = document.getElementById('modalConfirm');
  const $toastContainer = document.getElementById('toastContainer');

  /* ── Modal ─────────────────────────────────── */

  let modalResolve = null;

  function showModal(title, body, confirmText, isDanger) {
    return new Promise(resolve => {
      modalResolve = resolve;
      $modalTitle.textContent = title;
      $modalBody.textContent = body;
      $modalConfirm.textContent = confirmText;
      $modalConfirm.className = 'btn-modal btn-modal-confirm' + (isDanger ? '' : ' confirm-green');
      $modalOverlay.hidden = false;
      $modalConfirm.focus();
    });
  }

  function closeModal(result) {
    $modalOverlay.hidden = true;
    if (modalResolve) {
      modalResolve(result);
      modalResolve = null;
    }
  }

  $modalCancel.addEventListener('click', () => closeModal(false));
  $modalConfirm.addEventListener('click', () => closeModal(true));
  $modalOverlay.addEventListener('click', (e) => {
    if (e.target === $modalOverlay) closeModal(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$modalOverlay.hidden) closeModal(false);
  });

  /* ── Toast ─────────────────────────────────── */

  function showToast(message, type) {
    type = type || 'info';
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    toast.setAttribute('role', 'status');
    $toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3000);
  }

  /* ── Add player ────────────────────────────── */

  function addPlayer() {
    var name = $nameInput.value.trim();
    var team = $teamSelect.value;

    if (!name) {
      showMsg($addMsg, 'Escribe el nombre del jugador.', 'err');
      $nameInput.focus();
      return;
    }
    if (name.length < 2) {
      showMsg($addMsg, 'El nombre debe tener al menos 2 caracteres.', 'err');
      $nameInput.focus();
      return;
    }
    if (!team) {
      showMsg($addMsg, 'Selecciona un equipo.', 'err');
      $teamSelect.focus();
      return;
    }

    var exists = players.some(function (p) {
      return p.name.toLowerCase() === name.toLowerCase();
    });
    if (exists) {
      showMsg($addMsg, 'Ya existe un jugador con ese nombre.', 'err');
      return;
    }

    var newPlayer = {
      id: generateId(),
      name: name,
      team: team,
      paid: false,
    };

    players.push(newPlayer);
    savePlayers(players);

    $nameInput.value = '';
    $teamSelect.value = '';
    showMsg($addMsg, name + ' agregado al Equipo ' + team + '.', 'ok');
    showToast(name + ' agregado correctamente.', 'ok');

    renderList();
    updateStats();
    $nameInput.focus();
  }

  /* ── Delete player ─────────────────────────── */

  function deletePlayer(id) {
    var player = players.find(function (p) { return p.id === id; });
    if (!player) return;

    showModal(
      'Eliminar jugador',
      '¿Eliminar a "' + player.name + '"? Esta acción no se puede deshacer.',
      'Eliminar',
      true
    ).then(function (confirmed) {
      if (!confirmed) return;
      players = players.filter(function (p) { return p.id !== id; });
      savePlayers(players);
      showToast(player.name + ' eliminado.', 'err');
      renderList();
      updateStats();
    });
  }

  /* ── Toggle paid ───────────────────────────── */

  function togglePaid(id, checked) {
    var player = players.find(function (p) { return p.id === id; });
    if (!player) return;
    player.paid = checked;
    savePlayers(players);
    renderList();
    updateStats();
  }

  /* ── Edit player ───────────────────────────── */

  function editPlayer(id) {
    var player = players.find(function (p) { return p.id === id; });
    if (!player) return;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    overlay.innerHTML =
      '<div class="modal">' +
        '<h3 class="modal-title">Editar Jugador</h3>' +
        '<div class="edit-form">' +
          '<div class="input-group">' +
            '<label for="editName">Nombre</label>' +
            '<input type="text" id="editName" value="' + escapeAttr(player.name) + '" maxlength="40" />' +
          '</div>' +
          '<div class="input-group">' +
            '<label for="editTeam">Equipo</label>' +
            '<select id="editTeam">' +
              '<option value="A"' + (player.team === 'A' ? ' selected' : '') + '>Equipo A</option>' +
              '<option value="P"' + (player.team === 'P' ? ' selected' : '') + '>Equipo P</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-modal btn-modal-cancel" id="editCancel">Cancelar</button>' +
          '<button type="button" class="btn-modal btn-modal-confirm confirm-green" id="editSave">Guardar</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    var editName = document.getElementById('editName');
    editName.focus();
    editName.select();

    function closeEdit() {
      document.body.removeChild(overlay);
    }

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeEdit();
    });

    document.getElementById('editCancel').addEventListener('click', closeEdit);

    document.getElementById('editSave').addEventListener('click', function () {
      var newName = editName.value.trim();
      var newTeam = document.getElementById('editTeam').value;

      if (!newName || newName.length < 2) {
        editName.focus();
        return;
      }

      var duplicate = players.some(function (p) {
        return p.id !== id && p.name.toLowerCase() === newName.toLowerCase();
      });
      if (duplicate) {
        editName.focus();
        return;
      }

      player.name = newName;
      player.team = newTeam;
      savePlayers(players);
      closeEdit();
      showToast('Jugador actualizado.', 'ok');
      renderList();
      updateStats();
    });

    editName.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') document.getElementById('editSave').click();
      if (e.key === 'Escape') closeEdit();
    });
  }

  /* ── Filters ───────────────────────────────── */

  function filterPlayers(filter) {
    currentFilter = filter;

    document.querySelectorAll('.filter-btn').forEach(function (b) {
      var isActive = b.dataset.filter === filter;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    renderList();
  }

  function getFiltered() {
    var list = players;

    if (currentFilter === 'A') {
      list = list.filter(function (p) { return p.team === 'A'; });
    } else if (currentFilter === 'P') {
      list = list.filter(function (p) { return p.team === 'P'; });
    } else if (currentFilter === 'unpaid') {
      list = list.filter(function (p) { return !p.paid; });
    }

    if (searchQuery) {
      var q = searchQuery.toLowerCase();
      list = list.filter(function (p) {
        return p.name.toLowerCase().indexOf(q) !== -1;
      });
    }

    return list;
  }

  /* ── Render list ───────────────────────────── */

  function renderList() {
    var filtered = getFiltered();

    while ($playerList.firstChild) {
      $playerList.removeChild($playerList.firstChild);
    }

    if (filtered.length === 0) {
      $emptyMsg.style.display = 'block';
      return;
    }

    $emptyMsg.style.display = 'none';

    filtered.forEach(function (player) {
      var item = document.createElement('div');
      item.className = 'player-item' + (player.paid ? ' paid-row' : '');
      item.dataset.id = player.id;
      item.setAttribute('role', 'listitem');

      var badgeClass = player.team === 'A' ? 'badge-a' : 'badge-p';
      var teamLabel = player.team === 'A' ? 'Equipo A' : 'Equipo P';

      var badge = document.createElement('span');
      badge.className = 'team-badge ' + badgeClass;
      badge.textContent = teamLabel;

      var nameSpan = document.createElement('span');
      nameSpan.className = 'player-name';
      nameSpan.textContent = player.name;

      var actions = document.createElement('div');
      actions.className = 'player-actions';

      var payLabel = document.createElement('label');
      payLabel.className = 'pay-label' + (player.paid ? ' paid-text' : '');

      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = player.paid;
      checkbox.title = 'Marcar como pagado';
      checkbox.setAttribute('aria-label', 'Marcar ' + player.name + ' como pagado');
      checkbox.addEventListener('change', function () {
        togglePaid(player.id, this.checked);
      });

      var payText = document.createTextNode(player.paid ? 'Pago' : 'Sin pagar');

      payLabel.appendChild(checkbox);
      payLabel.appendChild(payText);

      var editBtn = document.createElement('button');
      editBtn.className = 'btn-icon';
      editBtn.title = 'Editar jugador';
      editBtn.setAttribute('aria-label', 'Editar ' + player.name);
      editBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
      editBtn.addEventListener('click', function () {
        editPlayer(player.id);
      });

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete';
      deleteBtn.title = 'Eliminar jugador';
      deleteBtn.setAttribute('aria-label', 'Eliminar ' + player.name);
      deleteBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
      deleteBtn.addEventListener('click', function () {
        deletePlayer(player.id);
      });

      actions.appendChild(payLabel);
      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(badge);
      item.appendChild(nameSpan);
      item.appendChild(actions);

      $playerList.appendChild(item);
    });
  }

  /* ── Stats ─────────────────────────────────── */

  function updateStats() {
    document.getElementById('statTotal').textContent = players.length;
    document.getElementById('statA').textContent = players.filter(function (p) { return p.team === 'A'; }).length;
    document.getElementById('statP').textContent = players.filter(function (p) { return p.team === 'P'; }).length;
    document.getElementById('statPaid').textContent = players.filter(function (p) { return p.paid; }).length;
  }

  /* ── Export / Import ───────────────────────── */

  function exportData() {
    if (players.length === 0) {
      showToast('No hay datos para exportar.', 'err');
      return;
    }

    var data = JSON.stringify(players, null, 2);
    var blob = new Blob([data], { type: 'application/json' });
    var url = URL.createObjectURL(blob);

    var a = document.createElement('a');
    a.href = url;
    a.download = 'panel-equipos-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();

    URL.revokeObjectURL(url);
    showToast('Datos exportados correctamente.', 'ok');
  }

  function importData() {
    $fileInput.click();
  }

  function handleImport(file) {
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function (e) {
      try {
        var imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) throw new Error();

        var valid = imported.every(function (p) {
          return p.name && p.team && typeof p.paid === 'boolean';
        });
        if (!valid) throw new Error();

        showModal(
          'Importar datos',
          'Se importarán ' + imported.length + ' jugadores. Los datos actuales se reemplazarán.',
          'Importar',
          true
        ).then(function (confirmed) {
          if (!confirmed) return;
          players = imported.map(function (p) {
            return {
              id: p.id || generateId(),
              name: p.name,
              team: p.team,
              paid: p.paid,
            };
          });
          savePlayers(players);
          renderList();
          updateStats();
          showToast(imported.length + ' jugadores importados.', 'ok');
        });
      } catch {
        showToast('Archivo no válido. Asegúrate de que sea un JSON exportado desde esta app.', 'err');
      }
    };
    reader.readAsText(file);
    $fileInput.value = '';
  }

  /* ── Helpers ───────────────────────────────── */

  function showMsg(el, text, type) {
    el.textContent = text;
    el.className = 'msg ' + type;
    setTimeout(function () {
      el.textContent = '';
      el.className = 'msg';
    }, 3500);
  }

  function escapeAttr(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /* ── Event listeners ───────────────────────── */

  $btnAdd.addEventListener('click', addPlayer);

  $nameInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') addPlayer();
  });

  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterPlayers(this.dataset.filter);
    });
  });

  $searchInput.addEventListener('input', function () {
    searchQuery = this.value.trim();
    renderList();
  });

  $btnExport.addEventListener('click', exportData);
  $btnImport.addEventListener('click', importData);
  $fileInput.addEventListener('change', function () {
    handleImport(this.files[0]);
  });

  /* ── Init ──────────────────────────────────── */

  renderList();
  updateStats();

})();
