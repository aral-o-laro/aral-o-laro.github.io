/* Shared by every page. You don't need to edit this. */
{
  const S = SETTINGS, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q), REPO = 'aral-o-laro/aral-o-laro.github.io';
  all('[data-mail]').forEach(a => { if (S.email) { a.href = 'mailto:' + S.email; a.hidden = false; } });
  all('[data-mailtext]').forEach(a => { if (S.email) a.textContent = 'You can also write to ' + S.email + '.'; });
  all('[data-fb]').forEach(a => { if (S.facebook) { a.href = S.facebook; a.hidden = false; } });

  const cur = document.querySelector('.nav [aria-current]'); if (cur) cur.closest('ul').scrollLeft = cur.offsetLeft - 40;

  /* download button: looks for the newest release that has an APK */
  const soon = () => all('.apk').forEach(a => { a.textContent = 'Download coming soon'; a.classList.add('off'); a.removeAttribute('href'); });
  const show = list => {
    const r = list.find(x => x.a); if (!r) return soon();
    all('.apk').forEach(a => a.href = r.a);
    if ($('meta')) $('meta').replaceChildren(...['Version ' + r.v, Math.round(r.s / 1e6) + ' MB'].map(t => { const l = document.createElement('li'); l.textContent = t; return l; }));
    if ($('releases')) $('releases').replaceChildren(...list.filter(x => x.a).map(x => { const d = document.createElement('article'), h = document.createElement('div'), t = document.createElement('h2'), m = document.createElement('time'), u = document.createElement('ul');
      t.textContent = 'Version ' + x.v; m.dateTime = x.d; m.textContent = new Date(x.d).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
      (x.b || 'New version').split('\n').map(l => l.replace(/^[\s*#-]+/, '').replace(/\*\*/g, '').trim()).filter(Boolean).forEach(l => { const i = document.createElement('li'); i.textContent = l; u.append(i); }); h.append(t, m); d.append(h, u); return d; }));
  };
  if (document.querySelector('.apk') || $('releases')) {
    let saved; try { saved = JSON.parse(sessionStorage.getItem('releases')); } catch {}
    if (saved) show(saved); else fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`).then(r => r.ok ? r.json() : Promise.reject()).then(j => {
      const list = j.filter(x => !x.draft && !x.prerelease).map(x => { const a = x.assets.find(f => f.name.endsWith('.apk')); return { v: x.tag_name.replace(/^v/, ''), d: x.published_at, b: x.body, a: a && a.browser_download_url, s: a && a.size }; });
      try { sessionStorage.setItem('releases', JSON.stringify(list)); } catch {} show(list);
    }).catch(() => {}); /* if GitHub is busy, the button still opens the releases page */
  }

  /* support page */
  if ($('donate') && (S.gcashNumber || S.gcashQr || S.donateLink)) {
    $('donate').hidden = false; $('soon').hidden = true;
    if (S.gcashQr) { $('qr').src = S.gcashQr; $('qr').hidden = false; }
    if (S.gcashNumber) { $('gcash').hidden = false; $('gnum').textContent = S.gcashNumber; $('gname').textContent = S.gcashName; }
    $('copy').onclick = async () => { try { await navigator.clipboard.writeText(S.gcashNumber.replace(/\s/g, '')); $('copy').textContent = 'Number copied'; } catch { $('copy').textContent = 'Press and hold the number'; } };
    if (S.donateLink) { $('dlink').href = S.donateLink; $('dlink').hidden = false; }
  }
}
