/*  Hextris mods: auto-pilot.
 *  A small bot that reads the live game state (MainHex.blocks, the falling `blocks`, MainHex.position)
 *  and turns the hexagon with the same MainHex.rotate() the keyboard uses. It never touches matching,
 *  collision or scoring, so it can only play the game, not change it.
 *
 *  Each tick it looks at the next few falling blocks and, for each of the 6 possible hexagon positions,
 *  simulates where they would land and scores the result: clears score big, same-colour neighbours earn
 *  partial credit, tall stacks and near-overflow are penalised. Then it steps one notch toward the best position.
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('autopilot')) return;
	var H = HexMods, lastStep = 0, btn;
	// Tunable live from the console, e.g. HexMods.autopilot.stepMs = 80
	var A = H.autopilot = { on: false, stepMs: 100, weights: [1, 0.7, 0.5, 0.35] };

	A.set = function (on) {
		A.on = H.auto = !!on;
		if (A.on) H.markPractice();                      // assisted runs never reach the high-score list
		if (btn) { btn.setAttribute('aria-pressed', A.on ? 'true' : 'false'); btn.classList.toggle('hm-on', A.on); }
		H.emit('autopilot', A.on);
	};
	A.toggle = function () { A.set(!A.on); };

	// Settled blocks as colour columns, ignoring blocks already fading out.
	function snapshot(hex) {
		return hex.blocks.map(function (lane) { return lane.filter(function (b) { return !b.deleted; }).map(function (b) { return b.color; }); });
	}
	// Same 4-neighbour flood fill the game uses (lane +-1 wraps around, index +-1 is up/down the stack).
	function cluster(st, lane, idx) {
		var color = st[lane][idx], seen = {}, stack = [[lane, idx]], out = [];
		seen[lane + ',' + idx] = 1;
		while (stack.length) {
			var c = stack.pop(); out.push(c);
			[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dl) {
				var l = (c[0] + dl[0] + 6) % 6, i = c[1] + dl[1], key = l + ',' + i;
				if (i >= 0 && st[l][i] === color && !seen[key]) { seen[key] = 1; stack.push([l, i]); }
			});
		}
		return out;
	}
	// Drop one block on a lane of the simulated board; return how good that was.
	function place(st, lane, color, rows) {
		var h = st[lane].length, val = 0;
		st[lane].push(color);
		var cl = cluster(st, lane, h);
		if (cl.length >= 3) {
			cl.sort(function (a, b) { return b[1] - a[1]; }).forEach(function (c) { st[c[0]].splice(c[1], 1); });
			return cl.length * cl.length * 4 + 8;
		}
		val += (cl.length - 1) * 5 - (h + 1) * 1.5;      // joins same-colour blocks, prefers short stacks
		if (h + 1 > rows) val -= 500; else if (h + 1 >= rows - 1) val -= 40;   // game-over lane
		return val;
	}
	// Best hexagon position (0-5) for the next falling blocks.
	A.choose = function (hex, falling) {
		var base = snapshot(hex), rows = w.settings.rows, K = Math.min(A.weights.length, falling.length), best = null;
		for (var p = 0; p < 6; p++) {
			var st = base.map(function (l) { return l.slice(); }), total = 0;
			for (var k = 0; k < K; k++) {
				var b = falling[k];
				total += A.weights[k] * place(st, (6 - b.fallingLane + p) % 6, b.color, rows);   // same lane maths as Hex.doesBlockCollide
			}
			total -= Math.min((p - hex.position + 6) % 6, (hex.position - p + 6) % 6) * 0.4;  // small cost per notch
			if (p === hex.position) total += 0.3;                                              // stay put on ties
			if (!best || total > best.total) best = { p: p, total: total };
		}
		return best.p;
	};

	H.layer('front', function () {
		if (!A.on || w.gameState !== 1 || !w.MainHex || w.MainHex.delay) return;
		var now = w.performance.now();
		if (now - lastStep < A.stepMs) return;           // Hex.rotate() ignores calls closer than 75ms anyway
		lastStep = now;
		var falling = (w.blocks || []).filter(function (b) { return !b.settled && !b.removed; })
			.sort(function (a, b) { return a.distFromHex - b.distFromHex; });
		if (!falling.length) return;
		var diff = (A.choose(w.MainHex, falling) - w.MainHex.position + 6) % 6;
		if (diff) w.MainHex.rotate(diff <= 3 ? 1 : -1); // rotate() directly: Reverse Controls only affects humans
	});

	H.ui(function (hud) {
		btn = d.createElement('button');
		btn.type = 'button'; btn.id = 'hm-auto'; btn.className = 'hm-btn';
		btn.setAttribute('aria-pressed', 'false');
		btn.title = 'Let a bot read the board and rotate for you. Makes the run practice-only.';
		btn.innerHTML = '<span class="hm-dot" aria-hidden="true"></span><span class="hm-lbl">Auto-pilot</span>';
		btn.addEventListener('click', function (e) { A.toggle(); if (e.detail > 0) btn.blur(); });
		hud.tr.appendChild(btn);
	});
})(window, document);
