/*  Hextris mods: iframe-safe keyboard handling.
 *  Arrow keys, Space, Page Up/Down and Home/End scroll the parent page when the game is embedded.
 *  We cancel their default action on the way in (capture phase) so the game still receives them.
 */
(function (w, d) {
	'use strict';
	if (!HexMods.on('embed')) return;

	var SCROLL_KEYS = { ' ': 1, 'Spacebar': 1, 'ArrowUp': 1, 'ArrowDown': 1, 'ArrowLeft': 1, 'ArrowRight': 1,
		'PageUp': 1, 'PageDown': 1, 'Home': 1, 'End': 1 };

	function guard(e) {
		if (!SCROLL_KEYS[e.key]) return;
		var t = e.target;
		// Keep native behaviour where it is the point: sliders use arrows, HUD buttons use Space to click.
		if (t && t.type === 'range' && /^Arrow/.test(e.key)) return;
		if (t && t.tagName === 'BUTTON' && t.closest && t.closest('.hm-ui') && (e.key === ' ' || e.key === 'Spacebar')) return;
		e.preventDefault();
	}
	w.addEventListener('keydown', guard, true);
	w.addEventListener('keyup', guard, true);

	// Keys only reach an iframe that has focus. Claim it on load, on any pointer press,
	// and when the embedding page asks:  iframe.contentWindow.postMessage('hextris:focus', '*')
	function claim() { try { w.focus(); } catch (e) { /* cross-origin quirks: ignore */ } }
	w.addEventListener('load', claim);
	d.addEventListener('mousedown', claim, true);
	d.addEventListener('touchstart', claim, true);
	w.addEventListener('message', function (e) { if (e.data === 'hextris:focus') claim(); });
})(window, document);
