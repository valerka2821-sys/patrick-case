// Telegram WebApp
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#0c0e12');
  tg.setBackgroundColor('#0c0e12');
  tg.enableClosingConfirmation();
  document.getElementById('closeBtn').addEventListener('click', () => tg.close());
} else {
  document.getElementById('closeBtn').addEventListener('click', () => history.back());
}

// Data — в стиле Patrick Games + Tiger Case
const freeCases = [
  {
    id: 'church-mouse',
    name: 'Церковная мышь',
    emoji: '🐭',
    price: 0,
    free: true,
    items: ['🐭', '🐱', '🍪', '⛪', '🧀', '🎁', '⭐', '💎']
  },
  {
    id: 'patrick-star',
    name: 'Patrick x Star!',
    emoji: '⭐',
    price: 0,
    free: true,
    items: ['⭐', '🦆', '🐯', '🎁', '💎', '🏆', '🔥', '👑']
  }
];

const paidCases = [
  {
    id: 'starter',
    name: 'Стартовый',
    emoji: '📦',
    price: 25,
    free: false,
    items: ['🎁', '⭐', '💎', '🧸', '🎀', '🚗', '🎩', '🎂']
  },
  {
    id: 'premium',
    name: 'Премиум Патрик',
    emoji: '👑',
    price: 150,
    free: false,
    items: ['👑', '💎', '🏆', '⭐', '🔥', '💰', '🚀', '🎯']
  },
  {
    id: 'legendary',
    name: 'Легендарный',
    emoji: '🔥',
    price: 500,
    free: false,
    items: ['🔥', '👑', '💎', '🏆', '⭐', '💰', '🚀', '🎯']
  },
  {
    id: 'mega',
    name: 'Мега Сундук',
    emoji: '💎',
    price: 1000,
    free: false,
    items: ['💎', '👑', '🏆', '⭐', '🔥', '💰', '🚀', '🎯']
  }
];

let balance = 21;
let currentCase = null;

// Render cases
function renderCaseCard(c) {
  return `
    <div class="case-card" data-id="${c.id}">
      <div class="case-image">
        <span class="emoji">${c.emoji}</span>
      </div>
      <div class="case-info">
        <div class="case-name">${c.name}</div>
        <div class="case-meta">
          <span class="${c.free ? 'case-free' : 'case-price'}">
            ${c.free ? 'Бесплатно' : `⭐ ${c.price}`}
          </span>
        </div>
      </div>
    </div>
  `;
}

function renderCases() {
  document.getElementById('freeCases').innerHTML = freeCases.map(renderCaseCard).join('');
  document.getElementById('paidCases').innerHTML = paidCases.map(renderCaseCard).join('');

  document.querySelectorAll('.case-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      const all = [...freeCases, ...paidCases];
      currentCase = all.find(c => c.id === id);
      openModal(currentCase);
      if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
    });
  });
}

// Modal
const modal = document.getElementById('caseModal');
const openBtn = document.getElementById('openCaseBtn');
const resultEl = document.getElementById('result');
const resultItem = document.getElementById('resultItem');
const resultText = document.getElementById('resultText');

function openModal(c) {
  document.getElementById('casePreview').textContent = c.emoji;
  document.getElementById('caseName').textContent = c.name;
  document.getElementById('casePrice').textContent = c.free
    ? 'Бесплатно • раз в 24 часа'
    : `Стоимость: ⭐ ${c.price}`;
  openBtn.classList.remove('hidden');
  resultEl.classList.add('hidden');
  openBtn.textContent = c.free ? 'Открыть бесплатно' : `Открыть за ⭐ ${c.price}`;
  openBtn.disabled = false;
  modal.classList.add('open');
}

function closeModal() {
  modal.classList.remove('open');
  currentCase = null;
}

document.getElementById('modalClose').addEventListener('click', closeModal);
modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);

// Open case logic (mock)
openBtn.addEventListener('click', () => {
  if (!currentCase) return;

  if (!currentCase.free && balance < currentCase.price) {
    if (tg) {
      tg.showAlert('Недостаточно звёзд! Пополните баланс.');
    } else {
      alert('Недостаточно звёзд! Пополните баланс.');
    }
    return;
  }

  if (!currentCase.free) {
    balance -= currentCase.price;
    updateBalance();
  }

  // Fake opening animation
  openBtn.textContent = 'Открываем...';
  openBtn.disabled = true;

  if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');

  setTimeout(() => {
    const items = currentCase.items;
    const won = items[Math.floor(Math.random() * items.length)];
    resultItem.textContent = won;
    resultText.textContent = `Вы выиграли ${won}!`;
    openBtn.classList.add('hidden');
    resultEl.classList.remove('hidden');
    openBtn.disabled = false;

    if (tg?.HapticFeedback) {
      tg.HapticFeedback.notificationOccurred('success');
    }
  }, 900);
});

document.getElementById('againBtn').addEventListener('click', () => {
  if (currentCase) openModal(currentCase);
});

// Balance
function updateBalance() {
  document.getElementById('balance').textContent = balance;
}

// Top up mock
document.getElementById('topupBtn').addEventListener('click', () => {
  if (tg) {
    tg.showPopup({
      title: 'Пополнение',
      message: 'В полной версии здесь будет оплата через Telegram Stars / TON.\n\nСейчас +100 ⭐ (демо)',
      buttons: [
        { id: 'ok', type: 'default', text: 'Получить +100 ⭐' },
        { type: 'cancel' }
      ]
    }, (btnId) => {
      if (btnId === 'ok') {
        balance += 100;
        updateBalance();
        if (tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
      }
    });
  } else {
    balance += 100;
    updateBalance();
    alert('+100 ⭐ (демо)');
  }
});

// Bottom nav
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    if (tab !== 'cases') {
      const label = btn.querySelector('.nav-label').childNodes[0].textContent.trim();
      if (tg) {
        tg.showAlert(`Раздел «${label}» в разработке.\nВ полной версии здесь будут мини-игры, бонусы и турнир.`);
      } else {
        alert(`Раздел «${label}» в разработке`);
      }
    }
    if (tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
  });
});

// Collapse free cases
document.getElementById('collapseFree')?.addEventListener('click', function () {
  const grid = document.getElementById('freeCases');
  const isHidden = grid.style.display === 'none';
  grid.style.display = isHidden ? '' : 'none';
  this.textContent = isHidden ? 'Свернуть ▲' : 'Развернуть ▼';
});

// Categories mock
document.getElementById('catBtn')?.addEventListener('click', () => {
  if (tg) tg.showAlert('Фильтр категорий — в следующей версии');
  else alert('Фильтр категорий — в следующей версии');
});

// Init
renderCases();
updateBalance();

console.log('%cPatrick Case Mini App', 'color: #ffb800; font-size: 16px; font-weight: bold');
console.log('Визуальная копия Tiger Case в стиле Patrick Games.\nДля продакшена нужен бэкенд, валидация initData, Stars payments, Provably Fair и т.д.');
