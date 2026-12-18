(() => {
  const section = document.querySelector('#xp-sky');
  const body = section?.querySelector('.xp-body');
  if (!body) return;

  const config = window.NOQTE_WISH_CONFIG || {};
  const url = String(config.supabaseUrl || '').replace(/\/$/, '');
  const key = String(config.publishableKey || '');
  const configured = /^https:\/\//.test(url) && key.startsWith('sb_publishable_');
  const api = url + '/rest/v1/yalda_wishes';
  const submittedKey = 'noqte-maks:yalda-wish-submitted-1405';
  const description = section.querySelector('.section-heading > p:last-child');
  if (description) description.textContent = 'آرزویت را به آسمان بسپار؛ تعداد آرزوها و نام یا لقب کسانی که نوشته‌اند نمایش داده می‌شود، اما متن آرزوها خصوصی می‌ماند.';

  const form = document.createElement('form');
  form.className = 'wish-form';
  form.innerHTML = [
    '<label class="wish-label" for="wish-name">نام یا لقب تو</label>',
    '<input class="xp-input wish-field" id="wish-name" name="display_name" maxlength="28" autocomplete="nickname" placeholder="مثلاً: سارا یا ماه‌تاب" required>',
    '<label class="wish-label" for="wish-text">آرزوی یلدایی تو</label>',
    '<textarea class="xp-input wish-field wish-textarea" id="wish-text" name="wish" maxlength="180" rows="3" placeholder="آرزویت را در چند جمله بنوی…" required></textarea>',
    '<p class="wish-char-count">۰ از ۱۸۰ نویسه</p>',
    '<label class="wish-consent"><input type="checkbox" required><span>می‌پذیرم نام یا لقبم در فهرست عمومی نمایش داده شود؛ متن آرزویم منتشر نمی‌شود.</span></label>',
    '<input class="wish-honeypot" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">',
    '<button class="button button-yalda wish-submit" type="submit">سپردن آرزو به آسمان</button>'
  ].join('');
  const status = document.createElement('p');
  status.className = 'xp-note wish-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const privacy = document.createElement('p');
  privacy.className = 'wish-privacy';
  privacy.textContent = 'نام یا لقب تو از زمان ثبت در فهرست عمومی دیده می‌شود؛ متن آرزو فقط در پایگاه داده نگهداری می‌شود و برای بازدیدکنندگان قابل خواندن نیست. اطلاعات تماس یا نشانی وارد نکن.';
  const title = document.createElement('h3');
  title.className = 'wish-wall-title';
  title.textContent = 'ستاره‌های این آسمان';
  const summary = document.createElement('p');
  summary.className = 'xp-note wish-wall-note';
  summary.setAttribute('aria-live', 'polite');
  const wall = document.createElement('ol');
  wall.className = 'wish-wall';
  wall.setAttribute('aria-label', 'نام کسانی که آرزو ثبت کرده‌اند');
  wall.setAttribute('aria-live', 'polite');
  body.append(form, status, privacy, title, summary, wall);

  const $ = selector => form.querySelector(selector);
  const name = $('#wish-name');
  const wish = $('#wish-text');
  const consent = $('input[type="checkbox"]');
  const honey = $('.wish-honeypot');
  const submit = $('button[type="submit"]');
  const promptTray = document.createElement('div');
  promptTray.className = 'wish-prompts';
  promptTray.setAttribute('role', 'group');
  promptTray.setAttribute('aria-label', 'جمله‌های پیشنهادی برای شروع آرزو');
  const promptLabel = document.createElement('span');
  promptLabel.className = 'wish-prompts-label';
  promptLabel.textContent = 'برای شروع:';
  promptTray.append(promptLabel);
  [
    'امیدوارم روزهای روشن‌تری در پیش باشد.',
    'آرزو دارم عزیزانم همیشه سلامت و دل‌آرام باشند.',
    'کاش هیچ‌کس در این شب تنها نماند.'
  ].forEach(text => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wish-prompt';
    button.textContent = text;
    button.addEventListener('click', () => {
      wish.value = text;
      wish.dispatchEvent(new Event('input', { bubbles: true }));
      wish.focus();
      wish.setSelectionRange(wish.value.length, wish.value.length);
    });
    promptTray.append(button);
  });
  form.querySelector('.wish-char-count').before(promptTray);
  const setStatus = (message, kind = '') => {
    status.textContent = message;
    status.dataset.state = kind;
  };
  const fa = n => Number(n).toLocaleString('fa-IR');
  const hasSubmitted = () => {
    try { return localStorage.getItem(submittedKey) === '1'; }
    catch { return false; }
  };
  const updateForm = () => {
    if (!configured) {
      submit.disabled = true;
      setStatus('اتصال پایگاه دادهٔ مشترک هنوز تنظیم نشده است؛ بعد از اتصال، ثبت آرزو فعال می‌شود.', 'setup');
    } else if (hasSubmitted()) {
      submit.disabled = name.disabled = wish.disabled = consent.disabled = true;
      setStatus('از این مرورگر یک آرزو ثبت شده است؛ ممنون که ستاره‌ای به آسمان یلدا سپردی.', 'success');
    } else {
      setStatus('نامت در فهرست عمومی دیده می‌شود؛ متن آرزو خصوصی می‌ماند.');
    }
  };

  let poll = null;
  let loadingWall = false;
  async function loadWall() {
    if (!configured || loadingWall) return;
    loadingWall = true;
    summary.textContent = 'در حال شمردن آرزوها و گردآوری نام‌ها…';
    try {
      const response = await fetch(api + '?select=id,display_name&order=created_at.asc&limit=1000', {
        headers: { apikey: key, Prefer: 'count=exact' }, cache: 'no-store'
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const rows = await response.json();
      const range = response.headers.get('content-range') || '';
      const totalFromHeader = Number(range.split('/')[1]);
      const total = Number.isFinite(totalFromHeader) && range.includes('/') ? totalFromHeader : rows.length;
      wall.replaceChildren();
      if (!total) {
        summary.textContent = 'هنوز آرزویی ثبت نشده است؛ شاید اولین نام در این آسمان، نام تو باشد.';
      } else {
        summary.textContent = fa(total) + ' آرزو ثبت شده است؛ نام ' + fa(rows.length) + ' نفر در فهرست دیده می‌شود.';
        rows.forEach((row, i) => {
          const card = document.createElement('li');
          card.className = 'wish-card';
          const star = document.createElement('span');
          star.className = 'wish-card-star';
          star.textContent = '✦';
          const number = document.createElement('span');
          number.className = 'wish-card-number';
          number.textContent = 'ستارهٔ ' + fa(i + 1);
          const person = document.createElement('strong');
          person.className = 'wish-card-name';
          person.textContent = row.display_name || 'یک دوست';
          card.append(star, number, person);
          wall.append(card);
        });
        if (total > rows.length) {
          const more = document.createElement('li');
          more.className = 'wish-card wish-card-more';
          more.textContent = 'نمایش ' + fa(rows.length) + ' نام از ' + fa(total) + ' آرزو';
          wall.append(more);
        }
      }
    } catch (error) {
      summary.textContent = 'گرفتن فهرست نام‌ها ممکن نشد؛ فایل SQL به‌روزشده را در Supabase اجرا و دسترسی Data API را بررسی کن.';
      console.error('Yalda wishes:', error);
    } finally {
      loadingWall = false;
      if (!poll) poll = window.setInterval(loadWall, 30000);
    }
  }

  wish.addEventListener('input', () => {
    form.querySelector('.wish-char-count').textContent = fa(wish.value.length) + ' از ۱۸۰ نویسه';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (honey.value || !configured || hasSubmitted()) return;
    const display_name = name.value.trim();
    const message = wish.value.trim();
    if (!display_name || display_name.length > 28 || !message || message.length > 180 || /https?:\/\/|www\./i.test(message)) {
      setStatus('نام و آرزو را بررسی کن؛ نام حداکثر ۲۸ و آرزو حداکثر ۱۸۰ نویسه است و لینک پذیرفته نمی‌شود.', 'error');
      return;
    }
    submit.disabled = true;
    setStatus('در حال سپردن آرزو به آسمان…');
    try {
      const response = await fetch(api, {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ display_name, wish: message })
      });
      if (!response.ok) throw new Error('HTTP ' + response.status + ': ' + (await response.text()).slice(0, 160));
      try { localStorage.setItem(submittedKey, '1'); } catch { /* storage may be blocked */ }
      submit.disabled = name.disabled = wish.disabled = consent.disabled = true;
      setStatus('آرزویت با موفقیت ثبت شد؛ نامت به فهرست ستاره‌ها اضافه می‌شود و متن آن خصوصی می‌ماند. ✦', 'success');
      await loadWall();
    } catch (error) {
      submit.disabled = false;
      setStatus('ثبت آرزو انجام نشد. اتصال اینترنت یا تنظیمات پایگاه داده را بررسی کن.', 'error');
      console.error('Yalda wish submission:', error);
    }
  });

  updateForm();
  if (configured) {
    loadWall();
    poll = window.setInterval(loadWall, 30000);
  }
})();