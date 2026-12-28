// Vitrin tamamen data/firsatlar.json dosyasından beslenir. Günlük güncellemede yalnız o dosya değişir.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const tl = n => Number(n).toLocaleString('tr-TR', {maximumFractionDigits: 0});
const para = d => `${tl(d.fiyat)} ${!d.para_birimi || d.para_birimi === 'TRY' ? 'TL' : d.para_birimi}`;
const gunTarih = s => { const [y, a, g] = s.slice(0, 10).split('-').map(Number); return new Date(y, a - 1, g); };
const bicim = (d, o) => d.toLocaleDateString('tr-TR', o);
const kisa = s => bicim(gunTarih(s), {day: 'numeric', month: 'short'});
const gunAy = s => bicim(gunTarih(s), {day: 'numeric', month: 'long'});
const uzun = s => bicim(gunTarih(s), {day: 'numeric', month: 'long', weekday: 'long'});
const guvenli = u => /^https:\/\//.test(u || '') ? u : '';
const TUR = {ucak: 'Uçak', feribot: 'Feribot', gemi: 'Gemi', tren: 'Tren', otel: 'Otel'};
const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
const guncel = d => gunTarih(d.yolculuk_tarihi || d.tarih) >= bugun;
const st = {hepsi: [], reklam: [], sira: 'fiyat', tur: '', butceyeBakma: false};

$('pencere').innerHTML = [[420,890],[456,881],[492,872],[528,866,1],[564,857,1],[600,849],[636,840],[672,832],[708,824,1],[744,815],[780,807]]
  .map(([x, y, s]) => `<rect x="${x - 10}" y="${y - 13}" width="20" height="26" rx="9" transform="rotate(-13 ${x} ${y})" fill="${s ? '#f9b877' : '#14737f'}"/>`).join('');
$('camlar').innerHTML = [0,1,2,3,4,5,6,7].map(i => `<rect x="${402 + i * 42}" y="261" width="26" height="19" rx="6" fill="${i % 3 === 0 && i ? '#f9b877' : '#14737f'}"/>`).join('')
  + [0,1,2,3,4,5,6,7,8,9].map(i => `<circle cx="${366 + i * 41}" cy="316" r="10.5" fill="${[1,5,8].includes(i) ? '#f9b877' : '#14737f'}"/>`).join('');

function kart(d) {
  const link = guvenli(d.satis_linki), reklam = st.reklam.includes(d.satis_sitesi);
  const ad = d.nereden === 'İstanbul' ? d.nereye : `${d.nereden} – ${d.nereye}`;
  const okuma = d.fiyat_okuma_zamani;
  const mesaj = `${d.nereden} – ${d.nereye}, ${kisa(d.yolculuk_tarihi)}, ${para(d)} (NetRota)` + (link ? ' ' + link : '');
  const dusuk = d.kayit_gun_sayisi > 1 && d.fiyat <= d.kayittaki_en_dusuk_fiyat;
  return `<li><div class="ust"><b>${esc(ad)}</b><strong class="fiyat">${esc(para(d))}</strong>
    <span>${esc(uzun(d.yolculuk_tarihi))}</span><small>${esc([d.firma, d.yolculuk_saati].filter(Boolean).join(', '))}</small>
    ${dusuk ? `<em class="rozet">Son ${Number(d.kayit_gun_sayisi)} günün en düşük fiyatı</em>` : ''}</div>
    <div class="altk"><span>${reklam ? 'Reklam, ' : ''}${esc(d.satis_sitesi)}<br>Kontrol ${esc(kisa(okuma))} ${esc(okuma.slice(11, 16))}</span>
    <div><a href="https://wa.me/?text=${encodeURIComponent(mesaj)}" target="_blank" rel="noopener" aria-label="${esc(d.nereye)} fırsatını WhatsApp ile gönder">Gönder</a>${link ? `<a href="${esc(link)}" target="_blank" rel="${reklam ? 'sponsored ' : ''}noopener" aria-label="${esc(d.nereye)} biletine bak">Bilete bak</a>` : ''}</div></div></li>`;
}

