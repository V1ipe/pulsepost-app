const $ = (id)=>document.getElementById(id);

$('analyze').addEventListener('click', async () => {
  const payload = {
    timezone: 'Asia/Riyadh',
    niche: $('niche').value,
    language: $('language').value,
    tone: $('tone').value,
    offer: $('offer').value || 'دليل سريع يختصر عليك الوقت والخبطة',
    cta: $('cta').value || 'اضغط الرابط بالبايو',
    extraKeywords: $('extra').value.split(',').map(s=>s.trim()).filter(Boolean)
  };
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!data.ok) { alert('خطأ غير متوقع'); return; }

  $('times').innerHTML = data.times.map(t=>`<li><strong>${t.day}</strong>: ${t.slot}</li>`).join('');
  $('tags').value = data.tags.join(' ');
  $('caption').value = data.caption;
});

$('copyTags').addEventListener('click', async () => {
  await navigator.clipboard.writeText($('tags').value);
  alert('تم نسخ الهاشتاقات ✅');
});

$('copyCaption').addEventListener('click', async () => {
  await navigator.clipboard.writeText($('caption').value);
  alert('تم نسخ الكابشن ✅');
});

$('goPro').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/checkout/create', { method: 'POST' });
    const data = await res.json();
    if (data.ok && data.url) window.location.href = data.url;
    else alert('Stripe غير مُفعّل بعد. فعّل المفاتيح في .env');
  } catch (e) {
    alert('تعذر إنشاء جلسة الدفع.');
  }
});
