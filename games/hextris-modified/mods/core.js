/*  Hextris mods: core hub.  GPLv3, see ../LICENSE.md.
 *  Loaded BEFORE the game scripts. Every other file in mods/ plugs into this one,
 *  and the game files only call it through short hooks marked [HEXMODS].
 *
 *  Switch features off from the URL:  ?mods=off   or   ?off=themes,effects,slowmo,difficulty,rules,autopilot,embed
 */
(function (w, d) {
	'use strict';

	var qs = w.location.search, off = {};
	var allOff = /[?&]mods=off(&|$)/.test(qs);
	((qs.match(/[?&]off=([^&]*)/) || ['', ''])[1]).split(',').forEach(function (n) { if (n) off[n] = true; });

	// Difficulty presets. Classic is the untouched original balance.
	var DIFFS = {
		chill:   { label: 'Chill',   spawn: 0.8, fall: 0.82, score: 0.8, note: 'Slower drops and spawns. Score x0.8.' },
		classic: { label: 'Classic', spawn: 1,   fall: 1,    score: 1,   note: 'The original balance. Score x1.' },
		hyper:   { label: 'Hyper',   spawn: 1.3, fall: 1.22, score: 1.5, note: 'Faster drops and spawns. Score x1.5.' }
	};

	var handlers = {}, layers = { back: [], front: [] };
	var prefs = {}, PREF_KEY = 'hexmods.v1';
	try { prefs = JSON.parse(w.localStorage.getItem(PREF_KEY)) || {}; } catch (e) { prefs = {}; }

	var H = w.HexMods = {
		SLOW: 0.45,                       // slow-mo leaves 45% of fall speed (a 55% cut)
		diffs: DIFFS,
		difficulty: 'classic',            // set by difficulty.js
		rules: { fall: 1, spawn: 1, reverse: false },   // edited by rules.js
		slow: false,                      // slow-mo active (slowmo.js)
		auto: false,                      // autopilot on (autopilot.js)
		practice: false,                  // run is assisted/tweaked: its score is not saved

		on: function (name) { return !allOff && !off[name]; },

		listen: function (ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); },
		emit: function (ev, data) {
			var a = handlers[ev];
			if (!a) return;
			for (var i = 0; i < a.length; i++) {
				try { a[i](data); } catch (e) { w.console && console.error('[HexMods] "' + ev + '" handler failed:', e); }
			}
		},

		// Per-frame drawing: 'back' runs right after the board is cleared, 'front' after blocks and text.
		// A layer that throws is dropped so a mod bug can never freeze the game loop.
		layer: function (name, fn) { layers[name].push(fn); },
		draw: function (name) {
			var a = layers[name];
			for (var i = 0; i < a.length; i++) {
				try { a[i](); } catch (e) { w.console && console.error('[HexMods] "' + name + '" layer disabled:', e); a.splice(i--, 1); }
			}
		},

		pref: function (k, v) {
			if (v === undefined) return prefs[k];
			prefs[k] = v;
			try { w.localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* storage blocked: fine */ }
		},

		// Stacked multipliers: difficulty -> Mod Rules -> slow-mo (fall speed only).
		fall: function () { return (H.on('difficulty') ? DIFFS[H.difficulty].fall : 1) * H.rules.fall * (H.slow ? H.SLOW : 1); },
		spawn: function () { return (H.on('difficulty') ? DIFFS[H.difficulty].spawn : 1) * H.rules.spawn; },
		score: function (pts) { return H.on('difficulty') ? Math.max(1, Math.round(pts * DIFFS[H.difficulty].score)) : pts; },
		reverse: function () { return !!H.rules.reverse; },

		rulesDirty: function () { var r = H.rules; return r.fall !== 1 || r.spawn !== 1 || r.reverse; },
		markPractice: function () { if (!H.practice) { H.practice = true; H.emit('practice'); } }
	};

	// A new run starts clean unless autopilot or custom rules are already switched on.
	H.listen('init', function () {
		var p = !!(H.auto || H.rulesDirty());
		if (p !== H.practice) { H.practice = p; H.emit('practice'); }
	});

	/* ---------- HUD root: every mod adds its own piece with HexMods.ui(fn) ---------- */
	var hud = null, pending = [], lastState;

	H.ui = function (fn) { if (hud) fn(hud); else pending.push(fn); };

	function buildHud() {
		var root = d.createElement('div');
		root.id = 'hm-hud';
		root.className = 'hm-ui';
		root.innerHTML = '<div class="hm-tr"></div><div class="hm-bl"><div class="hm-practice" id="hm-practice" hidden>Practice run: score won\u2019t be saved</div></div>';
		d.body.appendChild(root);
		hud = { root: root, tr: root.querySelector('.hm-tr'), bl: root.querySelector('.hm-bl'), tag: root.querySelector('#hm-practice') };

		// HUD clicks must not rotate the hexagon (the game rotates on any body mousedown/touchstart).
		['mousedown', 'touchstart'].forEach(function (ev) {
			root.addEventListener(ev, function (e) { e.stopPropagation(); }, false);
		});
		// Enter/Space on a focused HUD button must not reach the game (Enter restarts, Space is slow-mo).
		root.addEventListener('keydown', function (e) {
			var t = e.target;
			if (t.type === 'range' && /^Arrow/.test(e.key)) return e.stopPropagation();
			if (t.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) e.stopPropagation();
		}, false);

		// One line on the game-over screen, so a practice run explains why it isn't in the high-score list.
		var cs = d.getElementById('cScore'), note = d.createElement('div');
		note.id = 'hm-gonote'; note.hidden = true; note.textContent = 'Practice run: not saved to high scores';
		if (cs) cs.parentNode.insertBefore(note, cs.nextSibling);

		H.listen('practice', function () { hud.tag.hidden = !H.practice; note.hidden = !H.practice; });
		pending.splice(0).forEach(function (fn) { fn(hud); });
	}

	H.layer('front', function () {
		if (hud && w.gameState !== lastState) { lastState = w.gameState; hud.root.setAttribute('data-state', lastState); }
	});

	if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', buildHud); else buildHud();
})(window, document);