function ciz() {
  const el = $('butce'), b = Number(el.value);
  el.style.setProperty('--p', (b - el.min) / (el.max - el.min) * 100 + '%');
  el.setAttribute('aria-valuetext', tl(b) + ' TL');
  $('butce-yazi').textContent = tl(b) + ' TL';
  const ucus = st.hepsi.filter(d => d.tur === 'ucak').sort((x, y) => x.fiyat - y.fiyat);
  const giren = [...new Set(ucus.filter(d => d.fiyat <= b).map(d => d.nereye))];
  $('ozet').textContent = !ucus.length ? 'Şu an listede uçuş yok. Yeni fiyatlar gelince burada görünecek.'
    : !giren.length ? `Bu bütçeye uçuş yok. Listedeki fiyatlar ${para(ucus[0])}’den başlıyor.`
    : `${giren.length} şehir var: ${giren.slice(0, 6).join(', ')}${giren.length > 6 ? ` ve ${giren.length - 6} şehir daha` : ''}.`;

  const turlu = st.hepsi.filter(d => !st.tur || d.tur === st.tur);
  const uygun = d => st.butceyeBakma || d.tur !== 'ucak' || d.fiyat <= b;
  const liste = turlu.filter(uygun).sort((x, y) => st.sira === 'tarih' ? x.yolculuk_tarihi.localeCompare(y.yolculuk_tarihi) || x.fiyat - y.fiyat : x.fiyat - y.fiyat);
  const kalan = turlu.length - liste.length;
  $('liste-baslik').textContent = !liste.length ? 'Bu bütçeye fırsat yok' : st.butceyeBakma || st.tur && st.tur !== 'ucak' ? `${liste.length} ${liste.every(d => d.tur === 'ucak') ? 'uçuş' : 'fırsat'}` : `${tl(b)} TL’ye kadar ${liste.length} ${liste.every(d => d.tur === 'ucak') ? 'uçuş' : 'fırsat'}`;
  $('liste').innerHTML = liste.map(kart).join('');
  $('hepsi').hidden = !kalan;
  $('hepsi').textContent = `Bütçenin üstündeki ${kalan} uçuşu da göster`;
  for (const s of ['fiyat', 'tarih']) $('s-' + s).setAttribute('aria-pressed', st.sira === s);
  const turler = [...new Set(st.hepsi.map(d => d.tur))];
  $('turler').hidden = turler.length < 2;
  $('turler').innerHTML = ['', ...turler].map(t => `<button data-t="${esc(t)}" aria-pressed="${st.tur === t}">${esc(t ? TUR[t] || t : 'Tümü')}</button>`).join('');
}

function gunFarki(g) {
  const v = (g?.gunler || []).filter(guncel).sort((a, b) => a.tarih < b.tarih ? -1 : 1);
  let en = null;
  for (let i = 1; i < v.length; i++) {
    if (gunTarih(v[i].tarih) - gunTarih(v[i - 1].tarih) > 90000000) continue;
    const f = v[i].fiyat - v[i - 1].fiyat;
    if (!en || Math.abs(f) > Math.abs(en.f)) en = {f, iyi: f > 0 ? v[i - 1] : v[i], kotu: f > 0 ? v[i] : v[i - 1]};
  }
  if (v.length < 3 || !en || !en.f) return;
  const mx = Math.max(...v.map(x => x.fiyat));
  $('gun-baslik').textContent = `${g.sehre} 1 gün ${en.f > 0 ? 'önce' : 'sonra'} uç, ${tl(Math.abs(en.f))} TL az öde`;
  $('gun-yazi').textContent = `${gunAy(en.kotu.tarih)} bileti ${tl(en.kotu.fiyat)} TL, ${gunAy(en.iyi.tarih)} bileti ${tl(en.iyi.fiyat)} TL. Tarihi seçmeden bir gün önceye ve sonraya da bak.`;
  const [t, s] = g.kontrol.split('T');
  $('gun-kaynak').textContent = `${g.nereden} çıkışlı, tek yön, kişi başı. ${g.kaynak}, kontrol ${kisa(t)} ${s.slice(0, 5)}.`;
  $('cubuklar').innerHTML = v.map(x => `<div class="${x === en.iyi ? 'iyi' : x === en.kotu ? 'pahali' : ''}">${tl(x.fiyat)}<i style="height:${x.fiyat / mx * 78}%"></i>${kisa(x.tarih)}</div>`).join('');
  $('gun').hidden = false;
}

$('butce').addEventListener('input', () => { st.butceyeBakma = false; ciz(); });
$('hepsi').addEventListener('click', () => { st.butceyeBakma = true; ciz(); });
$('s-fiyat').addEventListener('click', () => { st.sira = 'fiyat'; ciz(); });
$('s-tarih').addEventListener('click', () => { st.sira = 'tarih'; ciz(); });
$('turler').addEventListener('click', e => { const t = e.target.closest('button'); if (t) { st.tur = t.dataset.t; ciz(); } });

fetch('data/firsatlar.json', {cache: 'no-cache'}).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(v => {
  // Satış sayfasında doğrulanmamış fiyat hiç gösterilmez.
  st.hepsi = v.firsatlar.filter(d => d.sayfada_dogrulandi === true && guncel(d));
  st.reklam = v.reklam_siteleri || [];
  $('taslak').hidden = !v.taslak;
  const u = st.hepsi.filter(d => d.tur === 'ucak').map(d => d.fiyat);
  if (u.length) { $('butce').min = Math.ceil(Math.min(...u) / 100) * 100; $('butce').max = Math.ceil(Math.max(...u) / 100) * 100; }
  $('butce').value = v.varsayilan_butce || 3100;
  ciz(); gunFarki(v.gun_farki);
}).catch(() => { $('ozet').textContent = 'Fiyatlar şu an yüklenemedi. Sayfayı yenilemeyi dene.'; });
}
