const navToggle = document.querySelector('[data-nav-toggle]');
const nav = document.querySelector('[data-nav]');
const year = document.querySelector('[data-year]');
const contactForm = document.querySelector('[data-contact-form]');
const submitButton = document.querySelector('[data-submit-button]');
const formStatus = document.querySelector('[data-form-status]');
const aiForm = document.querySelector('[data-ai-form]');
const aiResult = document.querySelector('[data-ai-result]');

if (year) {
  year.textContent = new Date().getFullYear();
}

navToggle?.addEventListener('click', () => {
  if (!nav) return;

  const isOpen = nav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

nav?.addEventListener('click', (event) => {
  const target = event.target;

  if (target instanceof HTMLAnchorElement) {
    nav.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  }
});

const validators = {
  name: (value) => value.trim().length >= 2 ? '' : 'Введите имя не короче 2 символов.',
  phone: (value) => /^[+()\d\s-]{6,}$/.test(value.trim()) ? '' : 'Введите корректный телефон.',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Введите корректный email.',
  message: (value) => value.trim().length >= 10 ? '' : 'Комментарий должен быть не короче 10 символов.'
};

function setStatus(type, message) {
  if (!formStatus) return;

  formStatus.className = `form-status field--full is-visible is-${type}`;
  formStatus.textContent = message;
}

function clearErrors(form) {
  form.querySelectorAll('small[data-error-for]').forEach((item) => {
    item.textContent = '';
  });

  if (formStatus) {
    formStatus.className = 'form-status field--full';
    formStatus.textContent = '';
  }
}

function validateForm(form) {
  clearErrors(form);

  const data = new FormData(form);
  let isValid = true;

  Object.entries(validators).forEach(([field, validate]) => {
    const error = validate(String(data.get(field) || ''));

    if (error) {
      isValid = false;

      const errorNode = form.querySelector(`[data-error-for="${field}"]`);
      if (errorNode) {
        errorNode.textContent = error;
      }
    }
  });

  return isValid;
}

function isSuccessfulResponse(result) {
  return result?.ok === true || result?.success === true;
}

contactForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!submitButton) {
    setStatus('error', 'Кнопка отправки не найдена в разметке.');
    return;
  }

  if (!validateForm(contactForm)) {
    setStatus('error', 'Проверьте поля формы. Есть ошибки заполнения.');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Отправка...';
  setStatus('success', 'Отправляем сообщение...');

  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: {
        Accept: 'application/json'
      }
    });

    const result = await response.json().catch(() => ({
      ok: false,
      message: 'Сервер вернул некорректный ответ.'
    }));

    if (!response.ok || !isSuccessfulResponse(result)) {
      throw new Error(result.message || 'Не удалось отправить сообщение.');
    }

    contactForm.reset();
    setStatus('success', result.message || 'Сообщение отправлено. Проверьте почту.');
  } catch (error) {
    setStatus('error', error.message || 'Произошла ошибка отправки.');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Отправить сообщение';
  }
});

function buildLocalAiSummary(text) {
  const lower = text.toLowerCase();
  const tags = [];

  if (/лендинг|страниц|верстк|frontend|фронт/.test(lower)) {
    tags.push('frontend');
  }

  if (/api|сервер|backend|php|node|форма|почт/.test(lower)) {
    tags.push('API/backend');
  }

  if (/crm|интеграц|webhook|веб-хук|бот/.test(lower)) {
    tags.push('интеграция');
  }

  if (/seo|geo|aeo|поиск|структур/.test(lower)) {
    tags.push('SEO/GEO');
  }

  if (tags.length === 0) {
    tags.push('общая веб-задача');
  }

  const risks = [];

  if (/форма|почт|email|заявк/.test(lower)) {
    risks.push('проверить доставку писем и защиту от спама');
  }

  if (/api|интеграц|crm|webhook|веб-хук/.test(lower)) {
    risks.push('зафиксировать формат данных и обработку ошибок API');
  }

  if (/лендинг|страниц|верстк/.test(lower)) {
    risks.push('проверить адаптивность и скорость загрузки');
  }

  if (risks.length === 0) {
    risks.push('сначала уточнить цель, ограничения и критерии готовности');
  }

  return `
    <strong>Тип задачи:</strong> ${tags.join(', ')}.<br>
    <strong>Главный риск:</strong> ${risks[0]}.<br>
    <strong>Следующий шаг:</strong> собрать минимально рабочий контур, проверить ошибки и только потом полировать внешний вид.
  `;
}

aiForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!aiResult) return;

  const text = new FormData(aiForm).get('task')?.toString().trim() || '';

  if (text.length < 10) {
    aiResult.innerHTML = 'Опишите задачу чуть подробнее — минимум 10 символов.';
    return;
  }

  aiResult.innerHTML = buildLocalAiSummary(text);
});