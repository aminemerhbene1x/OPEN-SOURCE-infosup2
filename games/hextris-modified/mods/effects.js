/*  Hextris mods: effects.
 *  Everything flashy lives here and fires only on events: a clear (sparks, bloom, score popup, shake),
 *  a combo streak (hex shockwave), slow-mo (cyan vignette) and game over. Falling blocks stay crisp.
 *
 *  Sparks are plain canvas lines and circles (no shadowBlur per particle), so a big combo stays cheap.
 *  Screen shake moves the <canvas> element with a CSS transform, so the HUD stays perfectly still.
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('effects')) return;
	var H = HexMods;

	var parts = [], blooms = [], rings = [], pops = [], trauma = 0, shaking = false, last = 0, vignette, chip, lastBurst = 0;
	var calm = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

	function sc() { return w.settings ? w.settings.scale : 1; }
	function W() { return w.trueCanvas.width; }
	function Ht() { return w.trueCanvas.height; }
	function additive() { var t = H.themes && H.themes.current(); return !!(t && t.additive); }
	function rgba(color, a) {
		var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
		if (m) return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')';
		return color;
	}
	// Same maths as Block.draw, so effects land exactly on the blocks that cleared.
	function blockCenter(b) {
		var a = b.angle * Math.PI / 180, dist = b.distFromHex + b.height / 2;
		return { x: W() / 2 + Math.sin(a) * dist + (w.gdx || 0), y: Ht() / 2 - Math.cos(a) * dist + (w.gdy || 0) };
	}

	/* ---------- spawners ---------- */
	function burst(origins, color, n) {
		var s = sc();
		for (var i = 0; i < n; i++) {
			var o = origins[Math.floor(Math.random() * origins.length)], a = Math.random() * Math.PI * 2, sp = (110 + Math.random() * 330) * s;
			parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 0.45 + Math.random() * 0.5,
				size: (1.5 + Math.random() * 2.1) * Math.max(0.8, s), color: color });
		}
	}
	function bloom(x, y, r1, color, life) { blooms.push({ x: x, y: y, r0: 12 * sc(), r1: r1, age: 0, life: life || 0.42, color: color }); }
	function ring(r0, r1, color, life, lw) { rings.push({ x: W() / 2, y: Ht() / 2, r0: r0, r1: r1, age: 0, life: life || 0.55, color: color, lw: lw || 3 }); }
	function popup(x, y, text, color, mult) {
		var s = sc(), size = Math.min(54, 28 + mult * 5) * Math.max(0.75, s);
		x = Math.max(70, Math.min(W() - 70, x)); y = Math.max(50, y - 10 * s);
		for (var i = 0; i < pops.length; i++) if (Math.abs(pops[i].x - x) < 90 && Math.abs(pops[i].y - y) < 36 * s) y -= 38 * s;   // stagger overlaps
		pops.push({ x: x, y: y, text: text, color: color, size: size, age: 0, life: 1.15 });
	}
	function shake(amount) { trauma = Math.min(1, trauma + amount); }

	H.fx = { burst: burst, shake: shake, popup: popup,
		stats: function () {   // read-only snapshot, handy in the console
			return { sparks: parts.length, lastBurst: lastBurst, sparkColors: parts.map(function (p) { return p.color; }).filter(function (c, i, a) { return a.indexOf(c) === i; }),
				blooms: blooms.length, rings: rings.length, popups: pops.map(function (p) { return p.text; }), trauma: trauma };
		} };

	/* ---------- events ---------- */
	H.listen('clear', function (c) {
		var s = sc(), n = c.blocks.length, m = c.mult, pts = c.blocks.map(blockCenter), cx = 0, cy = 0;
		pts.forEach(function (p) { cx += p.x; cy += p.y; });
		cx /= pts.length; cy /= pts.length;
		lastBurst = Math.max(15, Math.min(25, 15 + 2 * (n - 3) + 2 * (m - 1)));            // always 15-25 sparks
		burst(pts, c.color, lastBurst);
		bloom(cx, cy, (60 + 10 * n + 14 * m) * s, c.color);
		if (m >= 2) {
			var fieldR = (w.settings.rows * w.settings.blockHeight) * (2 / Math.sqrt(3)) + w.settings.hexWidth;
			ring(w.settings.hexWidth, fieldR * 1.12, c.color, 0.5, 2 + Math.min(3, m - 1));
		}
		popup(cx, cy, '+' + c.points + (m > 1 ? ' x' + m + '!' : ''), c.color, m);
		shake(Math.min(0.75, 0.22 + 0.05 * (n - 3) + 0.16 * (m - 1)));                    // bigger clears and combos hit harder
	});

	H.listen('slowmo', function (e) {
		if (vignette) vignette.classList.toggle('on', e.on);
		if (!e.on) return;
		var s = sc(), r = Math.min(W(), Ht()) * 0.5;
		bloom(W() / 2, Ht() / 2, r * 0.9, '#00e5ff', 0.6);
		ring(w.settings.hexWidth, r, '#00e5ff', 0.7, 3);
		shake(0.3);
	});

	H.listen('gameover', function () {
		var t = H.themes && H.themes.current(), hot = (t && t.css.accent2) || '#e74c3c', origin = [{ x: W() / 2, y: Ht() / 2 }];
		(w.colors || []).forEach(function (c) { burst(origin, c, 6); });                   // 24 sparks, one family per colour
		bloom(W() / 2, Ht() / 2, Math.min(W(), Ht()) * 0.6, hot, 0.8);
		ring(w.settings.hexWidth, Math.min(W(), Ht()) * 0.55, hot, 0.7, 4);
		shake(1);
		if (vignette) vignette.classList.remove('on');
	});

	H.listen('init', function () {
		parts.length = blooms.length = rings.length = pops.length = 0;
		trauma = 0;
		var cv = d.getElementById('canvas'); if (cv) cv.style.transform = '';
	});

	/* ---------- per-frame step + draw ---------- */
	function frame() {
		var now = w.performance.now(), dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		if (w.gameState === -1) dt = 0;                                // paused: freeze everything
		var c = w.ctx, glow = additive(), i, p, k;

		// Screen shake: quadratic falloff, so small hits are barely there and big ones are clear.
		var cv = d.getElementById('canvas');
		if (trauma > 0.003) {
			var amp = 18 * Math.pow(trauma, 1.6) * (calm ? 0.25 : 1) * Math.min(1.2, 0.5 + sc());
			cv.style.transform = 'translate(' + ((Math.random() * 2 - 1) * amp).toFixed(2) + 'px,' + ((Math.random() * 2 - 1) * amp).toFixed(2) + 'px)';
			shaking = true;
			trauma = Math.max(0, trauma - dt * 1.3);
		} else if (shaking) { cv.style.transform = ''; shaking = false; trauma = 0; }

		c.save();
		c.globalCompositeOperation = glow ? 'lighter' : 'source-over';

		for (i = blooms.length - 1; i >= 0; i--) {                      // soft radial bloom
			k = blooms[i]; k.age += dt;
			if (k.age >= k.life) { blooms.splice(i, 1); continue; }
			var t = k.age / k.life, r = k.r0 + (k.r1 - k.r0) * (1 - Math.pow(1 - t, 3));
			var g = c.createRadialGradient(k.x, k.y, 0, k.x, k.y, r);
			g.addColorStop(0, rgba(k.color, (glow ? 0.5 : 0.28) * (1 - t))); g.addColorStop(1, rgba(k.color, 0));
			c.fillStyle = g; c.beginPath(); c.arc(k.x, k.y, r, 0, Math.PI * 2); c.fill();
		}

		c.lineJoin = 'round';
		for (i = rings.length - 1; i >= 0; i--) {                       // expanding hexagon shockwave
			k = rings[i]; k.age += dt;
			if (k.age >= k.life) { rings.splice(i, 1); continue; }
			var u = k.age / k.life, rr = k.r0 + (k.r1 - k.r0) * (1 - Math.pow(1 - u, 2.5));
			c.strokeStyle = rgba(k.color, 0.85 * (1 - u)); c.lineWidth = k.lw * Math.max(0.8, sc()) * (1 - u * 0.6);
			c.beginPath();
			for (var v = 0; v < 6; v++) { var ang = v * Math.PI / 3; c[v ? 'lineTo' : 'moveTo'](k.x + Math.cos(ang) * rr, k.y + Math.sin(ang) * rr); }
			c.closePath(); c.stroke();
		}

		c.lineCap = 'round';
		for (i = parts.length - 1; i >= 0; i--) {                       // sparks
			p = parts[i]; p.age += dt;
			if (p.age >= p.life) { parts.splice(i, 1); continue; }
			p.x += p.vx * dt; p.y += p.vy * dt;
			var drag = 1 - 2.6 * dt; p.vx *= drag; p.vy *= drag;
			var al = Math.pow(1 - p.age / p.life, 1.3);
			c.strokeStyle = rgba(p.color, al); c.lineWidth = p.size;     // streak
			c.beginPath(); c.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); c.lineTo(p.x, p.y); c.stroke();
			if (glow) { c.fillStyle = rgba(p.color, al * 0.28); c.beginPath(); c.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2); c.fill(); }
		}
		c.restore();

		c.save();                                                       // popups: normal blend, outlined so any colour reads
		c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
		for (i = pops.length - 1; i >= 0; i--) {
			k = pops[i]; k.age += dt;
			if (k.age >= k.life) { pops.splice(i, 1); continue; }
			var q = k.age / k.life, pop = q < 0.16 ? 0.45 + (q / 0.16) * 0.75 : (q < 0.3 ? 1.2 - ((q - 0.16) / 0.14) * 0.2 : 1);   // overshoot, then settle
			c.globalAlpha = q > 0.6 ? 1 - (q - 0.6) / 0.4 : 1;
			c.font = 'bold ' + (k.size * pop).toFixed(1) + 'px Exo, sans-serif';
			var py = k.y - 54 * sc() * (1 - Math.pow(1 - q, 2));
			c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.strokeText(k.text, k.x, py);
			if (glow) { c.shadowColor = k.color; c.shadowBlur = 16; }
			c.fillStyle = k.color; c.fillText(k.text, k.x, py);
		}
		c.restore();

		// Live combo chip in the corner HUD.
		if (chip) {
			var hex = w.MainHex, live = w.gameState === 1 && hex && hex.comboMultiplier > 1 && (hex.ct - hex.lastCombo) < w.settings.comboTime;
			if (live) {
				var frac = Math.max(0, 1 - (hex.ct - hex.lastCombo) / w.settings.comboTime), txt = 'x' + hex.comboMultiplier;
				if (chip.num.textContent !== txt) chip.num.textContent = txt;
				chip.bar.style.width = (Math.round(frac * 50) * 2) + '%';
			}
			if (chip.el.hidden === live) chip.el.hidden = !live;
		}
	}
	H.layer('front', frame);

	H.ui(function (hud) {
		vignette = d.createElement('div'); vignette.id = 'hm-vignette'; d.body.appendChild(vignette);
		var el = d.createElement('div'); el.className = 'hm-combo'; el.hidden = true;
		el.innerHTML = '<b></b><span>combo</span><i><u></u></i>';
		hud.bl.insertBefore(el, hud.tag.nextSibling);
		chip = { el: el, num: el.querySelector('b'), bar: el.querySelector('u') };
	});
})(window, document);
