/*  Hextris mods: live Mod Rules drawer.
 *  Three engine knobs a player can change mid-run, to feel what editing the game's logic is like:
 *    Fall speed   -> multiplies how fast blocks drop        (fallRate() in update.js)
 *    Spawn rate   -> multiplies how often blocks appear     (spawnRate() in wavegen.js)
 *    Reverse      -> flips left/right input, humans only    (humanRotate() in input.js)
 *  Touching any of them makes the run practice-only: its score is not written to the high-score list.
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('rules')) return;
	var H = HexMods, R = H.rules, sliders = {}, outs = {}, rev, btn, panel;

	function sync() {
		['fall', 'spawn'].forEach(function (k) {
			sliders[k].value = R[k];
			outs[k].textContent = '\u00d7' + R[k].toFixed(2);
		});
		rev.setAttribute('aria-checked', R.reverse ? 'true' : 'false');
		btn.classList.toggle('hm-dirty', H.rulesDirty());
	}
	function changed() { sync(); if (H.rulesDirty()) H.markPractice(); H.emit('rules', R); }

	H.resetRules = function () { R.fall = 1; R.spawn = 1; R.reverse = false; sync(); H.emit('rules', R); };

	H.ui(function (hud) {
		btn = d.createElement('button');
		btn.type = 'button'; btn.id = 'hm-rules-btn'; btn.className = 'hm-btn';
		btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'hm-rules');
		btn.innerHTML = '<span class="hm-lbl">Mod rules</span><svg class="hm-chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

		panel = d.createElement('div');
		panel.id = 'hm-rules'; panel.className = 'hm-panel'; panel.hidden = true;
		panel.innerHTML =
			'<p class="hm-panel-h">Change the engine while you play.</p>' +
			'<label class="hm-row"><span>Fall speed</span><output data-k="fall"></output><input type="range" data-k="fall" min="0.5" max="2" step="0.05"></label>' +
			'<label class="hm-row"><span>Spawn rate</span><output data-k="spawn"></output><input type="range" data-k="spawn" min="0.5" max="2" step="0.05"></label>' +
			'<div class="hm-row hm-switchrow"><span id="hm-rev-l">Reverse controls</span><button type="button" role="switch" class="hm-switch" aria-labelledby="hm-rev-l" aria-checked="false"><i></i></button></div>' +
			'<div class="hm-panel-f"><span>Changes make it a practice run.</span><button type="button" class="hm-link">Reset</button></div>';

		['fall', 'spawn'].forEach(function (k) {
			sliders[k] = panel.querySelector('input[data-k=' + k + ']'); outs[k] = panel.querySelector('output[data-k=' + k + ']');
			sliders[k].addEventListener('input', function () { R[k] = Math.round(parseFloat(sliders[k].value) * 100) / 100; changed(); });
		});
		rev = panel.querySelector('.hm-switch');
		rev.addEventListener('click', function (e) { R.reverse = !R.reverse; changed(); if (e.detail > 0) rev.blur(); });
		panel.querySelector('.hm-link').addEventListener('click', function (e) { H.resetRules(); if (e.detail > 0) e.target.blur(); });

		btn.addEventListener('click', function (e) {
			var open = panel.hidden;
			panel.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			if (e.detail > 0) btn.blur();
		});
		hud.tr.appendChild(btn); hud.tr.appendChild(panel);
		sync();
	});
})(window, document);
