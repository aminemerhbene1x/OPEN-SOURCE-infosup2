/* ==========================================================================
   i18n.js: English / French / Arabic for the showcase, swapped in place.
   Markup hooks:
     data-i18n="key"                 textContent
     data-i18n-html="key"            innerHTML (our own strings only)
     data-i18n-attr="attr:key;..."   attributes (aria-label, content, ...)
     data-i18n-pro / data-i18n-open  the two editions of a matchup swap
   API: window.I18N = { lang, t(key), setLang(code) }; fires 'langchange' on document.
   ========================================================================== */
(() => {
  'use strict';
  const LANGS = ['en', 'fr', 'ar'];
  const HEX = '<a class="text-cy underline" href="https://github.com/Hextris/hextris" target="_blank" rel="noopener">Hextris/hextris</a>';

  const D = {
    en: {
      'meta.title': 'Open source: the blueprint, not the rent',
      'meta.desc': 'A scrollytelling proof that open code can be inspected, forked and upgraded by anyone.',
      'lang.aria': 'Language',
      'nav.aria': 'Quick jump', 'nav.comparisons': 'Comparisons', 'nav.fork': 'Live Game Fork', 'nav.built': 'How It’s Built',
      'nav.comparisons.s': 'Compare', 'nav.fork.s': 'The Fork', 'nav.built.s': 'The Build',
      'hero.aria': 'Locked versus open software',
      'hero.capA': 'Locked: a proprietary black box', 'hero.capB': 'Open: readable, forkable, yours',
      'hero.h1a': 'Closed software rents you tools.', 'hero.h1b': 'Open source hands you the blueprint.',
      'hero.lead': 'Proprietary apps charge monthly rent and hide the walls. Open code can be read, forked and upgraded by anyone. Scroll to watch the lock come off.',
      'hero.scroll': 'scroll ↓', 'hero.fee': '$22.99/mo', 'hero.in3': 'in 3 yrs', 'hero.free': '$0 / Yours Forever',
      'hero.stage': 'A locked black box opens into exposed modules with fork branches',
      'ch2': 'Chapter 2', 'ch3': 'Chapter 3', 'ch4': 'Chapter 4',
      'cmp.title': 'Same craft. Different deal.',
      'cmp.lead': 'Flip each switch to swap the proprietary experience for its open-source counterpart. Cost is 36 months at the $22.99 list price; the other bars are editorial ratings, not benchmarks.',
      'vs': 'vs', 'seg.aria': 'Choose edition', 'seg.pro': 'Proprietary', 'seg.open': 'Open Source',
      'ps.chip.pro': 'Photoshop, cloud-tethered, $22.99/mo', 'ps.chip.open': 'PhotoCraft, Rust, local + WebAssembly',
      'ps.l1': 'Background', 'ps.l1.pro': 'synced to the cloud', 'ps.l1.open': 'on your disk',
      'ps.l2': 'Subject mask', 'ps.l2.pro': 'closed format', 'ps.l2.open': 'open format',
      'ps.l3': 'Filters and plugins', 'ps.l3.pro': 'vendor-approved', 'ps.l3.open': 'fork them',
      'ps.l4': 'Export', 'ps.l4.pro': 'license check', 'ps.l4.open': 'no strings',
      'ps.desc.pro': 'A closed binary: you can run it, never read it, and the meter runs every month.',
      'ps.desc.open': 'A clean-room Rust core you can read, build and extend, locally or in a browser tab via WebAssembly.',
      'row.cost': 'Cost over 3 years', 'row.own': 'Ownership', 'row.ext': 'Extensibility', 'row.trans': 'Transparency',
      'ps.gh': 'Explore PhotoCraft on GitHub', 'ps.demo': 'Launch WebAssembly Demo',
      'ae.chip.pro': 'After Effects, closed plugins, $22.99/mo', 'ae.chip.open': 'EffectCraft, Rust compositor, open plugins',
      'ae.t1': 'titles', 'ae.t2': 'shapes', 'ae.t3': 'effects', 'ae.t4': 'footage',
      'ae.render.pro': 'Render: 1 thread. Plugins: vendor-only.', 'ae.render.open': 'Render: all cores and GPU. Plugins: open API.',
      'ae.desc.pro': 'Legacy single-threaded bottlenecks and closed plugins, billed monthly.',
      'ae.desc.open': 'A Rust compositor built for modern hardware, with a workflow you can inspect end to end.',
      'ae.gh': 'Explore EffectCraft on GitHub',
      'ch3.title': 'Fork it. Upgrade it. Play it.',
      'ch3.lead': 'One open codebase, two builds. Switch tabs and play both. The fork exists because the license allows it.',
      'game.aria': 'Game version', 'game.orig': 'Original Hextris', 'game.fork': 'AI-Modified Fork',
      'badge.orig': 'Upstream, GPLv3', 'badge.mod': 'AI fork, neon + slow-mo',
      'setup.title': 'Game files not found yet', 'setup.expects': 'This tab expects',
      'setup.help': 'Clone <code>github.com/Hextris/hextris</code>, copy its files into that folder so <code>index.html</code> sits directly inside, then refresh. Put the AI fork in <code>./games/hextris-modified/</code>.',
      'btn.restart': 'Restart Game', 'btn.focus': 'Focus Keyboard', 'btn.full': 'Fullscreen',
      'game.hint': 'Click the game or press Focus Keyboard, then use ← → to rotate. The page won’t scroll while you play.',
      'up.orig': 'What upstream ships', 'up.mod': 'What the fork upgrades',
      'up.credit': `Credit: ${HEX}, licensed <b>GPLv3</b>. That license lets anyone run, study, modify and redistribute the code, as long as the fork stays GPLv3 and its source stays open. That’s what makes this upgrade legal.`,
      'up.p1': 'Visual overhaul', 'up.p2': 'New gameplay mechanics',
      'up.theme': 'Theme', 'up.theme.o': 'One flat, classic palette', 'up.theme.m': 'Neon / Cyberpunk theme switcher',
      'up.clears': 'Clears', 'up.clears.o': 'Blocks simply vanish', 'up.clears.m': 'Canvas particle bursts on every clear',
      'up.impact': 'Impact', 'up.impact.o': 'No hit feedback', 'up.impact.m': 'Screen shake on heavy clears',
      'up.slow': 'Slow-motion', 'up.slow.o': 'Speed only ever climbs', 'up.slow.m': 'Spacebar slow-mo with a recharge meter',
      'up.combo': 'Combos', 'up.combo.o': 'Flat scoring', 'up.combo.m': 'Streak combo multipliers',
      'up.diff': 'Difficulty', 'up.diff.o': 'One fixed difficulty', 'up.diff.m': 'Chill / Classic / Hyper modes',
      'ch4.title': 'The open-source receipt',
      'stack.t': 'Open-source stack', 'stack.p': 'Plain static files. No bundler, no lock-in.',
      'ai.t': 'AI-assisted workflow',
      'ai.p': 'This showcase and the Hextris fork were built with AI-assisted code modification, using local open-weights models such as Qwen 2.5 Coder.',
      'repos.t': 'Featured repositories', 'lk.pc': 'PhotoCraft on GitHub', 'lk.demo': 'PhotoCraft WASM demo', 'lk.ec': 'EffectCraft on GitHub',
      'deploy.t': 'Free deployment and source code',
      'deploy.p': 'The whole site runs as static files on GitHub Pages for <b class="text-em mono">$0</b>, with relative paths and no build step. Read every line, then make it yours.',
      'deploy.btn': 'Inspect & Fork Source on GitHub',
      'credits.label': 'Made by', 'credits.school': 'Higher Institute of Computer Science of Ariana',
      'footer.note': 'Hextris belongs to its authors and is used under GPLv3. Prices are list prices at the time of writing.'
    },
    fr: {
      'meta.title': 'Open source : le plan, pas le loyer',
      'meta.desc': 'Une démonstration en défilement : le code ouvert peut être inspecté, forké et amélioré par tous.',
      'lang.aria': 'Langue',
      'nav.aria': 'Accès rapide', 'nav.comparisons': 'Comparaisons', 'nav.fork': 'Le jeu forké', 'nav.built': 'Coulisses',
      'nav.comparisons.s': 'Comparer', 'nav.fork.s': 'Le fork', 'nav.built.s': 'Coulisses',
      'hero.aria': 'Logiciel verrouillé contre logiciel ouvert',
      'hero.capA': 'Verrouillé : une boîte noire propriétaire', 'hero.capB': 'Ouvert : lisible, forkable, à vous',
      'hero.h1a': 'Le logiciel fermé vous loue des outils.', 'hero.h1b': 'L’open source vous donne le plan.',
      'hero.lead': 'Les applications propriétaires facturent un loyer mensuel et cachent leurs murs. Le code ouvert peut être lu, forké et amélioré par tous. Faites défiler pour voir le cadenas s’ouvrir.',
      'hero.scroll': 'défiler ↓', 'hero.fee': '22,99 $/mois', 'hero.in3': 'en 3 ans', 'hero.free': '0 $ / À vous pour toujours',
      'hero.stage': 'Une boîte noire verrouillée s’ouvre sur des modules visibles et des branches de fork',
      'ch2': 'Chapitre 2', 'ch3': 'Chapitre 3', 'ch4': 'Chapitre 4',
      'cmp.title': 'Même savoir-faire. Autre contrat.',
      'cmp.lead': 'Basculez chaque interrupteur pour remplacer l’expérience propriétaire par son équivalent open source. Le coût correspond à 36 mois au prix catalogue de 22,99 $ ; les autres barres sont des notes éditoriales, pas des mesures.',
      'vs': 'vs', 'seg.aria': 'Choisir l’édition', 'seg.pro': 'Propriétaire', 'seg.open': 'Open source',
      'ps.chip.pro': 'Photoshop, lié au cloud, 22,99 $/mois', 'ps.chip.open': 'PhotoCraft, Rust, local + WebAssembly',
      'ps.l1': 'Arrière-plan', 'ps.l1.pro': 'synchronisé dans le cloud', 'ps.l1.open': 'sur votre disque',
      'ps.l2': 'Masque du sujet', 'ps.l2.pro': 'format fermé', 'ps.l2.open': 'format ouvert',
      'ps.l3': 'Filtres et plugins', 'ps.l3.pro': 'approuvés par l’éditeur', 'ps.l3.open': 'forkez-les',
      'ps.l4': 'Export', 'ps.l4.pro': 'contrôle de licence', 'ps.l4.open': 'sans conditions',
      'ps.desc.pro': 'Un binaire fermé : vous pouvez l’exécuter, jamais le lire, et le compteur tourne chaque mois.',
      'ps.desc.open': 'Un cœur Rust écrit de zéro que vous pouvez lire, compiler et étendre, en local ou dans un onglet via WebAssembly.',
      'row.cost': 'Coût sur 3 ans', 'row.own': 'Propriété', 'row.ext': 'Extensibilité', 'row.trans': 'Transparence',
      'ps.gh': 'Explorer PhotoCraft sur GitHub', 'ps.demo': 'Lancer la démo WebAssembly',
      'ae.chip.pro': 'After Effects, plugins fermés, 22,99 $/mois', 'ae.chip.open': 'EffectCraft, compositeur Rust, plugins ouverts',
      'ae.t1': 'titres', 'ae.t2': 'formes', 'ae.t3': 'effets', 'ae.t4': 'rushs',
      'ae.render.pro': 'Rendu : 1 thread. Plugins : éditeur uniquement.', 'ae.render.open': 'Rendu : tous les cœurs et le GPU. Plugins : API ouverte.',
      'ae.desc.pro': 'Goulots d’étranglement mono-thread hérités et plugins fermés, facturés chaque mois.',
      'ae.desc.open': 'Un compositeur Rust conçu pour le matériel moderne, avec un flux de travail inspectable de bout en bout.',
      'ae.gh': 'Explorer EffectCraft sur GitHub',
      'ch3.title': 'Forkez-le. Améliorez-le. Jouez-y.',
      'ch3.lead': 'Un seul code ouvert, deux versions. Changez d’onglet et jouez aux deux. Le fork existe parce que la licence le permet.',
      'game.aria': 'Version du jeu', 'game.orig': 'Hextris original', 'game.fork': 'Fork modifié par IA',
      'badge.orig': 'Version d’origine, GPLv3', 'badge.mod': 'Fork IA, néon + ralenti',
      'setup.title': 'Fichiers du jeu introuvables', 'setup.expects': 'Cet onglet attend',
      'setup.help': 'Clonez <code>github.com/Hextris/hextris</code>, copiez ses fichiers dans ce dossier pour que <code>index.html</code> soit directement dedans, puis actualisez. Placez le fork IA dans <code>./games/hextris-modified/</code>.',
      'btn.restart': 'Relancer la partie', 'btn.focus': 'Activer le clavier', 'btn.full': 'Plein écran',
      'game.hint': 'Cliquez sur le jeu ou sur Activer le clavier, puis utilisez ← → pour tourner. La page ne défile pas pendant que vous jouez.',
      'up.orig': 'Ce que propose l’original', 'up.mod': 'Ce que le fork améliore',
      'up.credit': `Crédit : ${HEX}, sous licence <b>GPLv3</b>. Cette licence permet à chacun d’exécuter, d’étudier, de modifier et de redistribuer le code, tant que le fork reste sous GPLv3 et que son code source reste ouvert. C’est ce qui rend cette amélioration légale.`,
      'up.p1': 'Refonte visuelle', 'up.p2': 'Nouvelles mécaniques de jeu',
      'up.theme': 'Thème', 'up.theme.o': 'Une seule palette, plate et classique', 'up.theme.m': 'Sélecteur de thèmes néon / cyberpunk',
      'up.clears': 'Effacements', 'up.clears.o': 'Les blocs disparaissent, simplement', 'up.clears.m': 'Explosions de particules à chaque effacement',
      'up.impact': 'Impact', 'up.impact.o': 'Aucun retour à l’impact', 'up.impact.m': 'L’écran tremble lors des gros effacements',
      'up.slow': 'Ralenti', 'up.slow.o': 'La vitesse ne fait qu’augmenter', 'up.slow.m': 'Ralenti avec la barre d’espace et jauge de recharge',
      'up.combo': 'Combos', 'up.combo.o': 'Score fixe', 'up.combo.m': 'Multiplicateurs de séries',
      'up.diff': 'Difficulté', 'up.diff.o': 'Une seule difficulté fixe', 'up.diff.m': 'Modes Détente / Classique / Hyper',
      'ch4.title': 'Le reçu de l’open source',
      'stack.t': 'Pile open source', 'stack.p': 'De simples fichiers statiques. Pas de bundler, pas d’enfermement.',
      'ai.t': 'Flux de travail assisté par IA',
      'ai.p': 'Cette vitrine et le fork de Hextris ont été réalisés par modification de code assistée par IA, avec des modèles locaux à poids ouverts comme Qwen 2.5 Coder.',
      'repos.t': 'Dépôts présentés', 'lk.pc': 'PhotoCraft sur GitHub', 'lk.demo': 'Démo WASM de PhotoCraft', 'lk.ec': 'EffectCraft sur GitHub',
      'deploy.t': 'Déploiement gratuit et code source',
      'deploy.p': 'Tout le site tourne en fichiers statiques sur GitHub Pages pour <b class="text-em mono">0 $</b>, avec des chemins relatifs et sans étape de build. Lisez chaque ligne, puis faites-le vôtre.',
      'deploy.btn': 'Inspecter et forker le code sur GitHub',
      'credits.label': 'Réalisé par', 'credits.school': 'Institut Supérieur d’Informatique de l’Ariana',
      'footer.note': 'Hextris appartient à ses auteurs et est utilisé sous GPLv3. Les prix sont les prix catalogue au moment de la rédaction.'
    },
    ar: {
      'meta.title': 'المصدر المفتوح: المخطط لا الإيجار',
      'meta.desc': 'عرض تفاعلي بالتمرير يثبت أن الشيفرة المفتوحة يمكن لأي شخص فحصها واشتقاقها وتطويرها.',
      'lang.aria': 'اللغة',
      'nav.aria': 'انتقال سريع', 'nav.comparisons': 'المقارنات', 'nav.fork': 'لعبة مشتقة', 'nav.built': 'كيف بُني',
      'nav.comparisons.s': 'المقارنات', 'nav.fork.s': 'لعبة مشتقة', 'nav.built.s': 'كيف بُني',
      'hero.aria': 'البرمجيات المقفلة مقابل المفتوحة',
      'hero.capA': 'مقفل: صندوق أسود احتكاري', 'hero.capB': 'مفتوح: مقروء، قابل للاشتقاق، ملكك',
      'hero.h1a': 'البرمجيات المغلقة تؤجّرك الأدوات.', 'hero.h1b': 'والمصدر المفتوح يسلّمك المخطط.',
      'hero.lead': 'التطبيقات الاحتكارية تفرض إيجارًا شهريًا وتخفي ما بداخلها. أما الشيفرة المفتوحة فيمكن لأي شخص قراءتها واشتقاقها وتطويرها. مرّر للأسفل لترى القفل يُفتح.',
      'hero.scroll': 'مرّر ↓', 'hero.fee': '22.99$ شهريًا', 'hero.in3': 'خلال 3 سنوات', 'hero.free': '0$ / ملكك للأبد',
      'hero.stage': 'صندوق أسود مقفل ينفتح ليكشف وحدات ظاهرة وفروع اشتقاق',
      'ch2': 'الفصل 2', 'ch3': 'الفصل 3', 'ch4': 'الفصل 4',
      'cmp.title': 'الحرفة نفسها. صفقة مختلفة.',
      'cmp.lead': 'بدّل كل مفتاح لتستبدل التجربة الاحتكارية بنظيرتها مفتوحة المصدر. التكلفة محسوبة على 36 شهرًا بسعر القائمة 22.99$، أما بقية الأشرطة فهي تقييمات تحريرية وليست قياسات أداء.',
      'vs': 'مقابل', 'seg.aria': 'اختر النسخة', 'seg.pro': 'احتكاري', 'seg.open': 'مفتوح المصدر',
      'ps.chip.pro': 'Photoshop، مرتبط بالسحابة، 22.99$ شهريًا', 'ps.chip.open': 'PhotoCraft، Rust، محلي + WebAssembly',
      'ps.l1': 'الخلفية', 'ps.l1.pro': 'متزامنة مع السحابة', 'ps.l1.open': 'على قرصك',
      'ps.l2': 'قناع العنصر', 'ps.l2.pro': 'صيغة مغلقة', 'ps.l2.open': 'صيغة مفتوحة',
      'ps.l3': 'المرشحات والإضافات', 'ps.l3.pro': 'بموافقة المورّد', 'ps.l3.open': 'اشتقّها بنفسك',
      'ps.l4': 'التصدير', 'ps.l4.pro': 'تحقق من الترخيص', 'ps.l4.open': 'بلا قيود',
      'ps.desc.pro': 'ملف تنفيذي مغلق: يمكنك تشغيله ولا يمكنك قراءته أبدًا، والعدّاد يدور كل شهر.',
      'ps.desc.open': 'نواة مكتوبة بلغة Rust من الصفر، يمكنك قراءتها وبناؤها وتوسيعها، محليًا أو في تبويب المتصفح عبر WebAssembly.',
      'row.cost': 'التكلفة على 3 سنوات', 'row.own': 'الملكية', 'row.ext': 'قابلية التوسعة', 'row.trans': 'الشفافية',
      'ps.gh': 'استكشف PhotoCraft على GitHub', 'ps.demo': 'شغّل عرض WebAssembly',
      'ae.chip.pro': 'After Effects، إضافات مغلقة، 22.99$ شهريًا', 'ae.chip.open': 'EffectCraft، مُركِّب بلغة Rust، إضافات مفتوحة',
      'ae.t1': 'عناوين', 'ae.t2': 'أشكال', 'ae.t3': 'تأثيرات', 'ae.t4': 'لقطات',
      'ae.render.pro': 'العرض: خيط واحد. الإضافات: من المورّد فقط.', 'ae.render.open': 'العرض: كل الأنوية ووحدة الرسوميات. الإضافات: واجهة برمجية مفتوحة.',
      'ae.desc.pro': 'اختناقات قديمة أحادية الخيط وإضافات مغلقة، بفاتورة شهرية.',
      'ae.desc.open': 'مُركِّب بلغة Rust مصمم للعتاد الحديث، بسير عمل يمكنك فحصه من البداية إلى النهاية.',
      'ae.gh': 'استكشف EffectCraft على GitHub',
      'ch3.title': 'اشتقّها. طوّرها. العبها.',
      'ch3.lead': 'شيفرة مفتوحة واحدة ونسختان. بدّل بين التبويبين والعب الاثنتين. هذا الاشتقاق موجود لأن الترخيص يسمح به.',
      'game.aria': 'نسخة اللعبة', 'game.orig': 'Hextris الأصلية', 'game.fork': 'نسخة معدّلة بالذكاء الاصطناعي',
      'badge.orig': 'النسخة الأصلية، GPLv3', 'badge.mod': 'اشتقاق بالذكاء الاصطناعي، نيون + حركة بطيئة',
      'setup.title': 'لم يُعثر على ملفات اللعبة بعد', 'setup.expects': 'هذا التبويب يتوقع',
      'setup.help': 'انسخ المستودع <code>github.com/Hextris/hextris</code> وضع ملفاته في ذلك المجلد بحيث يكون <code>index.html</code> مباشرة بداخله، ثم حدّث الصفحة. ضع النسخة المعدّلة في <code>./games/hextris-modified/</code>.',
      'btn.restart': 'إعادة اللعبة', 'btn.focus': 'تفعيل لوحة المفاتيح', 'btn.full': 'ملء الشاشة',
      'game.hint': 'انقر على اللعبة أو على «تفعيل لوحة المفاتيح»، ثم استخدم ← → للتدوير. لن تتحرك الصفحة أثناء اللعب.',
      'up.orig': 'ما تقدمه النسخة الأصلية', 'up.mod': 'ما يضيفه الاشتقاق',
      'up.credit': `المصدر: ${HEX}، بترخيص <b>GPLv3</b>. يتيح هذا الترخيص لأي شخص تشغيل الشيفرة ودراستها وتعديلها وإعادة توزيعها، ما دام الاشتقاق يبقى تحت GPLv3 وتبقى شيفرته مفتوحة. وهذا ما يجعل هذا التطوير قانونيًا.`,
      'up.p1': 'تجديد بصري', 'up.p2': 'آليات لعب جديدة',
      'up.theme': 'السمة', 'up.theme.o': 'لوحة ألوان كلاسيكية واحدة مسطّحة', 'up.theme.m': 'مبدّل سمات نيون / سايبربانك',
      'up.clears': 'المسح', 'up.clears.o': 'تختفي الكتل ببساطة', 'up.clears.m': 'انفجارات جسيمات مع كل مسح',
      'up.impact': 'الاصطدام', 'up.impact.o': 'لا استجابة عند الاصطدام', 'up.impact.m': 'اهتزاز الشاشة عند المسح الكبير',
      'up.slow': 'الحركة البطيئة', 'up.slow.o': 'السرعة تزداد فقط', 'up.slow.m': 'حركة بطيئة بزر المسافة مع عدّاد إعادة شحن',
      'up.combo': 'السلاسل', 'up.combo.o': 'نقاط ثابتة', 'up.combo.m': 'مضاعفات للسلاسل المتتالية',
      'up.diff': 'الصعوبة', 'up.diff.o': 'مستوى صعوبة واحد ثابت', 'up.diff.m': 'أوضاع هادئ / كلاسيكي / فائق',
      'ch4.title': 'إيصال المصدر المفتوح',
      'stack.t': 'حزمة مفتوحة المصدر', 'stack.p': 'ملفات ثابتة بسيطة. بلا أداة تجميع، وبلا احتكار.',
      'ai.t': 'سير عمل بمساعدة الذكاء الاصطناعي',
      'ai.p': 'بُني هذا العرض ونسخة Hextris المعدّلة بتعديل الشيفرة بمساعدة الذكاء الاصطناعي، باستخدام نماذج محلية مفتوحة الأوزان مثل Qwen 2.5 Coder.',
      'repos.t': 'مستودعات مميزة', 'lk.pc': 'PhotoCraft على GitHub', 'lk.demo': 'عرض PhotoCraft عبر WASM', 'lk.ec': 'EffectCraft على GitHub',
      'deploy.t': 'نشر مجاني وشيفرة مصدرية',
      'deploy.p': 'يعمل الموقع بالكامل كملفات ثابتة على GitHub Pages مقابل <b class="text-em mono">0$</b>، بمسارات نسبية ودون أي خطوة بناء. اقرأ كل سطر، ثم اجعله ملكك.',
      'deploy.btn': 'افحص الشيفرة واشتقّها على GitHub',
      'credits.label': 'صُنع بأيدي', 'credits.school': 'المعهد العالي للإعلامية بأريانة',
      'footer.note': 'تعود لعبة Hextris إلى مؤلفيها وتُستخدم بموجب ترخيص GPLv3. الأسعار هي أسعار القائمة وقت الكتابة.'
    }
  };

  /* localStorage can throw (private mode, blocked storage): never let that stop the page. */
  const store = {
    get() { try { return localStorage.getItem('lang'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('lang', v); } catch (e) { /* not saved; still switches */ } }
  };

  function initial() {
    const saved = store.get();
    if (LANGS.includes(saved)) return saved;
    for (const l of navigator.languages || [navigator.language || '']) {
      const code = String(l).slice(0, 2).toLowerCase();
      if (LANGS.includes(code)) return code;
    }
    return 'en';
  }

  const I18N = { lang: 'en' };
  I18N.t = key => (D[I18N.lang] && D[I18N.lang][key]) ?? D.en[key] ?? key;

  function apply() {
    const t = I18N.t, root = document.documentElement;
    root.lang = I18N.lang;
    root.dir = I18N.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('meta.title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr, key] = pair.split(':'); el.setAttribute(attr.trim(), t(key.trim()));
    }));
    document.querySelectorAll('[data-i18n-pro]').forEach(el => {      // matchup copy: keep whichever edition is showing
      el.dataset.pro = t(el.dataset.i18nPro);
      el.dataset.open = t(el.dataset.i18nOpen);
      const m = el.closest('.match');
      el.textContent = el.dataset[m && m.dataset.mode === 'open' ? 'open' : 'pro'];
    });
  }

  I18N.setLang = code => {
    if (!LANGS.includes(code) || code === I18N.lang) return;
    I18N.lang = code;
    store.set(code);
    apply();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: code } }));
  };

  I18N.lang = initial();
  apply();
  window.I18N = I18N;
})();
