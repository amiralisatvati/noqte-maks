(() => {
  const section = document.querySelector('#xp-sky');
  const body = section?.querySelector('.xp-body');
  if (!body) return;

  const config = window.NOQTE_WISH_CONFIG || {};
  const url = String(config.supabaseUrl || '').replace(/\/$/, '');
  const key = String(config.publishableKey || '');
  const configured = /^https:\/\//.test(url) && key.startsWith('sb_publishable_');
  const api = `${url}/rest/v1/yalda_wishes`;
  // ۳۰ آذر ۱۴۰۵، ساعت ۱۷ به وقت تهران.
  const revealAt = Date.parse('2026-12-21T17:00:00+03:30');
  const submittedKey = 'noqte-maks:yalda-wish-submitted-1405';
  const canvas = body.querySelector('canvas.xp-sky');
  const oldCount = body.querySelector('.xp-note');
  if (oldCount) oldCount.remove();
  const description = section.querySelector('.section-heading > p:last-child');
  if (description) description.textContent = 'آرزویت را ثبت کن؛ تعداد آرزوها و نام همراهان در این آسمان دیده می‌شود، اما متن آرزوها خصوصی می‌ماند.';

  const form = document.createElement('form');
  form.className = 'wish-form';
  form.innerHTML = `
    <label class="wish-label" for="wish-name">نام یا لقب تو</label>
    <input class="xp-input wish-field" id="wish-name" name="display_name" maxlength="28" autocomplete="nickname" placeholder="مثلاً: سارا یا ماه‌تاب" required>
    <label class="wish-label" for="wish-text">آرزوی یلدایی تو</label>
    <textarea class="xp-input wish-field wish-textarea" id="wish-text" name="wish" maxlength="180" rows="3" placeholder="آرزویت را در چند جمله بنویس…" required></textarea>
    <p class="wish-char-count">۰ از ۱۸۰ نویسه</p>
    <label class="wish-consent"><input type="checkbox" required><span>می‌پذیرم که نام یا لقبم در فهرست عمومی دیده شود؛ متن آرزویم منتشر نخواهد شد.</span></label>
    <input class="wish-honeypot" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="button button-yalda wish-submit" type="submit">سپردن آرزو به آسمان</button>`;
  const status = document.createElement('p');
  status.className = 'xp-note wish-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const privacy = document.createElement('p');
  privacy.className = 'wish-privacy';
  privacy.textContent = 'نام کوچک یا لقب بنویس و اطلاعات خصوصی وارد نکن. فقط نام نمایش داده می‌شود؛ متن آرزو حتی پس از شب یلدا هم خصوصی می‌ماند. هر مرورگر یک آرزو ثبت می‌کند.';
  const title = document.createElement('h3');
  title.className = 'wish-wall-title';
  title.textContent = 'آرزوهای این آسمان';
  const note = document.createElement('p');
  note.className = 'xp-note wish-wall-note';
  const wall = document.createElement('ol');
  wall.className = 'wish-wall';
  wall.setAttribute('aria-live', 'polite');

  const revealBox = document.createElement('aside');
  revealBox.className = 'wish-reveal-box';
  revealBox.setAttribute('role', 'group');
  const revealIcon = document.createElement('span');
  revealIcon.className = 'wish-reveal-icon';
  revealIcon.setAttribute('aria-hidden', 'true');
  revealIcon.textContent = '✦';
  const revealCopy = document.createElement('div');
  revealCopy.className = 'wish-reveal-copy';
  const revealHeading = document.createElement('strong');
  revealHeading.className = 'wish-reveal-heading';
  const revealMessage = document.createElement('p');
  revealMessage.className = 'wish-reveal-message';
  revealMessage.setAttribute('aria-live', 'polite');
  const revealCountdown = document.createElement('span');
  revealCountdown.className = 'wish-reveal-countdown';
  revealCountdown.setAttribute('aria-label', 'زمان باقی‌مانده تا آشکار شدن آرزوها');
  revealCountdown.setAttribute('aria-live', 'off');
  const revealSteps = document.createElement('div');
  revealSteps.className = 'wish-reveal-steps';
  ['آرزو کن', 'به آسمان بسپار', 'در یلدا با هم بخوان'].forEach((label, index) => {
    const step = document.createElement('span');
    step.textContent = label;
    step.dataset.step = String(index + 1);
    revealSteps.append(step);
  });
  revealCopy.append(revealHeading, revealMessage, revealCountdown, revealSteps);
  revealBox.append(revealIcon, revealCopy);
  body.append(form, status, privacy, title, note, wall);
  if (canvas) canvas.after(revealBox);
  else body.prepend(revealBox);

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
  const updateRevealInfo = () => {
    const remaining = revealAt - Date.now();
    if (!configured) {
      revealBox.dataset.state = 'setup';
      revealHeading.textContent = 'آسمان آرزوها در حال آماده شدن است';
      revealMessage.textContent = 'اتصال بخش آرزوهای مشترک هنوز کامل نشده؛ پس از تکمیل اتصال، می‌توانی آرزویت را ثبت کنی.';
      revealCountdown.textContent = 'شب یلدا · ۳۰ آذر ۱۴۰۵، ساعت ۱۷:۰۰ به وقت تهران';
      return;
    }
    if (remaining > 0) {
      revealBox.dataset.state = 'waiting';
      revealHeading.textContent = 'نام‌ها تا شب یلدا پنهان می‌مانند';
      revealMessage.textContent = 'آرزوها ثبت می‌شوند؛ در زمان گشایش، تعداد و نام‌ها نمایش داده می‌شوند. متن آرزوها هیچ‌وقت عمومی نمی‌شود.';
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      revealCountdown.textContent = `${fa(days)} روز · ${fa(hours)} ساعت · ${fa(minutes)} دقیقه · ${fa(seconds)} ثانیه تا نمایش تعداد و نام‌ها`;
    } else {
      revealBox.dataset.state = 'open';
      revealHeading.textContent = 'آسمان آرزوها روشن است';
      revealMessage.textContent = 'نام‌ها و تعداد آرزوها کنار هم دیده می‌شوند؛ متن آرزوها خصوصی باقی می‌ماند.';
      revealCountdown.textContent = '۳۰ آذر ۱۴۰۵ · ساعت ۱۷:۰۰ به وقت تهران';
    }
  };
  wish.addEventListener('input', () => {
    form.querySelector('.wish-char-count').textContent = `${fa(wish.value.length)} از ۱۸۰ نویسه`;
  });
  canvas?.addEventListener('click', () => name.focus({ preventScroll: true }));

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
      setStatus(Date.now() < revealAt ? 'آرزویت ثبت می‌شود و نامت از شب یلدا در فهرست دیده خواهد شد؛ متن آرزو خصوصی می‌ماند.' : 'آرزویت ثبت می‌شود و نامت در فهرست عمومی دیده خواهد شد؛ متن آرزو خصوصی می‌ماند.');
    }
  };

  let poll = null;
  let loadingWall = false;
  async function loadWall() {
    if (!configured || Date.now() < revealAt || loadingWall) return;
    loadingWall = true;
    note.textContent = 'در حال دریافت نام‌های آسمان آرزوها…';
    try {
      const response = await fetch(`${api}?select=id,display_name&order=created_at.asc&limit=1000`, {
        headers: { apikey: key, Prefer: 'count=exact' }, cache: 'no-store'
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = await response.json();
      const countHeader = response.headers.get('content-range')?.split('/')[1];
      const totalCount = countHeader && countHeader !== '*' && Number.isFinite(Number(countHeader)) ? Number(countHeader) : rows.length;
      wall.replaceChildren();
      if (!rows.length) note.textContent = 'هنوز آرزویی ثبت نشده؛ شاید اولین نام از آنِ تو باشد.';
      else {
        note.textContent = `${fa(totalCount)} آرزو در آسمان ثبت شده است؛ متن همهٔ آرزوها خصوصی می‌ماند.`;
        rows.forEach((row, i) => {
          const card = document.createElement('li');
          card.className = 'wish-card';
          const star = document.createElement('span');
          star.className = 'wish-card-star';
          star.textContent = '✦';
          const number = document.createElement('span');
          number.className = 'wish-card-number';
          number.textContent = `آرزوی ${fa(i + 1)}`;
          const person = document.createElement('strong');
          person.className = 'wish-card-name';
          person.textContent = row.display_name || 'یک دوست';
          card.append(star, number, person);
          wall.append(card);
        });
      }
      revealMessage.textContent = 'تعداد آرزوها و نام‌های ثبت‌شده نمایش داده می‌شوند؛ متن آرزوها خصوصی می‌ماند.';
    } catch (error) {
      note.textContent = 'دریافت نام‌ها ممکن نشد؛ اتصال پایگاه داده و اجرای فایل تنظیمات Supabase را بررسی کن. دوباره تلاش می‌کنیم.';
      console.error('Yalda wishes:', error);
    } finally {
      loadingWall = false;
      if (!poll) poll = window.setInterval(loadWall, 30000);
    }
  }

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
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 160)}`);
      try { localStorage.setItem(submittedKey, '1'); } catch { /* storage may be blocked */ }
      submit.disabled = name.disabled = wish.disabled = consent.disabled = true;
      setStatus(Date.now() < revealAt ? 'آرزویت ثبت شد؛ نامت در شب یلدا همراه تعداد آرزوها نمایش داده می‌شود. متن آرزو خصوصی می‌ماند. ✦' : 'آرزویت ثبت شد؛ نامت به فهرست عمومی اضافه شد و متن آرزو خصوصی می‌ماند. ✦', 'success');
      if (Date.now() >= revealAt) await loadWall();
    } catch (error) {
      submit.disabled = false;
      setStatus('ثبت آرزو انجام نشد. اتصال اینترنت یا تنظیمات پایگاه داده را بررسی کن.', 'error');
      console.error('Yalda wish submission:', error);
    }
  });

  title.textContent = 'نام‌های آسمان آرزوها';
  updateRevealInfo();
  updateForm();
  if (configured && Date.now() >= revealAt) {
    title.textContent = 'نام‌های آشکارشدهٔ یلدا';
    loadWall();
  } else if (configured) {
    title.textContent = 'نام‌هایی که در شب یلدا آشکار می‌شوند';
    note.textContent = 'آرزوها ثبت می‌شوند، اما تعداد و نام‌ها تا زمان گشایش آسمان پنهان می‌مانند؛ متن آرزوها خصوصی می‌ماند.';
    const revealTimer = window.setInterval(() => {
      if (Date.now() >= revealAt) {
        window.clearInterval(revealTimer);
        title.textContent = 'نام‌های آشکارشدهٔ یلدا';
        updateRevealInfo();
        updateForm();
        loadWall();
      } else {
        updateRevealInfo();
      }
    }, 1000);
  }
})();
