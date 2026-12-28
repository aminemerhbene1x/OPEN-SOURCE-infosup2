/*  Hextris mods: themes.
 *  Three palettes (Cyber Neon is the default), switched live from the HUD.
 *
 *  How a switch works: every block carries its colour as a hex string, and the game compares those
 *  strings to match blocks. So we think in colour SLOTS (0-3). Switching theme replaces the shared
 *  colour tables, then walks every falling and settled block and moves it to the same slot in the
 *  new palette. Matching, saved games and the combo timer line keep working mid-run.
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('themes')) return;
	var H = HexMods;

	function hex2rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
	function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
	function rgbStr(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }

	function grid(c, W, Ht, step, color) {
		c.strokeStyle = color; c.lineWidth = 1; c.beginPath();
		for (var x = (W / 2) % step; x < W; x += step) { c.moveTo(Math.round(x) + 0.5, 0); c.lineTo(Math.round(x) + 0.5, Ht); }
		for (var y = (Ht / 2) % step; y < Ht; y += step) { c.moveTo(0, Math.round(y) + 0.5); c.lineTo(W, Math.round(y) + 0.5); }
		c.stroke();
	}

	var THEMES = [
		{
			id: 'neon', name: 'Cyber Neon', additive: true,
			colors: ['#00e5ff', '#ff2bd6', '#9dff2e', '#ffb300'],          // cyan, magenta, lime, amber
			bg: '#07090F', field: 'rgba(16,25,45,0.9)', fieldStart: 'rgba(16,25,45,0.9)',
			ink: '#d8f7ff', center: [30, 46, 82], stroke: 'rgba(7,9,15,0.9)',
			css: { accent: '#00e5ff', accent2: '#ff2bd6', onAccent: '#07090F', panel: '#0a1020', line: '#13808f', text: '#d8f7ff', dim: '#7fa6b5' },
			back: function (c, W, Ht) {
				c.fillStyle = '#07090F'; c.fillRect(0, 0, W, Ht);
				var g = c.createRadialGradient(W / 2, Ht / 2, 0, W / 2, Ht / 2, Math.max(W, Ht) * 0.62);
				g.addColorStop(0, 'rgba(0,229,255,0.09)'); g.addColorStop(1, 'rgba(0,229,255,0)');
				c.fillStyle = g; c.fillRect(0, 0, W, Ht);
				grid(c, W, Ht, Math.max(24, 44 * w.settings.scale), 'rgba(0,229,255,0.07)');
			}
		},
		{
			id: 'synth', name: 'Synthwave Sunset', additive: true,
			colors: ['#ff4fa3', '#ff9a3c', '#ffe45e', '#8f6bff'],          // hot pink, orange, gold, violet
			bg: '#1a0b2e', field: 'rgba(48,17,80,0.9)', fieldStart: 'rgba(48,17,80,0.9)',
			ink: '#ffe3f4', center: [96, 40, 132], stroke: 'rgba(26,11,46,0.9)',
			css: { accent: '#ff4fa3', accent2: '#ffe45e', onAccent: '#1a0b2e', panel: '#1f0d38', line: '#a02f6c', text: '#ffe3f4', dim: '#c79ad6' },
			back: function (c, W, Ht) {
				var g = c.createLinearGradient(0, 0, 0, Ht);
				g.addColorStop(0, '#12062b'); g.addColorStop(0.6, '#2a0b4d'); g.addColorStop(1, '#5b1566');
				c.fillStyle = g; c.fillRect(0, 0, W, Ht);
				var r = Math.min(W, Ht) * 0.36, sun = c.createLinearGradient(0, Ht / 2 - r, 0, Ht / 2 + r);
				sun.addColorStop(0, 'rgba(255,228,94,0.34)'); sun.addColorStop(0.55, 'rgba(255,79,163,0.28)'); sun.addColorStop(1, 'rgba(143,107,255,0.14)');
				c.fillStyle = sun; c.beginPath(); c.arc(W / 2, Ht / 2, r, 0, Math.PI * 2); c.fill();
				grid(c, W, Ht, Math.max(24, 48 * w.settings.scale), 'rgba(255,79,163,0.08)');
			}
		},
		{
			id: 'classic', name: 'Classic Hextris', additive: false,
			colors: ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71'],
			tints: ['rgb(241,163,155)', 'rgb(246,223,133)', 'rgb(151,201,235)', 'rgb(150,227,183)'],
			bg: '#ecf0f1', field: '#bdc3c7', fieldStart: 'rgb(220, 223, 225)',
			ink: '#2c3e50', center: [44, 62, 80], stroke: null,
			css: { accent: '#3498db', accent2: '#e74c3c', onAccent: '#ffffff', panel: '#ffffff', line: '#bdc3c7', text: '#2c3e50', dim: '#7f8c8d' }
		}
	];

	var cur = 0, btn, sw, label;

	function slotOf(color) {
		if (typeof color !== 'string') return -1;
		var c = color.toLowerCase();
		for (var i = 0; i < THEMES.length; i++) { var s = THEMES[i].colors.indexOf(c); if (s > -1) return s; }
		return -1;
	}

	function apply(i) {
		var t = THEMES[i], bg = hex2rgb(t.bg);
		cur = i;

		// 1. Swap the shared colour tables the game reads every frame.
		w.colors = t.colors.slice();
		w.hexColorsToTintedColors = {}; w.rgbColorsToTintedColors = {}; w.rgbToHex = {};
		t.colors.forEach(function (hex, k) {
			var rgb = hex2rgb(hex), key = rgbStr(rgb).replace(/ /g, '');
			var tint = t.tints ? t.tints[k] : rgbStr(mix(rgb, bg, 0.55));    // start screen shows blocks dimmed
			w.hexColorsToTintedColors[hex] = tint; w.rgbColorsToTintedColors[key] = tint; w.rgbToHex[key] = hex;
		});

		// 2. Hook variables the render code reads.
		w.hexagonBackgroundColor = t.bg; w.hexagonBackgroundColorClear = t.bg;
		w.uiInk = t.ink; w.fieldColor = t.field; w.fieldColorStart = t.fieldStart; w.blockStroke = t.stroke;

		// 3. Move every live block to the same slot in the new palette.
		if (w.MainHex) {
			var recolor = function (b) { var s = slotOf(b.color); if (s > -1) b.color = t.colors[s]; };
			MainHex.fillColor = t.center.slice();
			(w.blocks || []).forEach(recolor);
			MainHex.blocks.forEach(function (lane) { lane.forEach(recolor); });
			var ls = slotOf(MainHex.lastColorScored); if (ls > -1) MainHex.lastColorScored = t.colors[ls];
		}

		// 4. Page chrome and HUD.
		var root = d.documentElement;
		Object.keys(t.css).forEach(function (k) { root.style.setProperty('--hm-' + k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }), t.css[k]); });
		root.setAttribute('data-hm-theme', t.id);
		if (d.body) d.body.style.backgroundColor = t.bg;
		var cv = d.getElementById('canvas'); if (cv) cv.style.backgroundColor = t.bg;
		if (btn) {
			for (var k = 0; k < 4; k++) sw[k].style.background = t.colors[k];
			label.textContent = t.name;
			btn.title = 'Theme: ' + t.name + '. Click for the next one.';
		}
		H.pref('theme', t.id);
		H.emit('theme', t);
	}

	H.themes = {
		list: THEMES,
		index: function () { return cur; },
		current: function () { return THEMES[cur]; },
		set: function (i) { apply((i + THEMES.length) % THEMES.length); },
		next: function () { apply((cur + 1) % THEMES.length); }
	};

	// First paint: use the saved theme, otherwise Cyber Neon.
	var saved = H.pref('theme'), start = 0;
	THEMES.forEach(function (t, i) { if (t.id === saved) start = i; });
	cur = start;
	H.listen('initialize', function () { apply(cur); });   // initialize() resets the colour tables
	H.listen('init', function () { apply(cur); });          // a new or restored run: re-theme its blocks

	H.layer('back', function () {
		var t = THEMES[cur];
		if (t.back) t.back(w.ctx, w.trueCanvas.width, w.trueCanvas.height);
	});

	H.ui(function (hud) {
		btn = d.createElement('button');
		btn.type = 'button'; btn.id = 'hm-theme'; btn.className = 'hm-btn';
		btn.innerHTML = '<span class="hm-sw"><i></i><i></i><i></i><i></i></span><span class="hm-lbl"></span>';
		sw = btn.querySelectorAll('.hm-sw i'); label = btn.querySelector('.hm-lbl');
		btn.addEventListener('click', function (e) { H.themes.next(); if (e.detail > 0) btn.blur(); });
		hud.tr.appendChild(btn);
		apply(cur);
	});
})(window, document);
