/* Aral o Laro: the labs on the Play online page. Loaded after aral.js */
{
const { Q, pick, int, mix, peso, el } = Aral.make, P = (...t) => el('p', '', null, t), B = t => el('b', '', t);
const row = (s, k, ok, y, x) => ({ s, k, ok: !!ok, y, x });

/* ---------------------------------------------------------------- Midterm 3 */
const menuView = o => { const d = el('div'), h = el(o.title || 'p', '', 'Karinderya ni Aling Nena'); h.style.cssText = `margin:0 0 6px;font-size:${o.title === 'h1' ? 24 : 16}px;font-weight:${o.title === 'h1' ? 700 : 400}`; d.append(h);
  const items = [['Adobo', 75], ['Sinigang', 85], ['Kanin', 15]]; if (o.list === 'ul') { const u = document.createElement('ul'); u.style.cssText = 'display:block;list-style:disc;padding-left:22px;margin:0'; items.forEach(i => { const l = document.createElement('li'); l.style.cssText = 'background:none;padding:0;color:' + (o.color || '#111'); l.textContent = `${i[0]}, ₱${i[1]}`; u.append(l); }); d.append(u); } else if (o.list) { const p = el('p', '', items.map(i => `${i[0]} ₱${i[1]}`).join(' ')); p.style.color = o.color || '#111'; d.append(p); }
  if (o.a) { const a = el('span', '', 'Mag-order'); a.style.cssText = 'display:inline-block;margin-top:8px;' + (o.a === 'link' ? 'color:#0645ad;text-decoration:underline' : ''); d.append(a); } return d; };
Aral.add('it-6', { t: 'Web pages', intro: '“Ang website ay parang bahay. HTML ang pader, CSS ang pintura, JavaScript ang kuryente.”',
  parts: [
    ['HTML', 'Sinasabi kung ano ang bawat bahagi: heading, list, link, picture.', '<h1>Menu</h1>', 'Nagbibigay ng istruktura at kahulugan sa page.'],
    ['CSS', 'Nagtatakda ng kulay, laki at puwesto.', 'color: red;', 'Ito ang babaguhin mo kung ayaw mo ng kulay.'],
    ['JavaScript', 'Nagpapagalaw at nagre-react kapag may pinindot.', 'kinukuwenta ang total ng order.', 'May nangyayari pagpindot mo ng button dahil dito.'],
    ['Link', 'Dinadala ka sa ibang page. Gumagamit ng <a> at href.', '<a href="order.html">Mag-order</a>', 'Tag na nagdadala sa iyo sa ibang page.']],
  skills: {
    html: ['HTML', 'Anong tag ang may tamang kahulugan?',
      () => Q('Aling code ang tamang pangunahing heading?', '<h1>Menu</h1>', ['<h1>Menu', 'h1(Menu)', '<menu heading>'], 'May bukas na <h1> at may sara na </h1>.'),
      () => Q('Aling tag ang para sa listahan ng ulam?', '<ul> na may <li>', ['<h1> sa bawat ulam', '<img>', '<title>'], '<ul> ang listahan, <li> ang bawat laman.'),
      () => Q('Saan nakasulat ang pupuntahan ng link?', 'Sa href', ['Sa color', 'Sa <li>', 'Sa alt'], '<a href="pupuntahan">salita</a>')],
    css: ['CSS', 'Itsura ang binabago ng CSS.',
      () => { const c = pick(['red', 'blue', 'green']); return Q(`Aling CSS ang magpapakulay ng text ng ${c}?`, `color: ${c};`, [`text = ${c}`, `<${c}>`, `font: ${c}px;`], 'Property, colon, value, semicolon.'); },
      () => Q('Alin ang pinakamadaling basahin?', 'Itim na text sa puti', ['Dilaw na text sa puti', 'Light gray sa puti', 'Pula sa berde'], 'Kailangan ng malakas na contrast, lalo na sa ilalim ng araw.'),
      () => Q('Gusto mong lumaki ang title. Ano ang babaguhin?', 'font-size', ['href', 'alt', 'src'], 'CSS property ang font-size.')],
    people: ['Para sa lahat', 'Isipin ang gumagamit: maliit ang phone, mahina ang mata.',
      () => Q('Para saan ang alt text ng picture?', 'Para malaman ng hindi makakita kung ano ang picture', ['Para gumanda ang kulay', 'Para bumilis ang Wi-Fi', 'Para hindi ma-copy'], 'Binabasa ito ng screen reader, at lumalabas kapag hindi nag-load ang picture.'),
      () => Q('Karamihan ng customers ay naka-phone. Ano ang unang dapat subukan?', 'Kung nababasa ang page sa maliit na screen', ['Kung maganda sa projector', 'Kung may music', 'Kung maraming animation'], 'Subukan kung saan talaga ito gagamitin.'),
      () => Q('Alin ang pinakamalinaw na text ng link?', 'Tingnan ang menu', ['Click here', 'Dito', 'Link 1'], 'Dapat malaman ng tao ang pupuntahan bago pumindot.')] },
  lab: { kind: 'build', t: 'Unang web page', say: '“Totoong HTML at CSS ito. Pumili, at tingnan ang page sa kaliwa.”', note: 'Gawin ang menu ni Aling Nena.', need: 'Malinaw na title, tamang listahan, nababasang kulay, gumaganang link.', run: 'Buksan ang page',
    slots: [
      { k: 'title', n: 'Title ng page', o: [{ n: '<p>Karinderya ni Aling Nena</p>', v: 'p' }, { n: '<h1>Karinderya ni Aling Nena</h1>', v: 'h1', ok: 1 }] },
      { k: 'list', n: 'Mga ulam', o: [{ n: '<ul><li>Adobo, ₱75</li> ...</ul>', v: 'ul', ok: 1 }, { n: '<p>Adobo ₱75 Sinigang ₱85 ...</p>', v: 'p' }] },
      { k: 'css', n: 'Kulay ng mga ulam', o: [{ n: 'li { color: #ffee88; }', v: '#ffee88' }, { n: 'li { color: #222222; }', v: '#222', ok: 1 }] },
      { k: 'a', n: 'Link para mag-order', o: [{ n: '<a>Mag-order</a>', v: 'dead' }, { n: '<a href="order.html">Mag-order</a>', v: 'link', ok: 1 }, { n: '<p href="order.html">Mag-order</p>', v: 'dead' }] }],
    view: b => [el('pre', '', ['title', 'list', 'css', 'a'].map(k => b[k] ? b[k].n : '...').join('\n')), menuView({ title: b.title?.v, list: b.list?.v, color: b.css?.v, a: b.a?.v })],
    test: b => [row('title', 'html', b.title.ok, 'Alam ng browser at screen reader kung ano ang title.', 'Mukhang ordinaryong text ang title. Heading ang kailangan.'), row('list', 'html', b.list.ok, 'Isang linya ang bawat ulam.', 'Dikit-dikit ang mga ulam. Hindi malaman kung alin ang magkano.'), row('css', 'css', b.css.ok, 'Nababasa kahit nasa araw.', 'Hindi mabasa ang dilaw sa puti.'), row('a', 'html', b.a.ok, 'Napupunta sa order page.', 'Pinindot, pero walang nangyari. Nasaan ang <a> na may href?')] },
  use: { kind: 'build', t: 'Online menu ni Aling Nena', who: 'Aling Nena', say: '“Anak, hindi raw mabasa ng mga customer sa phone. Pakiayos naman.”', note: 'Karamihan ng customers ay naka-phone.', need: 'Madaling basahin at gamitin sa phone.',
    slots: [
      { k: 'fs', n: 'Laki ng text', o: [{ n: 'font-size: 9px;' }, { n: 'font-size: 18px;', ok: 1 }, { n: 'font-size: 90px;' }] },
      { k: 'w', n: 'Lapad ng page', o: [{ n: 'width: 1200px;' }, { n: 'max-width: 100%;', ok: 1 }] },
      { k: 'alt', n: 'Picture ng adobo', o: [{ n: '<img src="IMG_0042.jpg">' }, { n: '<img src="adobo.jpg" alt="Adobong manok na may kanin">', ok: 1 }] },
      { k: 'tel', n: 'Number para tumawag', o: [{ n: 'Picture ng number' }, { n: '<a href="tel:...">Tawagan si Aling Nena</a>', ok: 1 }, { n: 'Walang number' }] }],
    test: b => [row('fs', 'css', b.fs.ok, 'Nababasa nang hindi nagzu-zoom.', 'Masyadong maliit o malaki ang text sa phone.'), row('w', 'people', b.w.ok, 'Kasya sa kahit anong screen.', 'Kailangang mag-scroll pakanan para mabasa ang presyo.'), row('alt', 'people', b.alt.ok, 'Alam ng lahat kung ano ang nasa picture.', 'Kapag hindi nag-load ang picture, walang makakaalam kung ano ito.'), row('tel', 'people', b.tel.ok, 'Isang pindot, tumatawag na.', 'Kailangan pang isulat ng customer ang number.')] },
  useEnd: '“Ay, ang ganda! May libre kang sinigang mamaya.”' });

/* ---------------------------------------------------------------- Finals 1 */
Aral.add('it-8', { t: 'Cybersecurity', intro: '“Hindi PC ang unang tina-target ng scammer. Ikaw.”',
  parts: [
    ['Phishing', 'Pekeng message na nagpapanggap na totoo para makuha ang password o pera.', '“Na-hold ang account mo. Mag-login dito ngayon.”', 'Nagmamadaling text na may link at humihingi ng password.'],
    ['Malakas na password', 'Mahaba at iba sa bawat account.', 'apat na salitang hindi magkakaugnay.', 'Mahaba, hindi inuulit, at hindi birthday.'],
    ['Two-step login', 'Pangalawang patunay bukod sa password.', 'code mula sa authenticator app.', 'Kahit alam ng iba ang password mo, hindi pa rin sila makakapasok.'],
    ['Update', 'Inaayos ang mga butas na alam na ng hackers.', 'security update ng phone.', 'Isinasara nito ang mga butas na natuklasan sa software.']],
  skills: {
    phish: ['Phishing', 'Nagmamadali ba? May link? Humihingi ng code?',
      () => { const n = pick(['bangko', 'e-wallet', 'delivery app']); return Q(`May text mula sa “${n}”: “I-verify sa loob ng 10 minutes o mawawala ang account mo,” may link. Ano ang gagawin mo?`, 'Huwag pindutin. Buksan ang totoong app o tawagan ang opisyal na number', ['Pindutin agad bago mahuli', 'Ibigay ang code para sigurado', 'I-forward sa buong pamilya para gawin din nila'], 'Takot at pagmamadali ang sandata ng scam. Ikaw ang pumunta sa totoong app.'); },
      () => Q('May tumawag at nagpakilalang taga-bangko. Hinihingi ang OTP mo. Ano ang tama?', 'Ibaba ang tawag. Walang totoong empleyado ang hihingi ng OTP', ['Ibigay kung mabait ang boses', 'Ibigay ang kalahati lang', 'Ipasa kay Mama para siya ang magbigay'], 'Ang OTP ay susi. Para sa iyo lang ito.'),
      () => Q('Alin ang pinakamalaking palatandaan ng scam?', 'Pinagmamadali ka at humihingi ng lihim na impormasyon', ['May tamang spelling', 'May logo', 'Magalang ang message'], 'Madaling kopyahin ang logo, at puwedeng walang mali ang spelling.')],
    pass: ['Password', 'Mas mahaba, mas mahirap hulaan. Huwag ulitin.',
      () => Q('Alin ang pinakamalakas na password?', 'mangga-tren-ulap-lapis', ['juan2008', 'P@ssw0rd', '12345678'], 'Mahaba at random ang apat na salita. Alam na ng hackers ang palit-letrang gaya ng @ at 0.'),
      () => Q('Bakit masama ang iisang password sa lahat ng account?', 'Kapag na-leak ang isa, bukas na ang lahat', ['Mas mabagal mag-login', 'Nauubos ang password', 'Mas mahal'], 'Sinusubukan ng hackers ang na-leak na password sa ibang sites.'),
      () => Q('Marami kang password. Saan ligtas itago?', 'Sa password manager', ['Sa sticky note sa monitor', 'Sa group chat', 'Sa public na doc'], 'Isang malakas na password lang ang tatandaan mo.')],
    steps: ['Proteksiyon', 'Mas maraming kandado, mas ligtas.',
      () => Q('Ano ang tulong ng two-step login?', 'Kailangan pa ng pangalawang patunay kahit alam ang password', ['Mas mabilis mag-login', 'Hindi na kailangan ng password', 'Nagpapalamig ng phone'], 'Dalawang magkaibang kandado.'),
      () => Q('Kailan dapat mag-install ng security update?', 'Sa lalong madaling panahon', ['Pagkatapos ng isang taon', 'Hindi kailanman', 'Kapag na-hack na'], 'Kapag lumabas ang update, alam na rin ng masasama kung nasaan ang butas.'),
      () => Q('Napindot mo ang pekeng link at nailagay ang password. Ano ang una?', 'Palitan agad ang password sa totoong site', ['Maghintay ng isang linggo', 'Itago dahil nakakahiya', 'I-delete ang browser history lang'], 'Mabilis na kumilos, at magsabi sa pinagkakatiwalaan mo. Nangyayari ito kahit sa magagaling.')] },
  lab: { kind: 'sort', k: 'phish', t: 'Inbox patrol', say: '“Walong message. Alin ang totoo, alin ang pain?”', bins: ['Mukhang ligtas', 'Scam o kahina-hinala'], items: [
    ['“Nanalo ka ng ₱500,000! Magbayad ng ₱1,500 na processing fee.”', 1, 'Hindi ka magbabayad para sa totoong premyo.'], ['Calendar ng school: “Exam sa Friday, 8:00 AM.” Galing ito sa school app na ikaw ang nagbukas.', 0, 'Ikaw ang nagbukas ng app, at walang hinihingi.'], ['“Ito ang OTP mo. Huwag ibigay kaninuman.” Ikaw ang nagla-login ngayon.', 0, 'Ikaw ang humiling. Huwag lang ibigay sa iba.'],
    ['“Ma, nawala phone ko. Ito bago kong number. Padala ka ng ₱3,000, now na!”', 1, 'Tawagan muna ang lumang number o magtanong ng bagay na siya lang ang nakakaalam.'], ['“Na-hold ang parcel mo: suki-delivery.win/pay”', 1, 'Kakaibang address ng site, at humihingi ng bayad.'], ['“Hiring! ₱5,000 kada araw, like lang ng videos. Mag-deposit muna.”', 1, 'Kapag ikaw ang magbabayad para magkatrabaho, scam iyan.'],
    ['Sabi ni Tin nang harapan: “I-send ko mamaya ang notes sa group chat.”', 0, 'Kilala mo at inaasahan mo.'], ['May tumawag: “Taga-IT ako ng school. Ano ang password mo?”', 1, 'Hindi kailangan ng totoong IT ang password mo.'], ['Resibo sa loob ng app ng inorder mo kanina.', 0, 'Tugma sa ginawa mo, at nasa totoong app.'], ['“Free skins! I-login ang account mo rito.”', 1, 'Nanakawin nito ang account mo.']] },
  use: { kind: 'build', t: 'Protektahan si Lola', who: 'Lola Remy', say: '“Apo, nanalo raw ako ng bahay at lupa! Kailangan lang daw nila ng code.”', note: 'Huwag siyang pagalitan. Tulungan siyang maging ligtas.', need: 'Itigil ang scam, at i-secure ang account niya.',
    slots: [
      { k: 'a', n: 'Ano ang gagawin sa text?', o: [{ n: 'Sagutin para magtanong' }, { n: 'Huwag sagutin. I-block at i-report', ok: 1 }, { n: 'Ibigay ang code para makita' }] },
      { k: 'b', n: 'Bagong password ng email niya', o: [{ n: 'lola1950' }, { n: 'Apat na random na salita, kakaiba sa iba', ok: 1 }, { n: 'Kapareho ng sa bangko' }] },
      { k: 'c', n: 'Dagdag na proteksiyon', o: [{ n: 'Two-step login', ok: 1 }, { n: 'Mas malaking font' }, { n: 'Bagong phone case' }] },
      { k: 'd', n: 'Ano ang sasabihin mo sa kanya?', o: [{ n: '“Ang dali ninyo namang maloko!”' }, { n: '“Kapag may humingi ng code o pera, tawagan muna ninyo ako.”', ok: 1 }, { n: '“Huwag na kayong mag-phone.”' }] }],
    test: b => [row('a', 'phish', b.a.ok, 'Tumigil ang scammer.', 'Alam na ngayon ng scammer na may sasagot sa number na iyan.'), row('b', 'pass', b.b.ok, 'Mahirap hulaan, at hindi inuulit.', 'Madaling hulaan o inulit ang password.'), row('c', 'steps', b.c.ok, 'May pangalawang kandado na.', 'Hindi iyan makakapigil sa magnanakaw ng password.'), row('d', 'steps', b.d.ok, 'May malinaw siyang gagawin sa susunod.', 'Nahiya si Lola. Sa susunod, baka hindi na siya magsabi.')] },
  useEnd: '“Salamat, apo. Ikaw na lang ang premyo ko.”' });

}
