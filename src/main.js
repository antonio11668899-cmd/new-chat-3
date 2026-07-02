import './styles.css';

const STORAGE_KEY = 'xiaorou-console-v1';

const modules = [
  {
    id: 'memories',
    name: '回憶庫',
    icon: '🧠',
    description: '保存小柔需要長期記得的人設、偏好、重要背景。',
    placeholderTitle: '例如：主人喜歡的稱呼',
    placeholderContent: '例如：主人偏好溫柔但有效率的提醒方式。',
    contentLabel: '回憶內容',
  },
  {
    id: 'todos',
    name: '待辦庫',
    icon: '✅',
    description: '管理要提醒、追蹤、完成的事項。',
    placeholderTitle: '例如：週五前整理素材',
    placeholderContent: '例如：把照片分類並建立備份。',
    contentLabel: '待辦細節',
  },
  {
    id: 'tools',
    name: '工具庫',
    icon: '🧰',
    description: '記錄常用工具、用途、入口與操作備註。',
    placeholderTitle: '例如：圖片去背工具',
    placeholderContent: '例如：用於商品圖去背；串接狀態：手動。',
    contentLabel: '工具說明',
  },
  {
    id: 'sops',
    name: 'SOP庫',
    icon: '📋',
    description: '沉澱可重複執行的流程，讓小白也能照步驟完成。',
    placeholderTitle: '例如：發布貼文 SOP',
    placeholderContent: '例如：1. 檢查素材 2. 寫文案 3. 排程發布。',
    contentLabel: 'SOP步驟',
  },
];

const integrationSlots = [
  { name: 'Google Sheet', status: '預留資料同步位置', note: '未讀取 token 或 .env，之後可接 Apps Script / API。' },
  { name: 'Telegram', status: '預留通知機器人位置', note: '之後可接 bot webhook，現在僅顯示入口。' },
  { name: 'Make.com', status: '預留自動化流程位置', note: '之後可接 webhook 觸發跨平台流程。' },
  { name: 'Adobe', status: '預留創作工具位置', note: '之後可接 Adobe Express / Photoshop API。' },
];

