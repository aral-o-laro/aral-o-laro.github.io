/* Aral o Laro: the school week player.
   Separate from the game. Everything lives inside the one name "Aral".

   const r = await Aral.open('learn', { box, state, seed, day, topic })   -> { type, topic, score } or null if closed
   types: warmup, learn, try, lab, check, use, exam, summer
   box = the element to draw in, state = a plain object saved with the life, day = day number, topic = a topic id

   Aral.add(id, topic)          a handmade topic, see aral-it-year1.js
   Aral.fromLesson(id, l, near) a topic made from a lesson that is already in the game (LY) */
const Aral = (() => {
  let R = Math.random;
  const pick = a => a[Math.floor(R() * a.length)], int = (a, b) => a + Math.floor(R() * (b - a + 1));
  const mix = a => a.map(v => [R(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const peso = n => '₱' + n.toLocaleString('en-PH');
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const el = (tag, cls, text, kids) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (kids) e.append(...kids.filter(Boolean)); return e; };

  /* ---------- What each part is ---------- */
  const PARTS = {
    board: { n: 'Motherboard', d: 'Ang pinagkakabitan ng lahat. Dito dumadaan ang data at kuryente papunta sa bawat part.', k: 'Ito ang buong kusina: may puwesto ang bawat gamit.' },
    cpu: { n: 'CPU', d: 'Ang processor. Ito ang sumusunod sa instructions ng mga program, isa-isa pero sobrang bilis.', k: 'Ito ang kusinero. Siya ang nagluluto ng bawat order.' },
    cool: { n: 'Cooler', d: 'Inaalis nito ang init ng CPU. Kapag huminto, mag-iinit ang CPU at babagal o mamamatay ang PC.', k: 'Ito ang bentilador sa kusina.' },
    ram: { n: 'RAM', d: 'Short-term memory. Dito nakalagay ang mga program na bukas ngayon. Nabubura ito kapag nawala ang kuryente.', k: 'Ito ang mesa ng kusinero. Mas malaking mesa, mas maraming lutuin nang sabay.' },
    ssd: { n: 'SSD', d: 'Storage. Dito naka-save ang files, games at operating system, kahit patay ang PC.', k: 'Ito ang ref. Nandiyan pa rin ang laman kinabukasan.' },
    gpu: { n: 'Graphics card', d: 'May GPU na gumagawa ng images. Malaking tulong sa games at video editing. May mga CPU na may built-in graphics, kaya hindi laging kailangan.', k: 'Ito ang taga-plating. Pinapaganda ang ihahain.' },
    psu: { n: 'Power supply', d: 'Kinukuha nito ang kuryente sa saksakan at ginagawang tamang boltahe para sa bawat part.', k: 'Ito ang LPG. Kapag kulang, walang maluluto.' }
  };

  /* ---------- The open PC ---------- */
  const SHAPE = {
    board: '<rect x="42" y="26" width="226" height="206" rx="6" fill="#1f6f5c"/><path d="M58 60h40M58 72h28M226 60v60M238 60v74M70 214h90" stroke="#58b39b" stroke-width="3" fill="none"/>',
    cpu: '<rect x="98" y="64" width="62" height="62" rx="4" fill="#d9dde6"/><rect x="108" y="74" width="42" height="42" rx="3" fill="#9aa3b5"/>',
    cool: '<circle cx="129" cy="95" r="39" fill="#26324f"/><g class="fan"><path d="M129 95c-6-16 2-30 12-31 3 12-2 24-12 31zM129 95c16-6 30 2 31 12-12 3-24-2-31-12zM129 95c6 16-2 30-12 31-3-12 2-24 12-31zM129 95c-16 6-30-2-31-12 12-3 24 2 31 12z" fill="#8fc7ff"/></g><circle cx="129" cy="95" r="7" fill="#fff"/>',
    ram: '<rect x="184" y="48" width="13" height="96" rx="2" fill="#ffd23c"/><rect x="204" y="48" width="13" height="96" rx="2" fill="#ffd23c"/><path d="M187 60h7M187 76h7M187 92h7M187 108h7M207 60h7M207 76h7M207 92h7M207 108h7" stroke="#7a5600" stroke-width="5"/>',
    gpu: '<rect x="54" y="158" width="176" height="34" rx="5" fill="#c9202f"/><circle cx="98" cy="175" r="12" fill="#6d0d18"/><circle cx="150" cy="175" r="12" fill="#6d0d18"/><rect x="186" y="166" width="32" height="18" rx="2" fill="#ffb3b9"/>',
    ssd: '<rect x="292" y="52" width="72" height="50" rx="5" fill="#3d6fe0"/><rect x="302" y="62" width="52" height="18" rx="2" fill="#cfe0ff"/><path d="M302 91h24" stroke="#cfe0ff" stroke-width="4"/>',
    psu: '<rect x="42" y="246" width="128" height="58" rx="5" fill="#4b4658"/><circle cx="82" cy="275" r="20" fill="#1b1626"/><path d="M82 259v32M66 275h32" stroke="#8d879e" stroke-width="4"/><path d="M142 260l-10 17h9l-5 14 13-18h-9l6-13z" fill="#ffd23c"/><path d="M170 268c60 0 104-10 104-60M170 280c90 0 150-60 158-174" stroke="#ffb43c" stroke-width="5" fill="none"/>'
  };
  const HIT = { board: [42, 26, 226, 206], psu: [42, 246, 128, 58], gpu: [54, 158, 176, 34], cool: [90, 56, 78, 78], cpu: [90, 56, 78, 78], ram: [180, 44, 42, 104], ssd: [288, 48, 80, 58] };
  function pcArt(o = {}) {
    const g = ['psu', 'board', 'cpu', 'cool', 'ram', 'gpu', 'ssd'].map(k => {
      const gone = o.only && !o.only.includes(k), h = HIT[k];
      return `<g data-part="${k}" class="p${gone ? ' gone' : ''}"${o.tap ? ` tabindex="0" role="button" aria-label="${PARTS[k].n}"` : ''}>${SHAPE[k]}<rect class="ring" x="${h[0] - 3}" y="${h[1] - 3}" width="${h[2] + 6}" height="${h[3] + 6}" rx="8"/></g>`;
    }).join('');
    const d = el('div', 'pc' + (o.on ? ' on' : ''));
    d.innerHTML = `<svg viewBox="0 0 390 320" ${o.tap ? 'role="group"' : 'aria-hidden="true"'}><rect x="20" y="8" width="360" height="304" rx="12" fill="#2a2440" stroke="#8d86a8" stroke-width="5"/>${g}</svg>`;
    return d;
  }
  const ring = (pc, k) => pc.querySelectorAll('.p').forEach(g => g.classList.toggle('sel', g.dataset.part === k));
  const tapPart = (pc, f) => pc.querySelectorAll('.p').forEach(g => { g.onclick = () => f(g.dataset.part); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(g.dataset.part); } }; });

  /* ---------- Questions. Every skill has at least 3 kinds, and most change their numbers ---------- */
  const SKILLS = { cpu: 'CPU at cooler', ram: 'RAM', storage: 'Storage', power: 'Power supply', fit: 'Parts na magkakasya', fix: 'Paghahanap ng sira' };
  const Q = (q, right, wrong, why) => ({ q, why, opts: mix([{ t: right, ok: 1 }, ...wrong.map(t => ({ t }))]) });
  const names = ['Tin', 'Jepoy', 'Andi', 'Mika', 'Caloy', 'Bea'];
  const BANK = {
    cpu: [
      () => Q('Aling part ang sumusunod sa instructions ng program?', 'CPU', ['SSD', 'Power supply', 'Monitor'], 'CPU ang gumagawa ng instructions. Ang SSD ay nagtatago lang ng files.'),
      () => Q(`Umaandar ang PC ni ${pick(names)} nang ${int(5, 12)} minutes, tapos biglang namamatay. Hindi umiikot ang fan sa ibabaw ng CPU. Ano ang malamang na dahilan?`, 'Sobrang init ng CPU', ['Puno ang SSD', 'Maliit ang monitor', 'Mahina ang Wi-Fi'], 'Kapag walang cooling, pinapatay ng PC ang sarili para hindi masira ang CPU.'),
      () => Q('Kung ang PC ay kusina, sino ang CPU?', 'Ang kusinerong sumusunod sa recipe', ['Ang ref na puno ng pagkain', 'Ang mesang pinagtatrabahuhan', 'Ang tangke ng LPG'], 'Ang kusinero ang gumagawa. Ref ang SSD, mesa ang RAM, at LPG ang power supply.')
    ],
    ram: [
      () => { const have = pick([4, 8]), a = int(2, 3), b = have - 1; return Q(`May ${have} GB RAM ang PC. Gumagamit ang browser ng ${a} GB at ang game ng ${b} GB. Ano ang mangyayari kapag sabay binuksan?`, `Babagal, kasi kulang ng ${a + b - have} GB`, ['Bibilis ang game', 'Mabubura ang SSD', 'Walang magbabago, kasya pa'], `${a} + ${b} = ${a + b} GB ang kailangan, pero ${have} GB lang ang RAM. Gagamit ang PC ng storage, at mas mabagal iyon.`); },
      () => Q(`Nag-type si ${pick(names)} ng ${int(2, 9)} pages pero hindi pa na-save. Nag-brownout. Nasaan ang mga pages bago nawala?`, 'Nasa RAM', ['Nasa SSD', 'Nasa power supply', 'Nasa keyboard'], 'Ang hindi pa na-save ay nasa RAM, at nabubura ang RAM kapag nawalan ng kuryente.'),
      () => { const n = int(18, 35); return Q(`Mabagal lang ang PC kapag maraming bukas na app. Puno ang RAM, pero ${n}% pa lang ang gamit sa SSD. Ano ang upgrade na makakatulong?`, 'Dagdag na RAM', ['Mas malaking SSD', 'Bagong mouse', 'Mas malaking case'], 'RAM ang puno, kaya RAM ang dagdagan. Maluwag pa ang SSD.'); }
    ],
    storage: [
      () => { const v = pick([4, 5, 8]), n = pick([10, 20, 25]), free = v * n - pick([10, 20, 30]); return Q(`May ${n} videos si ${pick(names)}, at ${v} GB ang bawat isa. ${free} GB na lang ang bakante sa SSD. Kasya ba?`, `Hindi, kulang ng ${v * n - free} GB`, ['Oo, sakto lang', `Oo, may sobra pang ${v * n - free} GB`, 'Oo, kung dadagdagan ang RAM'], `${n} × ${v} = ${n * v} GB ang kailangan, pero ${free} GB lang ang bakante. Hindi nakakadagdag ng storage ang RAM.`); },
      () => Q('Alin ang nandiyan pa rin kahit patayin ang PC?', 'Mga file na naka-save sa SSD', ['Mga app na bukas sa RAM', 'Ang hindi na-save na essay', 'Ang kinopya mo pero hindi pa na-paste'], 'Hindi kailangan ng SSD ng kuryente para maalala ang files. Ang RAM, kailangan.'),
      () => Q('Saan nakatira ang operating system habang patay ang PC?', 'Sa SSD', ['Sa RAM', 'Sa CPU', 'Sa monitor'], 'Naka-save ang operating system sa SSD. Pagbukas ng PC, kinokopya sa RAM ang mga bahaging kailangan.')
    ],
    power: [
      () => { const c = pick([65, 105]), g = pick([130, 220]), r = 50, t = c + g + r, need = Math.ceil(t * 1.3); return Q(`CPU ${c} W, graphics card ${g} W, iba pang parts ${r} W. Magdagdag ng 30% na allowance. Alin ang pinakamaliit na power supply na sapat?`, `${need <= 450 ? 450 : 650} W`, [`${need <= 450 ? 300 : 450} W`, need <= 450 ? '200 W' : '300 W', need <= 450 ? '1000 W' : '1200 W'], `${c} + ${g} + ${r} = ${t} W. Kapag may 30%, mga ${need} W. Piliin ang pinakamaliit na mas mataas dito.`); },
      () => Q('Ano ang trabaho ng power supply?', 'Gawing tamang boltahe ang kuryente mula sa saksakan', ['Magtago ng files', 'Magpalamig ng CPU', 'Magpabilis ng internet'], 'Mataas ang boltahe sa saksakan. Mas mababa ang kailangan ng parts sa loob ng PC.'),
      () => Q(`Pinindot ni ${pick(names)} ang power button. Walang ilaw, walang fan, walang tunog. Ano ang una mong titingnan?`, 'Kung nakasaksak at naka-on ang power supply', ['Kung puno ang SSD', 'Kung updated ang browser', 'Kung maganda ang graphics card'], 'Kapag walang kahit anong buhay, magsimula sa kuryente. Ito rin ang pinakamadaling tingnan.')
    ],
    fit: [
      () => { const [a, b] = mix(['A', 'B']); return Q(`Ang CPU ay Socket ${a}. Aling motherboard ang puwede?`, `Motherboard na Socket ${a}`, [`Motherboard na Socket ${b}`, 'Kahit anong motherboard', 'Yung pinakamahal'], 'Dapat magkapareho ang socket ng CPU at motherboard. Iba ang hugis at kabit kapag magkaiba.'); },
      () => { const [a, b] = mix(['DDR4', 'DDR5']); return Q(`${a} ang nakasulat sa motherboard. Aling RAM ang bibilhin?`, `16 GB ${a}`, [`32 GB ${b}`, `8 GB ${b}`, `Kalahating ${a}, kalahating ${b}`], `Kahit mas malaki ang ${b}, hindi ito papasok sa ${a} na slot. Magkaiba ang puwesto ng hati nila.`); },
      () => Q('Walang built-in graphics ang CPU. Ano pa ang kailangan para may lumabas sa monitor?', 'Graphics card', ['Mas malaking SSD', 'Dalawang keyboard', 'Dagdag na cooler'], 'Kailangan ng GPU para makagawa ng image. Kung wala sa CPU, kailangan ng graphics card.')
    ],
    fix: [
      () => Q('May ilaw at umiikot ang fans. Sabi sa screen: “No boot device.” Alin ang titingnan?', 'Ang SSD', ['Ang speaker', 'Ang cooler', 'Ang mouse'], 'Hindi makita ng PC ang drive kung nasaan ang operating system, kaya SSD ang suspect.'),
      () => Q('Ano ang tamang gawin bago buksan ang case ng PC?', 'Patayin ang PC at tanggalin sa saksakan', ['Buksan habang umaandar', 'Basain ang kamay', 'Alisin muna ang CPU'], 'Kaligtasan muna. At huwag bubuksan ang mismong power supply: may kuryente pa itong naiiwan sa loob.'),
      () => Q('Tatlo ang hinala mong sira. Ano ang pinakamagandang paraan?', 'Baguhin ang isa, subukan, at isulat ang resulta', ['Palitan lahat nang sabay', 'Hulaan na lang', 'Bumili ng bagong PC'], 'Kapag isa-isa, alam mo kung alin talaga ang nakaayos.')
    ]
  };

  /* ---------- Missed skills return after 1, 3, 7 and 14 days ---------- */
  const WAIT = [1, 3, 7, 14];
  const skill = (st, k) => (st.skills ??= {})[k] ??= { box: 0, due: null, seen: 0, ok: 0 };
  function mark(st, k, ok, day) {
    const s = skill(st, k); s.seen++;
    if (!ok) { s.box = 0; s.due = day + 1; return; }
    s.ok++; if (s.due == null || day >= s.due) { s.box = Math.min(4, s.box + 1); s.due = s.box > 3 ? null : day + WAIT[s.box]; if (s.box > 3) s.done = 1; }
  }
  const status = (st, k) => { const s = st.skills?.[k]; return !s || !s.seen ? 'New' : s.done && s.box > 3 ? 'Mastered' : 'Learning'; };
  const due = (st, day) => Object.keys(SKILLS).filter(k => { const s = st.skills?.[k]; return s && s.due != null && s.due <= day; }).sort((a, b) => st.skills[a].box - st.skills[b].box || st.skills[a].due - st.skills[b].due);
  const ask = (st, k) => { const s = skill(st, k), i = BANK[k].length; s.turn = ((s.turn ?? Math.floor(R() * i)) + 1) % i; return { k, ...BANK[k][s.turn]() }; };

  /* ---------- Lab: build a PC ---------- */
  const SHOP = {
    cpu: [
      { n: 'Tamaraw 3', sock: 'A', cores: 4, ig: 1, w: 65, p: 5500 }, { n: 'Tamaraw 5', sock: 'A', cores: 6, ig: 1, w: 65, p: 8500 },
      { n: 'Haribon 5', sock: 'B', cores: 6, ig: 0, w: 65, p: 8000 }, { n: 'Haribon 7', sock: 'B', cores: 8, ig: 1, w: 105, p: 15000 }],
    board: [{ n: 'Board A4', sock: 'A', ddr: 'DDR4', p: 4500 }, { n: 'Board A5', sock: 'A', ddr: 'DDR5', p: 6800 }, { n: 'Board B5', sock: 'B', ddr: 'DDR5', p: 7000 }],
    ram: [{ n: '8 GB DDR4', gb: 8, ddr: 'DDR4', p: 1500 }, { n: '16 GB DDR4', gb: 16, ddr: 'DDR4', p: 2800 }, { n: '16 GB DDR5', gb: 16, ddr: 'DDR5', p: 4000 }, { n: '32 GB DDR5', gb: 32, ddr: 'DDR5', p: 7500 }],
    ssd: [{ n: '256 GB SSD', gb: 256, p: 1300 }, { n: '512 GB SSD', gb: 512, p: 2200 }, { n: '1 TB SSD', gb: 1000, p: 3800 }],
    gpu: [{ n: 'Walang card', none: 1, w: 0, p: 0 }, { n: 'Kidlat 100', w: 130, p: 11000 }, { n: 'Kidlat 300', w: 220, p: 22000 }],
    psu: [{ n: '300 W', w: 300, p: 1200 }, { n: '450 W', w: 450, p: 1900 }, { n: '650 W', w: 650, p: 3300 }]
  };
  const info = (k, x) => k === 'cpu' ? `Socket ${x.sock}, ${x.cores} cores, ${x.w} W, ${x.ig ? 'may' : 'walang'} built-in graphics` : k === 'board' ? `Socket ${x.sock}, ${x.ddr}` : k === 'gpu' ? x.none ? 'Built-in graphics ng CPU ang gagamitin' : `${x.w} W` : '';
  const CLIENTS = [
    { n: 'Aling Nena', say: '“Pang-lista lang ng benta at utang. Yung mura pero maaasahan, ha.”', cores: 4, ram: 8, ssd: 256, gpu: 0, max: 15000 },
    { n: 'Tin', say: '“Thesis, maraming tabs, at konting slides. Ayoko ng nagha-hang.”', cores: 4, ram: 16, ssd: 512, gpu: 0, max: 20000 },
    { n: 'Jepoy', say: '“Pre, pang-Bayani Clash! Kailangan may graphics card.”', cores: 6, ram: 16, ssd: 1000, gpu: 1, max: 38000 },
    { n: 'Mika', say: '“Nag-e-edit ako ng video para sa org. Mabigat ang files ko.”', cores: 8, ram: 32, ssd: 1000, gpu: 1, max: 50000 }
  ];
  const cost = b => Object.values(b).reduce((a, x) => a + (x ? x.p : 0), 0), gb = n => n >= 1000 ? n / 1000 + ' TB' : n + ' GB';
  function test(c, b) {
    const load = b.cpu.w + b.gpu.w + 50, need = Math.ceil(load * 1.3);
    return [
      { ok: b.cpu.sock === b.board.sock, k: 'fit', part: 'cpu', y: `Kasya ang CPU: parehong Socket ${b.cpu.sock}.`, x: `Hindi kasya ang CPU. Socket ${b.cpu.sock} ito, pero Socket ${b.board.sock} ang board.` },
      { ok: b.ram.ddr === b.board.ddr, k: 'fit', part: 'ram', y: `Kasya ang RAM: parehong ${b.ram.ddr}.`, x: `Hindi pumapasok ang RAM. ${b.ram.ddr} ito, pero ${b.board.ddr} ang slot.` },
      { ok: !b.gpu.none || !!b.cpu.ig, k: 'fit', part: 'gpu', y: 'May gagawa ng image para sa monitor.', x: 'Walang lalabas sa monitor. Walang built-in graphics ang CPU, kaya kailangan ng graphics card.' },
      { ok: b.psu.w >= need, k: 'power', part: 'psu', y: `Sapat ang power supply: mga ${need} W ang kailangan.`, x: `Kulang ang power supply. ${load} W ang gamit, at mga ${need} W kapag may 30% na allowance.` },
      { ok: b.ram.gb >= c.ram && b.cpu.cores >= c.cores, k: 'ram', part: b.ram.gb < c.ram ? 'ram' : 'cpu', y: 'Kaya ang mga app niya.', x: b.ram.gb < c.ram ? `Kulang ang RAM. ${c.ram} GB ang kailangan ni ${c.n}.` : `Mabagal ang CPU para rito. ${c.cores} cores ang kailangan.` },
      { ok: b.ssd.gb >= c.ssd && (!c.gpu || !b.gpu.none), k: 'storage', part: b.ssd.gb < c.ssd ? 'ssd' : 'gpu', y: 'Kasya ang files at tama ang graphics.', x: b.ssd.gb < c.ssd ? `Kulang ang storage. ${gb(c.ssd)} ang kailangan.` : `Kailangan ni ${c.n} ng graphics card.` },
      { ok: cost(b) <= c.max, k: null, part: null, y: `Pasok sa budget: ${peso(cost(b))} sa ${peso(c.max)}.`, x: `Lampas sa budget ng ${peso(cost(b) - c.max)}. May mas murang part na sapat pa rin.` }
    ];
  }

  /* ---------- Town task: Ken's PC ---------- */
  const TESTS = { press: 'Pindutin ang power at makinig', screen: 'Basahin ang screen', plug: 'Tingnan ang saksakan at switch sa likod', cable: 'Tingnan ang cable ng monitor', ram: 'Ibalik nang maayos ang RAM', fan: 'Silipin ang fan ng CPU' };
  const FAULTS = {
    plug: { fix: 'I-on ang switch ng power supply', start: '“Ayaw bumukas. Itim lang ang screen.”', press: 'Walang ilaw. Walang fan. Tahimik.', screen: 'Itim. Sabi ng monitor: “No signal.”', plug: 'Nakasaksak, pero naka-OFF ang switch sa likod ng power supply!', cable: 'Maayos ang kabit.', ram: 'Naibalik mo nang maayos. Patay pa rin.', fan: 'Hindi umiikot, pero patay naman ang buong PC.', key: ['press', 'plug'], k: 'power', why: 'Kapag walang kahit anong buhay, kuryente ang unang tinitingnan.' },
    ram: { fix: 'Linisin at ikabit ulit ang RAM', start: '“Umaandar ang fan, pero walang lumalabas sa screen.”', press: 'Umiikot ang fans. May paulit-ulit na beep.', screen: 'Itim. Sabi ng monitor: “No signal.”', plug: 'Maayos ang kuryente.', cable: 'Maayos ang kabit.', ram: 'Maluwag pala ang RAM! Nang itulak mo, nag-click ito, at nagbukas ang PC.', fan: 'Umiikot nang normal.', key: ['press', 'ram'], k: 'ram', why: 'Madalas, kapag may beep pero walang display, RAM ang unang suspect.' },
    cable: { fix: 'Ikabit nang mahigpit ang cable ng monitor', start: '“Naririnig ko ang tunog ng game, pero itim ang screen!”', press: 'Umiikot ang fans. Walang beep. Tumunog pa ang startup sound.', screen: 'Itim. Sabi ng monitor: “No signal.”', plug: 'Maayos ang kuryente.', cable: 'Nakalawit ang cable sa likod ng PC!', ram: 'Maayos na ang RAM bago mo pa hinawakan.', fan: 'Umiikot nang normal.', key: ['press', 'cable'], k: 'fix', why: 'May tunog ang PC, kaya gumagana ito. Ang daan papunta sa monitor ang putol.' },
    ssd: { fix: 'Ikabit ulit ang SSD', start: '“May lumalabas na sulat, tapos wala na. Hindi tumutuloy.”', press: 'Umiikot ang fans. May ilaw.', screen: 'Puting sulat: “No boot device found.”', plug: 'Maayos ang kuryente.', cable: 'Maayos ang kabit.', ram: 'Naibalik mo nang maayos. Pareho pa rin ang sulat.', fan: 'Umiikot nang normal.', key: ['screen'], k: 'storage', why: 'Nasa SSD ang operating system. Kapag hindi makita ang SSD, walang mabubuksan.' },
    heat: { fix: 'Linisin ang alikabok at palitan ang fan ng CPU', start: '“Bumubukas naman. Pero pag nag-game ako, namamatay bigla.”', press: 'Bumukas nang normal. Makalipas ang limang minuto, namatay.', screen: 'Normal ang desktop, tapos biglang itim.', plug: 'Maayos ang kuryente.', cable: 'Maayos ang kabit.', ram: 'Naibalik mo nang maayos. Namatay pa rin makalipas ang limang minuto.', fan: 'Puno ng alikabok ang fan ng CPU, at hindi na ito umiikot!', key: ['fan'], k: 'cpu', why: 'Pinapatay ng PC ang sarili kapag sobrang init ang CPU.' }
  };

  /* ---------- Guided practice ---------- */
  const GUIDED = [
    { k: 'ram', hint: 'RAM ang para sa mga bukas ngayon. Kung may GB, pagsamahin muna ang mga app.' }, { k: 'storage', hint: 'RAM ang para sa bukas ngayon. SSD ang para sa naka-save.' },
    { k: 'power', hint: 'Kapag may numbers, i-add muna ang lahat ng watts.' }, { k: 'fit', hint: 'Dapat tugma ang pangalan ng socket o DDR.' }
  ];

  /* ---------- Topics ---------- */
  const TOPICS = { 'it-0': { t: 'Parts of a computer', skills: ['cpu', 'ram', 'storage', 'power', 'fit', 'fix'], guided: GUIDED, lab: 'Lab: Build a PC', use: 'Ang PC ni Ken', useText: 'Ayusin ang PC ni Ken', own: 1 } };
  /* skills: { key: [name, hint, ...questions] } */
  function add(id, tp) {
    const ks = Object.keys(tp.skills).map(k => { const full = id + '.' + k, [n, hint, ...qs] = tp.skills[k]; SKILLS[full] = n; BANK[full] = qs; return { k: full, hint }; });
    TOPICS[id] = { ...tp, lab: [].concat(tp.lab), use: [].concat(tp.use), skills: ks.map(x => x.k), guided: mix([...ks, ...ks]).slice(0, 4).sort((a, b) => ks.findIndex(x => x.k === a.k) - ks.findIndex(x => x.k === b.k)) };
  }
  function fromLesson(id, l, near) {
    const q = l.q.map(a => () => Q(a[0], a[1], a.slice(2), l.p.find(f => a[1].split(' ').some(w => w.length > 4 && f.toLowerCase().includes(w.toLowerCase()))) || l.p[0]));
    const others = near.filter(o => o.t !== l.t), flow = (l.dia || '').startsWith('flow:') ? l.dia.slice(5).split('>') : [];
    q.push(() => Q(`Which one is about “${l.t}”?`, pick(l.p), mix(others).slice(0, 3).map(o => pick(o.p)), l.ex));
    SKILLS[id] = l.t; BANK[id] = q;
    const sort = () => { const o = pick(others); return { kind: 'sort', t: 'Which lesson is it?', say: '“Two lessons, one messy notebook. Put every note where it belongs.”', bins: [l.t, o.t], items: [...l.p.map(x => [x, 0]), [l.ex, 0], ...o.p.map(x => [x, 1]), [o.ex, 1]], n: 6, k: id, en: 1 }; };
    TOPICS[id] = { t: l.t, basic: 1, l, skills: [id], guided: [0, 1].map(() => ({ k: id, hint: l.say[0] })), near, lab: [...(new Set(flow).size > 2 && new Set(flow).size === flow.length ? [{ kind: 'order', sets: [{ q: `Put the steps of “${l.t}” in order.`, steps: flow, why: l.ex }], k: id }] : []), sort] };
  }

  /* ---------- Screen ---------- */
  const CSS = `
.ar{--red:#c9202f;--yel:#ffd23c;--blu:#123f8c;--ink:#1b1626;--pap:#fff6df;--ok:#1f7a45;container-type:size;position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;background:#24503f;color:var(--ink);font:500 17px/1.35 'Barlow Semi Condensed','Barlow SC',system-ui,sans-serif;touch-action:auto;user-select:none}
.ar *{box-sizing:border-box;margin:0}.ar [hidden]{display:none!important}
.ar button{font:inherit;color:inherit;border:0;cursor:pointer;min-height:44px}
.ar :focus-visible{outline:4px solid var(--yel);outline-offset:2px}
.ar header{display:flex;align-items:center;gap:12px;background:var(--red);color:#fff;border-bottom:4px solid var(--yel);padding:5px 10px 5px 14px;flex:none}
.ar header b{font:400 17px/1.1 Bungee,Impact,sans-serif;color:var(--yel);flex:1}
.ar header button{background:var(--ink);color:#fff;border-radius:9px;padding:0 14px;font-weight:700}
.ar .dots{display:flex;gap:5px}.ar .dots i{width:12px;height:12px;border-radius:50%;background:#7d0f1b}.ar .dots .y{background:var(--yel)}.ar .dots .n{background:#fff}
.ar main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:14px;padding:12px}
.ar .l,.ar .r{min-height:0;overflow-y:auto}.ar .l{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff}
.ar .r{background:var(--pap);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:9px}
.ar.one main{grid-template-columns:minmax(0,820px);justify-content:center}.ar.one .r{align-self:center;max-height:100%}
.ar h2{font:400 21px/1.1 Bungee,Impact,sans-serif;color:var(--red)}.ar .who{font-weight:700;color:var(--blu)}
.ar .pc{width:100%;flex:1;min-height:0;display:flex}.ar .pc svg{width:100%;height:100%;display:block}
.ar .p .ring{fill:none;stroke:var(--yel);stroke-width:6;opacity:0}.ar .p.sel .ring,.ar .p:focus-visible .ring{opacity:1}.ar .p:focus{outline:none}.ar .p.seen .ring{opacity:.35}.ar .p.bad .ring{stroke:#ff6b78;opacity:1}.ar .p[role]{cursor:pointer}.ar .p.gone{opacity:.13}
.ar .on .fan{transform-origin:129px 95px;animation:arfan .7s linear infinite}@keyframes arfan{to{transform:rotate(360deg)}}
.ar .kit{background:#dbe8ff;border-radius:9px;padding:8px 12px}
.ar .opts{display:grid;gap:7px}.ar .opts button,.ar .shop button{background:#fff;border:2px solid #cdbf9d;border-radius:10px;padding:8px 12px;text-align:left;font-weight:700;line-height:1.2}
.ar .opts button:disabled{cursor:default}.ar .opts .ok{background:#d6f0dd;border-color:var(--ok);color:#0f4a29}.ar .opts .no{background:#fbdcdf;border-color:var(--red);color:#7d0f1b}
.ar .go{background:var(--yel);border-radius:10px;padding:10px 16px;font:400 16px/1.1 Bungee,Impact,sans-serif;box-shadow:0 4px 0 #a87a00;align-self:flex-start}.ar .go:disabled{background:#ddd2b8;box-shadow:none;color:#6f6650;cursor:default}
.ar .r>.go{position:sticky;bottom:0;flex:none}
@container (min-width:1000px) and (min-height:600px){.ar{font-size:21px}.ar h2{font-size:28px}.ar .shop small,.ar .tabs button{font-size:18px}.ar .go{font-size:19px}.ar.one main{grid-template-columns:minmax(0,980px)}.ar .r{padding:24px 28px;gap:13px}}
.ar .alt{background:var(--blu);color:#fff;border-radius:10px;padding:8px 14px;font-weight:700;align-self:flex-start}
.ar .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ar .why{border-radius:10px;padding:9px 12px;background:#fff}.ar .why b{display:block}
.ar .tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}.ar .tabs button{background:#e9dcba;border-radius:8px;padding:2px;font-weight:700;font-size:15px}.ar .tabs .on{background:var(--blu);color:#fff}.ar .tabs .has:not(.on){background:#cfe6cf}
.ar .shop{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.ar .shop small{display:block;font-weight:500;font-size:15px}.ar .shop .on{border-color:var(--blu);background:#dbe8ff}.ar .shop em{font-style:normal;float:right;margin-left:8px}
.ar .need{background:rgba(0,0,0,.28);border-radius:10px;padding:8px 12px;width:100%;flex:none}.ar .need b{color:var(--yel)}
.ar ul{list-style:none;padding:0;display:grid;gap:5px}.ar li{padding:6px 11px;border-radius:8px;background:#d6f0dd}.ar li.x{background:#fbdcdf}.ar li b{margin-right:4px}
.ar .big{font:400 52px/1 Bungee,Impact,sans-serif;color:var(--blu)}
.ar .note{background:#fff;border-radius:10px;padding:8px 12px}.ar .note p+p{margin-top:5px}
@container (min-width:641px){.ar.one .opts,.ar .opts.two{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (max-width:640px){.ar main{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,.62fr) minmax(0,1fr)}.ar.one main{grid-template-rows:minmax(0,1fr)}.ar .tabs{grid-template-columns:repeat(3,minmax(0,1fr))}.ar .shop{grid-template-columns:minmax(0,1fr)}}
@container (max-height:400px){.ar .r>.go{align-self:stretch;box-shadow:0 0 0 7px var(--pap);flex:none}.ar{font-size:16px;line-height:1.28}.ar h2{font-size:18px}.ar .big{font-size:40px}.ar .opts button,.ar .shop button{padding:5px 10px}.ar li{padding:3px 10px}.ar ul{gap:3px}.ar .note{padding:6px 10px}.ar .r{padding:10px 12px;gap:7px}.ar main{padding:8px}.ar header button{min-height:38px}}
.ar .tiles{width:100%;flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.ar .tiles button{background:#2f6a54;color:#fff;border:3px solid #7fb8a2;border-radius:12px;font:400 17px/1.1 Bungee,Impact,sans-serif;padding:8px;overflow-wrap:anywhere}.ar .tiles .seen{background:#1b4636}.ar .tiles .sel{background:var(--yel);color:var(--ink);border-color:#fff}
.ar .view{width:100%;flex:1;min-height:0;overflow:auto;background:#fff;color:var(--ink);border-radius:12px;padding:12px;font-size:16px}.ar .view p+p{margin-top:5px}.ar .view pre{font:600 15px/1.45 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;background:#1b1626;color:#fff;border-radius:8px;padding:8px 10px;margin-bottom:9px}.ar .view table{border-collapse:collapse;width:100%}.ar .view td,.ar .view th{border:1px solid #c9bfa8;padding:3px 7px;text-align:left}
.ar .slots{display:grid;gap:8px}.ar .slots p{font-weight:700;color:var(--blu)}.ar .slots .opts{margin-top:3px}.ar .slots .on{background:#dbe8ff;border-color:var(--blu)}.ar .slots small{display:block;font-weight:500}
.ar .bins{display:flex;flex-wrap:wrap;gap:9px}.ar .bins button{flex:1 1 180px;background:var(--blu);color:#fff;border-radius:10px;padding:10px;font-weight:700;min-height:56px}
.ar .item{font-size:1.2em;font-weight:700;background:#fff;border-radius:10px;padding:14px}
@media(prefers-reduced-motion:reduce){.ar .on .fan{animation:none}}`;

  async function open(type, o) {
    const st = o.state, day = o.day || 0, id = o.topic || 'it-0', TP = TOPICS[id], EN = TP.basic; R = o.seed == null ? Math.random : rng(o.seed + day * 101);
    if (!document.getElementById('arcss')) { const s = el('style', '', CSS); s.id = 'arcss'; document.head.append(s); }
    const T = { warmup: 'Warm-up', learn: TP.t, try: 'Guided practice', lab: TP.own ? TP.lab : 'Lab: ' + TP.t, check: 'Weekly check', use: TP.own ? TP.use : 'Town task', exam: 'Term exam', summer: 'Summer class' };
    const root = el('div', 'ar'), dots = el('div', 'dots'), x = el('button', '', 'Umalis'), L = el('div', 'l'), P = el('div', 'r'), main = el('main', '', null, [L, P]);
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', T[type]); P.setAttribute('aria-live', 'polite');
    root.append(el('header', '', null, [el('b', '', T[type]), dots, x]), main); o.box.append(root);
    let quit; const closed = new Promise(r => quit = r); x.onclick = () => quit(null);
    const show = (...k) => { P.replaceChildren(...k.filter(Boolean)); P.scrollTop = 0; };
    const go = (text, cls = 'go') => { const b = el('button', cls, text); const p = new Promise(r => b.onclick = r); return [b, p]; };
    const one = v => { root.classList.toggle('one', v); L.hidden = v; };
    const setDots = a => dots.replaceChildren(...a.map(v => el('i', v === 1 ? 'y' : v === 0 ? 'n' : '')));

    /* one question, with a second try when it is practice */
    async function question(q, head, opt = {}) {
      let tries = 0;
      while (true) {
        const box = el('div', 'opts'), why = el('div', 'why'), [next, done] = go('Sunod'); why.hidden = next.hidden = true;
        const hint = opt.hint && el('button', 'alt', 'Hint'); if (hint) hint.onclick = () => { hint.replaceWith(el('p', 'kit', opt.hint)); };
        show(head && el('p', 'who', head), el('p', '', q.q), hint, box, why, next);
        const ok = await new Promise(r => q.opts.forEach(a => { const b = el('button', '', a.t); b.onclick = () => r([a, b]); box.append(b); }));
        tries++; const right = !!ok[0].ok, again = !right && opt.retry && tries < 2;
        [...box.children].forEach((b, i) => { b.disabled = true; if (q.opts[i].ok && !again) b.classList.add('ok'); });
        if (!right) ok[1].classList.add('no');
        why.append(el('b', '', right ? pick(['Tama!', 'Ayos!', 'Kuha mo!']) : again ? 'Hindi pa. Isipin ulit.' : 'Hindi pa, pero babalikan natin ito.'), again ? el('span', '', opt.hint || 'Basahin ulit ang tanong.') : opt.quiet ? '' : el('span', '', q.why));
        why.hidden = next.hidden = false; if (hint) hint.hidden = true; next.textContent = again ? 'Subukan ulit' : 'Sunod'; next.focus({ preventScroll: true }); why.scrollIntoView({ block: 'nearest' });
        await done; if (!again) return { ok: right, tries };
      }
    }
    async function quiz(list, head, opt = {}) {
      const res = list.map(() => null); setDots(res); let sum = 0;
      for (let i = 0; i < list.length; i++) {
        const a = await question(list[i], `${head} ${i + 1} ng ${list.length}`, { ...opt, hint: list[i].hint });
        mark(st, list[i].k, a.ok && a.tries === 1, day); res[i] = a.ok ? 1 : 0; setDots(res); sum += a.ok ? a.tries > 1 ? .6 : 1 : 0;
      }
      return Math.round(sum / list.length * 100);
    }
    async function end(score, title, text, extra) { one(true); const [b, p] = go('Tapos'); show(el('h2', '', title), score == null ? null : el('div', 'big', score + '%'), el('p', '', text), extra, b); b.focus({ preventScroll: true }); await p; return { type, topic: id, score }; }
    const weak = () => { const w = (o.topics ? o.topics.flatMap(t => TOPICS[t].skills) : TP.skills).filter(k => st.skills?.[k]?.seen && st.skills[k].box === 0); return w.length && type !== 'exam' ? el('p', 'kit', 'Babalik sa susunod na warm-up: ' + w.map(k => SKILLS[k]).join(', ') + '.') : null; };

    const RUN = {
      async learn() {
        if (TP.basic) return basicLearn(); if (!TP.own) return tileLearn();
        const pc = pcArt({ tap: 1 }), keys = ['board', 'cool', 'ram', 'ssd', 'gpu', 'psu', 'cpu'], seen = new Set(); let lifted = 0;
        pc.querySelector('[data-part=cpu]').style.pointerEvents = 'none';
        L.append(pc); setDots(keys.map(() => null));
        show(el('h2', '', 'Buksan natin ang PC'), el('p', 'who', 'Prof. Santos'), el('p', '', '“Huwag munang mag-memorize. I-tap ninyo ang bawat part, at isipin kung ano ang mangyayari kapag nawala ito.”'), el('p', 'kit', 'I-tap ang 7 parts. Nasa ilalim ng cooler ang CPU.'));
        await new Promise(done => tapPart(pc, k => {
          if (k === 'cool' && seen.has('cool') && !lifted) { lifted = 1; pc.querySelector('[data-part=cool]').classList.add('gone'); pc.querySelector('[data-part=cool]').style.pointerEvents = 'none'; pc.querySelector('[data-part=cpu]').style.pointerEvents = ''; k = 'cpu'; }
          seen.add(k); ring(pc, k); pc.querySelector(`[data-part=${k}]`).classList.add('seen'); setDots(keys.map((_, i) => i < seen.size ? 1 : null));
          const all = seen.size === 7, b = el('button', 'go', 'Subukan mo naman'); b.onclick = done; b.hidden = !all;
          show(el('h2', '', PARTS[k].n), el('p', '', PARTS[k].d), el('p', 'kit', 'Sa kusina: ' + PARTS[k].k), k === 'cool' && !lifted ? el('p', 'who', 'I-tap ulit ang cooler para iangat ito at makita ang CPU.') : all ? null : el('p', '', `${7 - seen.size} pa ang hindi mo nabubuksan.`), b);
        }));
        const find = mix([['cpu', 'I-tap ang sumusunod sa instructions ng program.', 'cpu'], ['ram', 'Nag-brownout! I-tap ang part na nabura ang laman.', 'ram'], ['ssd', 'I-tap ang part kung saan naka-save ang files mo.', 'storage'], ['psu', 'I-tap ang part na nagbibigay ng kuryente sa lahat.', 'power']]); let ok = 0; const res = find.map(() => null); setDots(res);
        pc.querySelectorAll('.p').forEach(g => g.classList.remove('sel', 'seen'));
        for (let i = 0; i < find.length; i++) {
          const [part, text, k] = find[i]; ring(pc, '');
          show(el('p', 'who', `Hanapin ${i + 1} ng ${find.length}`), el('h2', '', text), el('p', '', 'Pumili sa picture.'));
          const got = await new Promise(r => tapPart(pc, r)); const right = got === part; mark(st, k, right, day); ok += right; res[i] = +right; setDots(res); ring(pc, part);
          const [b, p] = go('Sunod'); show(el('h2', '', right ? 'Tama!' : `${PARTS[part].n} ang sagot`), right ? null : el('p', '', `${PARTS[got].n} ang na-tap mo. ${PARTS[got].d}`), el('p', right ? '' : 'kit', `${PARTS[part].n}: ${PARTS[part].d}`), b); tapPart(pc, () => {}); await p;
        }
        return end(Math.round(ok / 4 * 100), 'Lecture saved sa Notes', '“Bukas, gagamitin natin ang mga ito sa totoong problema.”', weak());
      },
      async try() {
        one(true); const s = await quiz(TP.guided.map(g => ({ ...ask(st, g.k), hint: g.hint })), 'Problem', { retry: 1 });
        return end(s, 'Tapos ang practice', s >= 75 ? '“Handa ka na sa lab.”' : '“Ayos lang magkamali ngayon. Kaya nga may practice.”', weak());
      },
      async lab() {
        if (!TP.own) return stages(TP.lab);
        const c = o.client != null ? CLIENTS[o.client] : pick(CLIENTS), b = {}, names = { cpu: 'CPU', board: 'Board', ram: 'RAM', ssd: 'SSD', gpu: 'Graphics', psu: 'Power' }; let tab = 'cpu', fails = 0, missed = new Set();
        const need = el('div', 'need'), holder = el('div', 'pc'); L.append(holder, need);
        const draw = (on, bad) => { const pc = pcArt({ on, only: Object.keys(b).filter(k => b[k] && !b[k].none).concat(b.cpu ? 'cool' : []) }); pc.style.flex = '1'; if (bad) pc.querySelector(`[data-part=${bad}]`)?.classList.add('bad'); L.firstChild.replaceWith(pc); need.replaceChildren(el('b', '', c.n + ': '), `${c.cores}+ cores, ${c.ram}+ GB RAM, ${gb(c.ssd)}+ storage${c.gpu ? ', graphics card' : ''}. `, el('b', '', `${peso(cost(b))} sa ${peso(c.max)}`)); };
        draw(); const [b0, p0] = go('Simulan'); show(el('h2', '', `Order ni ${c.n}`), el('p', '', c.say), el('p', 'kit', 'May case, cooler at monitor na. Pumili ng parts na tugma sa isa’t isa, sapat sa kailangan, at pasok sa budget.'), b0); await p0;
        while (true) {
          const rows = await new Promise(done => {
            const view = () => {
              const tabs = el('div', 'tabs'), shop = el('div', 'shop');
              Object.keys(SHOP).forEach(k => { const t = el('button', (k === tab ? 'on ' : '') + (b[k] ? 'has' : ''), names[k]); t.onclick = () => { tab = k; view(); }; tabs.append(t); });
              SHOP[tab].forEach(x => { const t = el('button', b[tab] === x ? 'on' : ''); t.setAttribute('aria-pressed', b[tab] === x); t.append(el('em', '', x.p ? peso(x.p) : 'Libre'), x.n); if (info(tab, x)) t.append(el('small', '', info(tab, x))); t.onclick = () => { b[tab] = x; const order = Object.keys(SHOP), nx = order.slice(order.indexOf(tab) + 1).find(k => !b[k]) || order.find(k => !b[k]); if (nx) tab = nx; draw(); view(); }; shop.append(t); });
              const go2 = el('button', 'go', 'I-on ang PC'), left = Object.keys(SHOP).filter(k => !b[k]).length; go2.disabled = left > 0; go2.onclick = () => done(test(c, b)); show(tabs, shop, el('div', 'row', null, [go2, left ? el('span', '', `${left} part pa ang pipiliin`) : null]));
            }; view();
          });
          const bad = rows.find(r => !r.ok); draw(!bad, bad?.part); rows.forEach(r => { if (!r.ok && r.k) missed.add(r.k); });
          const [n, p] = go(bad ? 'Ayusin' : 'Ibigay sa client'); show(el('h2', '', bad ? 'Hindi pa handa' : 'Bumukas!'), el('ul', '', null, (bad ? rows.filter(r => !r.ok) : rows).map(r => el('li', r.ok ? '' : 'x', r.ok ? r.y : r.x))), n); await p;
          if (!bad) break; fails++; if (bad.part) tab = bad.part;
        }
        ['fit', 'power', 'ram', 'storage'].forEach(k => mark(st, k, !missed.has(k), day)); const s = Math.max(60, 100 - fails * 10);
        return end(s, `Masaya si ${c.n}`, fails ? `Nakuha mo pagkatapos ng ${fails} ${fails > 1 ? 'ayos' : 'ayos'}. Ganyan talaga sa totoong shop: test, basahin, ayusin.` : 'Isang subok lang! Binasa mo muna bago bumili.', el('p', 'kit', 'Tandaan: socket, DDR, watts, budget. Iyan ang apat na tinitingnan bago bumili.'));
      },
      async check() {
        one(true); const ks = mix(TP.skills), w = ks.filter(k => st.skills?.[k]?.seen && st.skills[k].box === 0), old = mix(due(st, day).filter(k => !TP.skills.includes(k))); let list = [...new Set([...w, ...ks, ...old])].slice(0, 5); while (list.length < 5) list.push(list[list.length % Math.max(1, ks.length)]);
        const s = await quiz(mix(list).map(k => ask(st, k)), 'Tanong'); return end(s, s >= 75 ? 'Pasado!' : 'Kulang pa nang konti', s >= 75 ? '“Magaling. Naiintindihan mo, hindi mo lang minemorize.”' : '“Hindi pa tapos ang laban. May warm-up tayo sa susunod na klase.”', weak());
      },
      async warmup() {
        one(true); const list = due(st, day).slice(0, 3); if (!list.length) return end(null, 'Walang babalikan', 'Wala kang kailangang balikan ngayon. Diretso sa lesson!');
        const s = await quiz(list.map(k => ask(st, k)), 'Balik-aral'); return end(s, 'Tapos ang warm-up', 'Ang nakuha mo ay babalik pagkatapos ng mas mahabang panahon. Ang hindi, bukas agad.', weak());
      },
      /* 16 questions from the whole term, then 2 hands-on tasks */
      async exam() {
        one(true); const ts = o.topics, ks = ts.map(t => mix(TOPICS[t].skills)), list = []; for (let i = 0; list.length < 16; i++) { const a = ks[i % ks.length]; list.push(a[Math.floor(i / ks.length) % a.length]); }
        const q = await quiz(list.map(k => ask(st, k)), 'Tanong', { quiet: 1 }), hands = []; one(false);
        for (const t of mix(ts.filter(t => !TOPICS[t].own)).slice(0, 2)) { const a = TOPICS[t].lab; hands.push(await stage(pick(a))); }
        const h = hands.reduce((a, b) => a + b, 0) / hands.length, s = Math.round(q * .7 + h * .3);
        return end(s, s >= 75 ? 'Pasado!' : 'Bagsak', `Tanong: ${q}%. Hands-on: ${Math.round(h)}%.`, null);
      },
      /* only what the player has not learned yet, with help, until 75 */
      async summer() {
        one(true); const all = o.topics.flatMap(t => TOPICS[t].skills), need = all.filter(k => !st.skills?.[k]?.ok || st.skills[k].box < 2), list = mix(need.length >= 6 ? need : [...need, ...mix(all.filter(k => !need.includes(k)))]).slice(0, 8);
        const s = await quiz(list.map(k => ({ ...ask(st, k), hint: TP.hints?.[k] || '' })), 'Balik-aral', { retry: 1 }); return end(s, s >= 75 ? 'Nakabawi ka!' : 'Hindi pa sapat', s >= 75 ? '“Iba ang nahuli sa sumuko. Tandaan mo ’yan.”' : '“Hindi pa handa. Ayokong ipasa ka nang hindi mo naiintindihan.”', weak());
      },
      async use() {
        if (!TP.own) return stages(TP.use || [() => ({ ...TP.lab.at(-1)(), t: 'Help a classmate', say: '“I missed class. Can you help me fix my notes?”' })]);
        const key = o.fault || pick(Object.keys(FAULTS)), f = FAULTS[key], log = el('div', 'note'), did = new Set(); let wrong = 0; const pc = pcArt({ on: key !== 'plug' && key !== 'heat' }); L.append(pc, el('p', 'need', 'Nakapatay at nakatanggal sa saksakan ang PC bago mo galawin ang loob nito.'));
        const [b0, p0] = go('Simulan ang check'); show(el('h2', '', 'May problema si Ken'), el('p', 'who', 'Ken'), el('p', '', f.start + ' “Ikaw na ang IT, ’di ba?”'), el('p', 'kit', 'Mag-test muna bago manghula. Isa-isa lang, at basahin ang resulta.'), b0); await p0;
        let msg = null;
        while (true) {
          const a = await new Promise(r => {
            const box = el('div', 'shop'), fix = el('button', 'go', 'Alam ko na ang sira'); fix.disabled = !did.size; fix.onclick = () => r('fix');
            Object.keys(TESTS).filter(t => !did.has(t)).forEach(t => { const b = el('button', '', TESTS[t]); b.onclick = () => r(t); box.append(b); });
            show(msg, did.size ? log : el('h2', '', 'Ano ang una mong gagawin?'), box, fix); msg = null;
          });
          if (a !== 'fix') { did.add(a); log.prepend(el('p', '', null, [el('b', '', TESTS[a] + ': '), f[a]])); ring(pc, { ram: 'ram', fan: 'cool', plug: 'psu' }[a] || ''); continue; }
          const g = await new Promise(r => { const box = el('div', 'opts two'), back = el('button', 'alt', 'Mag-test pa'); mix(Object.keys(FAULTS)).forEach(k => { const b = el('button', '', FAULTS[k].fix); b.onclick = () => r(k); box.append(b); }); back.onclick = () => r(null); show(el('h2', '', 'Ano ang aayusin mo?'), log, box, back); });
          if (!g) continue; if (g === key) break; wrong++; msg = el('p', 'kit', `Sinubukan mo: “${FAULTS[g].fix}.” Pareho pa rin ang problema. Basahin ulit ang mga resulta.`);
        }
        const proof = f.key.some(t => did.has(t)); mark(st, f.k, !wrong, day); mark(st, 'fix', !wrong && proof, day);
        const s = Math.max(60, 100 - wrong * 15 - Math.max(0, did.size - 3) * 5 - (proof ? 0 : 15)); one(true);
        return end(s, 'Gumana ulit!', `“Ang galing! Libre kita ng taho.” ${f.why}`, el('p', 'kit', proof ? `${did.size} test ang ginamit mo, at may patunay ka bago mag-ayos.` : 'Tama ang hula mo, pero wala ka pang patunay. Sa susunod, hanapin muna ang ebidensiya.'));
      }
    };

    /* ---------- Handmade topics: tap a card, then find it ---------- */
    async function tileLearn() {
      const box = el('div', 'tiles'), seen = new Set(), res = TP.parts.map(() => null); let tap = () => {}; L.append(box); setDots(res);
      const bs = TP.parts.map((p, i) => { const b = el('button', '', p[0]); b.onclick = () => tap(i); box.append(b); return b; }), sel = i => bs.forEach((b, j) => b.classList.toggle('sel', i === j));
      show(el('h2', '', TP.t), el('p', 'who', 'Prof. Santos'), el('p', '', TP.intro), el('p', 'kit', `I-tap ang ${TP.parts.length} cards.`));
      await new Promise(done => tap = i => { seen.add(i); sel(i); bs[i].classList.add('seen'); setDots(res.map((_, j) => j < seen.size ? 1 : null)); const all = seen.size === bs.length, b = el('button', 'go', 'Subukan mo naman'); b.onclick = done; b.hidden = !all; show(el('h2', '', TP.parts[i][0]), el('p', '', TP.parts[i][1]), el('p', 'kit', 'Halimbawa: ' + TP.parts[i][2]), all ? null : el('p', '', `${bs.length - seen.size} pa ang hindi mo nabubuksan.`), b); });
      const list = mix(TP.parts.map((_, i) => i)).slice(0, 4); let ok = 0; const r2 = list.map(() => null); setDots(r2); bs.forEach(b => b.className = '');
      for (let n = 0; n < list.length; n++) {
        const i = list[n]; sel(-1); show(el('p', 'who', `Hanapin ${n + 1} ng ${list.length}`), el('h2', '', 'Alin ito?'), el('p', 'item', TP.parts[i][3]), el('p', '', 'I-tap ang tamang card.'));
        const got = await new Promise(r => tap = r), right = got === i; ok += right; r2[n] = +right; setDots(r2); sel(i); tap = () => {};
        const [b, p] = go('Sunod'); show(el('h2', '', right ? 'Tama!' : TP.parts[i][0] + ' ang sagot'), right ? null : el('p', '', `${TP.parts[got][0]}: ${TP.parts[got][1]}`), el('p', 'kit', `${TP.parts[i][0]}: ${TP.parts[i][1]}`), b); await p;
      }
      return end(Math.round(ok / list.length * 100), 'Lecture saved sa Notes', '“Bukas, gagamitin natin ito sa totoong problema.”', null);
    }
    async function basicLearn() {
      one(true); const l = TP.l; setDots(l.p.map(() => null));
      for (let i = 0; i < l.p.length; i++) { const [b, p] = go('Next'); setDots(l.p.map((_, j) => j <= i ? 1 : null)); show(el('h2', '', l.t), el('p', 'item', l.p[i]), el('p', '', l.say[i]), b); await p; }
      const [b, p] = go('Try it'); show(el('h2', '', 'Example'), el('p', 'item', l.ex), b); await p;
      const s = await quiz([ask(st, id)], 'Recitation'); return end(s, 'Lecture saved sa Notes', s ? '“Good. Tomorrow we practice.”' : '“Read your notes tonight. We will come back to this.”', weak());
    }

    /* ---------- Labs and town tasks ---------- */
    async function stages(list) { const a = Array.isArray(list) ? list : [list], sc = []; for (const c of a) sc.push(await stage(c)); const s = Math.round(sc.reduce((x, y) => x + y, 0) / sc.length); return end(s, EN ? 'Done!' : s >= 90 ? 'Malinis ang gawa!' : 'Tapos na!', TP[type + 'End'] || (EN ? '“Good work. Keep your notes.”' : '“Salamat! Malaking tulong ito.”'), weak()); }
    async function stage(c) { if (typeof c === 'function') c = c(); L.replaceChildren(); setDots([]); return { build, diag, sort, order }[c.kind](c); }
    const mk = (k, ok) => k && mark(st, k.includes('.') || BANK[k] ? k : id + '.' + k, ok, day);
    const intro = async (c, t2) => { const [b, p] = go(EN ? 'Start' : 'Simulan'); show(el('h2', '', c.t), c.who && el('p', 'who', c.who), el('p', '', c.say), c.note && el('p', 'kit', c.note), b); await p; };

    /* choose one option in every slot until every test passes */
    async function build(c) {
      one(false); const b = {}, left = el('div', 'view'), miss = new Set(); let fails = 0; L.append(left, el('p', 'need', c.need));
      const draw = () => { const v = c.view ? c.view(b) : c.slots.map(s => el('p', '', null, [el('b', '', s.n + ': '), b[s.k] ? b[s.k].n : '...'])); left.replaceChildren(...[].concat(v)); }; draw(); await intro(c);
      let i = 0;
      while (true) {
        await new Promise(done => { const view = () => { const s = c.slots[i], box = el('div', 'opts two'), nav = el('div', 'row'), full = c.slots.every(x => b[x.k]);
          s.o.forEach(x => { const t = el('button', b[s.k] === x ? 'on' : '', x.n); if (x.d) t.append(el('small', '', x.d)); t.onclick = () => { b[s.k] = x; draw(); if (i < c.slots.length - 1) i++; view(); }; box.append(t); });
          if (i) { const a = el('button', 'alt', 'Bumalik'); a.onclick = () => { i--; view(); }; nav.append(a); } if (i < c.slots.length - 1 && b[s.k]) { const a = el('button', 'alt', 'Susunod'); a.onclick = () => { i++; view(); }; nav.append(a); }
          const g = el('button', 'go', c.run || 'Subukan'); g.hidden = !full; g.onclick = done; show(el('p', 'who', `${i + 1} ng ${c.slots.length}`), el('h2', '', s.n), el('div', 'slots', null, [box]), nav, g); }; view(); });
        const rows = c.test(b), bad = rows.filter(x => !x.ok); bad.forEach(x => x.k && miss.add(x.k));
        const [n, p] = go(bad.length ? 'Ayusin' : 'Tapos na'); show(el('h2', '', bad.length ? 'Hindi pa gumagana' : 'Gumana!'), el('ul', '', null, (bad.length ? bad : rows).map(x => el('li', x.ok ? '' : 'x', x.ok ? x.y : x.x))), n); await p;
        if (!bad.length) break; fails++; const f = c.slots.findIndex(s => s.k === bad[0].s); i = f < 0 ? 0 : f;
      }
      [...new Set(c.test(b).map(x => x.k).filter(Boolean))].forEach(k => mk(k, !miss.has(k))); return Math.max(60, 100 - fails * 10);
    }
    /* test one thing at a time, then choose the cause */
    async function diag(c) {
      one(false); const ks = Object.keys(c.faults), key = pick(ks), f = c.faults[key], log = el('div', 'view'), did = new Set(); let wrong = 0, msg = null; log.append(el('p', '', 'Wala pang test.')); L.append(log, el('p', 'need', c.safe || 'Isa-isang test. Basahin ang resulta bago mag-ayos.')); await intro({ ...c, say: f.say || c.say });
      while (true) {
        const a = await new Promise(r => { const box = el('div', 'shop'), fix = el('button', 'go', 'Alam ko na ang sira'); fix.disabled = !did.size; fix.onclick = () => r('fix'); Object.keys(c.tests).filter(t => !did.has(t)).forEach(t => { const b = el('button', '', c.tests[t]); b.onclick = () => r(t); box.append(b); }); show(msg, el('h2', '', did.size ? 'Ano pa ang titingnan mo?' : 'Ano ang una mong gagawin?'), box, fix); msg = null; });
        if (a !== 'fix') { if (!did.size) log.replaceChildren(); did.add(a); log.prepend(el('p', '', null, [el('b', '', c.tests[a] + ': '), f[a] || c.base[a]])); continue; }
        const g = await new Promise(r => { const box = el('div', 'opts'), back = el('button', 'alt', 'Mag-test pa'); mix(ks).forEach(k => { const b = el('button', '', c.faults[k].fix); b.onclick = () => r(k); box.append(b); }); back.onclick = () => r(null); show(el('h2', '', 'Ano ang aayusin mo?'), box, back); });
        if (!g) continue; if (g === key) break; wrong++; msg = el('p', 'kit', `Sinubukan mo: “${c.faults[g].fix}.” Pareho pa rin ang problema. Basahin ulit ang mga resulta.`);
      }
      const proof = Object.keys(c.tests).some(t => did.has(t) && f[t] && f[t] !== c.base[t]); mk(c.k, !wrong && proof);
      const [b, p] = go('Sunod'); show(el('h2', '', 'Gumana ulit!'), el('p', '', f.why), el('p', 'kit', proof ? 'May patunay ka bago mag-ayos. Ganyan ang tunay na IT.' : 'Tama ang hula, pero walang patunay. Sa susunod, hanapin muna ang ebidensiya.'), b); await p;
      return Math.max(60, 100 - wrong * 15 - Math.max(0, did.size - 3) * 5 - (proof ? 0 : 15));
    }
    async function sort(c) {
      one(true); await intro(c); const list = mix(c.items).slice(0, c.n || 8); if (!c.bins.every((_, i) => list.some(x => x[1] === i))) list[0] = pick(c.items.filter(x => !list.includes(x) && !list.slice(1).some(y => y[1] === x[1])));
      const res = list.map(() => null); let ok = 0; setDots(res);
      for (let i = 0; i < list.length; i++) {
        const x = list[i], bins = el('div', 'bins'); show(el('p', 'who', `${i + 1} ${c.en ? 'of' : 'ng'} ${list.length}`), el('p', 'item', x[0]), bins);
        const got = await new Promise(r => c.bins.forEach((n, j) => { const b = el('button', '', n); b.onclick = () => r(j); bins.append(b); })), right = got === x[1]; ok += right; res[i] = +right; setDots(res);
        const [b, p] = go(c.en ? 'Next' : 'Sunod'); show(el('h2', '', right ? (c.en ? 'Correct!' : 'Tama!') : `${c.bins[x[1]]}`), el('p', 'item', x[0]), x[2] && el('p', 'kit', x[2]), b); await p;
      }
      mk(c.k, ok / list.length >= .75); return Math.round(ok / list.length * 100);
    }
    async function order(c) {
      one(true); const s = pick(c.sets); let at = 0, miss = 0; const pool = mix(s.steps); if (pool.every((x, i) => x === s.steps[i])) pool.push(pool.shift()); let msg = null; setDots(s.steps.map(() => null));
      while (at < s.steps.length) {
        const x = await new Promise(r => { const box = el('div', 'opts'); pool.forEach(t => { const b = el('button', '', t); b.onclick = () => r(t); box.append(b); }); show(el('h2', '', s.q), at ? el('p', 'kit', s.steps.slice(0, at).map((t, i) => `${i + 1}. ${t}`).join('   ')) : null, msg, el('p', 'who', EN ? `What is step ${at + 1}?` : `Ano ang pang-${at + 1}?`), box); });
        if (x === s.steps[at]) { at++; pool.splice(pool.indexOf(x), 1); msg = null; setDots(s.steps.map((_, i) => i < at ? 1 : null)); } else { miss++; msg = el('p', 'why', EN ? 'Not yet. Something has to happen before that.' : 'Hindi pa. May kailangang mauna riyan.'); }
      }
      mk(c.k, miss < 2); const [b, p] = go(EN ? 'Next' : 'Sunod'); show(el('h2', '', EN ? 'In order!' : 'Tamang pagkakasunod!'), el('ul', '', null, s.steps.map((t, i) => el('li', '', `${i + 1}. ${t}`))), el('p', 'kit', s.why), b); await p; return Math.max(60, 100 - miss * 8);
    }
    const out = await Promise.race([RUN[type](), closed]); root.remove(); R = Math.random; return out;
  }
  const notes = (st, id) => TOPICS[id].skills.map(k => ({ name: SKILLS[k], status: status(st, k) }));
  return { open, add, fromLesson, TOPICS, notes, SKILLS, PARTS, status, due, mark, make: { Q, pick, int, mix, peso, el }, _: { BANK, SHOP, CLIENTS, FAULTS, TESTS, test, cost, rng, setR: f => R = f } };
})();
if (typeof module !== 'undefined') module.exports = Aral;
