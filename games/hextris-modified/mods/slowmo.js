/*  Hextris mods: slow-mo power-up.
 *  Energy fills 5% per cleared block (a full bar is about 20 blocks). At 100%, Space or the HUD button
 *  slows FALLING blocks by 55% for 4 seconds. Only falling is scaled (see fallRate() in update.js),
 *  so spawning, rotation and the combo timer keep running at normal speed.
 *  While slow-mo runs the bar drains as a countdown; clears made meanwhile are banked for afterwards.
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('slowmo')) return;
	var H = HexMods, GAIN = 5, DURATION = 4000;
	var S = H.slowmo = { energy: 0, bank: 0, active: false, remaining: 0, duration: DURATION };
	var btn, fill, name, lastShown = -1, lastMode = '', last = 0;

	function ready() { return !S.active && S.energy >= 100; }

	S.trigger = function () {
		if (w.gameState !== 1 || S.active) return false;
		if (!ready()) {
			H.emit('slowmo-denied');
			if (btn) { btn.classList.remove('hm-nope'); void btn.offsetWidth; btn.classList.add('hm-nope'); }
			return false;
		}
		S.active = true; S.remaining = DURATION; S.bank = 0; H.slow = true;
		H.emit('slowmo', { on: true });
		return true;
	};

	function stop() {
		if (!S.active) return;
		S.active = false; H.slow = false;
		S.energy = Math.min(100, S.bank); S.bank = 0;
		H.emit('slowmo', { on: false });
	}

	H.listen('blockDestroyed', function () {
		if (w.gameState !== 1) return;
		if (S.active) S.bank = Math.min(100, S.bank + GAIN); else S.energy = Math.min(100, S.energy + GAIN);
	});
	H.listen('gameover', stop);
	H.listen('init', function () { if (S.active) { S.active = false; H.slow = false; H.emit('slowmo', { on: false }); } S.energy = 0; S.bank = 0; });

	H.layer('front', function () {
		var now = w.performance.now(), dt = Math.min(100, now - last);   // clamp so a hidden tab can't burn the timer
		last = now;
		if (S.active && w.gameState === 1) {                            // counts game time: paused = frozen
			S.remaining -= dt;
			if (S.remaining <= 0) stop();
		}
		if (!btn) return;
		var pct = S.active ? Math.max(0, S.remaining / DURATION * 100) : S.energy;
		var q = Math.round(pct * 2) / 2, mode = S.active ? 'active' : (ready() ? 'ready' : 'charging');
		if (q !== lastShown) { fill.style.width = q + '%'; lastShown = q; }
		if (mode !== lastMode) {
			lastMode = mode; btn.setAttribute('data-s', mode);
			name.textContent = mode === 'active' ? 'Slow-mo on' : (mode === 'ready' ? 'Slow-mo ready' : 'Slow-mo');
		}
	});

	H.ui(function (hud) {
		btn = d.createElement('button');
		btn.type = 'button'; btn.id = 'hm-slow'; btn.className = 'hm-slow';
		btn.title = 'Fills as you clear blocks. When full, slows falling blocks for 4 seconds.';
		btn.innerHTML = '<span class="hm-sl-top"><span class="hm-sl-name">Slow-mo</span><kbd>Space</kbd></span><span class="hm-bar"><i></i></span>';
		name = btn.querySelector('.hm-sl-name'); fill = btn.querySelector('.hm-bar i');
		btn.addEventListener('click', function (e) { S.trigger(); if (e.detail > 0) btn.blur(); });
		hud.bl.appendChild(btn);
	});
})(window, document);