const emptyState = modules.reduce((state, module) => ({ ...state, [module.id]: [] }), {});
let state = loadState();
let activeModuleId = modules[0].id;
let editingId = null;

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...emptyState, ...parsed };
  } catch {
    return { ...emptyState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatDate(value) {
  return new Intl.DateTimeFormat('zh-Hant', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function getActiveModule() {
  return modules.find((module) => module.id === activeModuleId);
}

function createItem(title, content) {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title,
    content,
    createdAt: now,
    updatedAt: now,
  };
}

function upsertItem(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const title = form.title.value.trim();
  const content = form.content.value.trim();

  if (!title || !content) {
    showToast('請先填寫標題與內容，小柔才存得起來喔。');
    return;
  }

  if (editingId) {
    state[activeModuleId] = state[activeModuleId].map((item) =>
      item.id === editingId ? { ...item, title, content, updatedAt: new Date().toISOString() } : item,
    );
    showToast('已更新資料。');
  } else {
    state[activeModuleId] = [createItem(title, content), ...state[activeModuleId]];
    showToast('已新增資料。');
  }

  editingId = null;
  saveState();
  render();
}

function editItem(id) {
  editingId = id;
  render();
  document.querySelector('#title')?.focus();
}

function deleteItem(id) {
  const item = state[activeModuleId].find((entry) => entry.id === id);
  if (!item || !confirm(`確定要刪除「${item.title}」嗎？`)) return;
  state[activeModuleId] = state[activeModuleId].filter((entry) => entry.id !== id);
  if (editingId === id) editingId = null;
  saveState();
  showToast('已刪除資料。');
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function switchModule(id) {
  activeModuleId = id;
  editingId = null;
  render();
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2200);
}

function renderModuleButtons() {
  return modules
    .map((module) => {
      const count = state[module.id].length;
      return `<button class="module-card ${module.id === activeModuleId ? 'active' : ''}" data-module="${module.id}" type="button">
        <span class="module-icon">${module.icon}</span>
        <span><strong>${module.name}</strong><small>${module.description}</small></span>
        <em>${count}</em>
      </button>`;
    })
    .join('');
}

function renderForm(module) {
  const editingItem = state[activeModuleId].find((item) => item.id === editingId);
  return `<form class="panel form-panel" id="entry-form">
    <div class="section-heading">
      <p>${editingItem ? '編輯資料' : '新增資料'}</p>
      <h2>${module.icon} ${module.name}</h2>
    </div>
    <label for="title">標題</label>
    <input id="title" name="title" value="${escapeHtml(editingItem?.title ?? '')}" placeholder="${module.placeholderTitle}" autocomplete="off" />
    <label for="content">${module.contentLabel}</label>
    <textarea id="content" name="content" rows="7" placeholder="${module.placeholderContent}">${escapeHtml(editingItem?.content ?? '')}</textarea>
    <div class="form-actions">
      <button class="primary" type="submit">${editingItem ? '儲存修改' : '新增到小柔'}</button>
      ${editingItem ? '<button class="ghost" type="button" id="cancel-edit">取消編輯</button>' : ''}
    </div>
  </form>`;
}

function renderItems(module) {
  const items = state[activeModuleId];
  if (!items.length) {
    return `<section class="panel empty-state"><div>🌱</div><h3>${module.name}目前是空的</h3><p>從左側表單新增第一筆資料，小柔會先幫你存在瀏覽器 localStorage。</p></section>`;
  }

  return `<section class="item-list" aria-label="${module.name}清單">
    ${items
      .map(
        (item) => `<article class="panel item-card">
          <div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.content).replaceAll('\n', '<br />')}</p>
          </div>
          <footer>
            <small>更新：${formatDate(item.updatedAt)}</small>
            <div>
              <button class="ghost" data-edit="${item.id}" type="button">編輯</button>
              <button class="danger" data-delete="${item.id}" type="button">刪除</button>
            </div>
          </footer>
        </article>`,
      )
      .join('')}
  </section>`;
}

function renderIntegrations() {
  return integrationSlots
    .map(
      (slot) => `<article class="integration-card">
        <strong>${slot.name}</strong>
        <span>${slot.status}</span>
        <p>${slot.note}</p>
      </article>`,
    )
    .join('');
}

function render() {
  const module = getActiveModule();
  document.querySelector('#app').innerHTML = `<main class="shell">
    <header class="hero">
      <div>
        <p class="eyebrow">Xiaorou Control Center · MVP v1.0</p>
        <h1>小柔中控台</h1>
        <p>先把回憶、待辦、工具與 SOP 管起來；不碰 token、不碰 .env，資料暫存在本機瀏覽器。</p>
      </div>
      <div class="status-pill">localStorage 模式</div>
    </header>

    <section class="quick-start panel">
      <div class="section-heading"><p>檔案結構與執行步驟</p><h2>小白可照做</h2></div>
      <ol>
        <li><strong>檔案：</strong><code>index.html</code>、<code>src/main.js</code>、<code>src/styles.css</code>、<code>README.md</code>。</li>
        <li><strong>啟動：</strong><code>npm run dev</code> 後開啟終端機顯示的網址。</li>
        <li><strong>保存：</strong>新增、查看、編輯、刪除都會寫入 localStorage。</li>
      </ol>
    </section>

    <nav class="module-grid" aria-label="資料庫切換">${renderModuleButtons()}</nav>

    <section class="workspace">
      ${renderForm(module)}
      <div>${renderItems(module)}</div>
    </section>

    <section class="panel integrations">
      <div class="section-heading"><p>串接預留區</p><h2>之後可接外部服務</h2></div>
      <div class="integration-grid">${renderIntegrations()}</div>
    </section>
  </main>`;

  document.querySelectorAll('[data-module]').forEach((button) => {
    button.addEventListener('click', () => switchModule(button.dataset.module));
  });
  document.querySelector('#entry-form').addEventListener('submit', upsertItem);
  document.querySelector('#cancel-edit')?.addEventListener('click', cancelEdit);
  document.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', () => editItem(button.dataset.edit));
  });
  document.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => deleteItem(button.dataset.delete));
  });
}

render();
