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
  const skyCount = section.querySelector('.xp-wish-total');
  const summary = document.createElement('p');
  summary.className = 'xp-note wish-wall-note';
  summary.setAttribute('aria-live', 'polite');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'wish-retry';
  retry.textContent = 'تلاش دوباره برای دریافت نام‌ها';
  retry.hidden = true;
  const wall = document.createElement('ol');
  wall.className = 'wish-wall';
  wall.setAttribute('aria-label', 'نام کسانی که آرزو ثبت کرده‌اند');
  wall.setAttribute('aria-live', 'polite');
  wall.setAttribute('aria-busy', 'false');
  body.append(form, status, privacy, title, summary, retry, wall);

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
    retry.hidden = true;
    wall.setAttribute('aria-busy', 'true');
    summary.textContent = 'در حال دریافت نام ستاره‌های آسمان…';
    if (skyCount && !skyCount.textContent.includes('آرزو')) skyCount.textContent = 'در حال دریافت تعداد آرزوها…';
    try {
      const response = await fetch(api + '?select=id,display_name,created_at&order=created_at.desc&limit=500', {
        headers: { apikey: key, Prefer: 'count=exact' }, cache: 'no-store'
      });
      if (!response.ok) {
        const detail = (await response.text()).slice(0, 180);
        const error = new Error('HTTP ' + response.status + (detail ? ': ' + detail : ''));
        error.status = response.status;
        throw error;
      }
      const payload = await response.json();
      const rows = Array.isArray(payload) ? payload : [];
      const range = response.headers.get('content-range') || '';
      const rawTotal = range.includes('/') ? range.split('/').pop() : '';
      const total = /^\d+$/.test(rawTotal) ? Number(rawTotal) : rows.length;
      wall.replaceChildren();
      if (skyCount) skyCount.textContent = fa(total) + ' آرزو در این آسمان ثبت شده است ✦';
      wall.dataset.state = rows.length ? 'loaded' : 'empty';
      wall.setAttribute('aria-label', total ? fa(total) + ' آرزو ثبت شده؛ نام‌ها' : 'هنوز نامی ثبت نشده است');
      if (!total || !rows.length) {
        summary.textContent = total
          ? fa(total) + ' آرزو ثبت شده، اما نامی از پایگاه داده دریافت نشد. دریافت را دوباره امتحان کن.'
          : 'هنوز آرزویی ثبت نشده است؛ شاید اولین نام در این آسمان، نام تو باشد.';
        const empty = document.createElement('li');
        empty.className = 'wish-empty';
        const star = document.createElement('b');
        star.textContent = '✦';
        const line = document.createElement('span');
        line.textContent = total ? 'نام‌ها هنوز از پایگاه داده قابل دریافت نیستند.' : 'وقتی اولین آرزو ثبت شود، نام فرستنده اینجا روشن می‌شود.';
        empty.append(star, line);
        wall.append(empty);
        if (total) retry.hidden = false;
      } else {
        summary.textContent = fa(total) + ' آرزو ثبت شده است؛ این‌ها نام کسانی هستند که به آسمان آرزو سپرده‌اند.';
        rows.forEach((row, i) => {
          const card = document.createElement('li');
          card.className = 'wish-card';
          const star = document.createElement('span');
          star.className = 'wish-card-star';
          star.setAttribute('aria-hidden', 'true');
          star.textContent = '✦';
          const number = document.createElement('span');
          number.className = 'wish-card-number';
          number.textContent = 'ستارهٔ ' + fa(i + 1);
          const person = document.createElement('strong');
          person.className = 'wish-card-name';
          person.textContent = String(row.display_name || '').trim() || 'نام ثبت نشده';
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
      wall.replaceChildren();
      if (skyCount) skyCount.textContent = 'دریافت تعداد آرزوها موقتاً ممکن نشد.';
      wall.dataset.state = 'error';
      const code = error.status || 0;
      if (code === 401 || code === 403 || code === 400) {
        summary.textContent = 'دسترسی نمایش نام‌ها از Supabase رد شد (' + code + '). فایل supabase/yalda-wishes-public-names.sql را در SQL Editor اجرا کن تا مجوز خواندن نام‌ها فعال شود.';
      } else if (code === 404) {
        summary.textContent = 'جدول آرزوها در Data API پیدا نشد (404). در تنظیمات Supabase، جدول yalda_wishes را برای Data API در معرض API قرار بده؛ سپس دوباره تلاش کن.';
      } else {
        summary.textContent = 'اتصال به آسمان آرزوها برقرار نشد. اینترنت، آدرس پروژه و تنظیمات Data API را بررسی کن.';
      }
      retry.hidden = false;
      console.error('Yalda wish names:', error);
    } finally {
      loadingWall = false;
      wall.setAttribute('aria-busy', 'false');
      if (!poll) poll = window.setInterval(loadWall, 30000);
    }
  }

  retry.addEventListener('click', () => {
    summary.textContent = 'دوباره در حال دریافت نام‌ها…';
    loadWall();
  });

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
  if (!configured) {
    if (skyCount) skyCount.textContent = 'تعداد آرزوهای ثبت‌شده پس از اتصال نمایش داده می‌شود.';
    summary.textContent = 'اتصال پایگاه دادهٔ مشترک تنظیم نشده است؛ فهرست نام‌ها پس از اتصال نمایش داده می‌شود.';
    const empty = document.createElement('li');
    empty.className = 'wish-empty';
    empty.textContent = 'هنوز به آسمان آرزوها متصل نشده‌ایم.';
    wall.append(empty);
  }
  if (configured) {
    loadWall();
    poll = window.setInterval(loadWall, 30000);
  }
})();