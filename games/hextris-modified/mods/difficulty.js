/*  Hextris mods: difficulty modes.
 *  A three-way selector on the start overlay. A mode is just three numbers (see DIFFS in core.js):
 *  spawn rate, fall speed and score multiplier. Classic is 1 / 1 / 1, the original game.
 *  Spawn and fall go through spawnRate() in wavegen.js and fallRate() in update.js; score through consolidateBlocks().
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('difficulty')) return;
	var H = HexMods, ORDER = ['chill', 'classic', 'hyper'], el, note, btns = {}, lastTop = -1, lastShown = null;

	var saved = H.pref('difficulty');
	if (H.diffs[saved]) H.difficulty = saved;

	function select(id) {
		H.difficulty = id; H.pref('difficulty', id);
		ORDER.forEach(function (k) { btns[k].setAttribute('aria-checked', k === id ? 'true' : 'false'); });
		note.textContent = H.diffs[id].note;
		H.emit('difficulty', id);
	}

	H.ui(function (hud) {
		el = d.createElement('div');
		el.className = 'hm-diff'; el.hidden = true;
		el.innerHTML = '<div class="hm-seg" role="radiogroup" aria-label="Difficulty"></div><div class="hm-diff-note"></div>';
		var seg = el.firstChild; note = el.lastChild;
		ORDER.forEach(function (id) {
			var b = d.createElement('button');
			b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = H.diffs[id].label;
			b.addEventListener('click', function (e) { select(id); if (e.detail > 0) b.blur(); });
			seg.appendChild(b); btns[id] = b;
		});
		hud.root.appendChild(el);
		select(H.difficulty);
	});

	// Only on the start overlay, tucked under the canvas-drawn "Play!" label.
	H.layer('front', function () {
		if (!el) return;
		var show = w.gameState === 0;
		if (show !== lastShown) { el.hidden = !show; lastShown = show; }
		if (!show) return;
		var top = Math.round(w.trueCanvas.height / 2 + 100 * w.settings.scale + 62);
		if (top !== lastTop) { el.style.top = top + 'px'; lastTop = top; }
	});
})(window, document);
