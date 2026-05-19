// JS mínimo para comportamiento interactivo
// Se usa en las páginas para manejar Convocatorias y autenticación local.

const storageKey = 'upyConvocatorias';
const userStorageKey = 'upyUsers';
const currentUserKey = 'upyCurrentUser';
const allowedRoles = ['admin', 'encargado'];
let editingId = null;

function formatDate(date) {
  return new Intl.DateTimeFormat('es-MX', {
    year: 'numeric',
    month: 'long',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

function getPageLink(pageName) {
  return window.location.pathname.includes('/pages/') ? pageName : `pages/${pageName}`;
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(currentUserKey) || 'null');
}

function loadUsers() {
  const stored = localStorage.getItem(userStorageKey);
  if (!stored) return [];
  return JSON.parse(stored);
}

function saveUsers(users) {
  localStorage.setItem(userStorageKey, JSON.stringify(users));
}

function setCurrentUser(user) {
  localStorage.setItem(currentUserKey, JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem(currentUserKey);
  window.location.href = window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
}

function updateAuthNav() {
  const nav = document.querySelector('.main-nav');
  if (!nav) return;

  const existingAuthGroup = nav.querySelector('.auth-actions');
  if (existingAuthGroup) {
    existingAuthGroup.remove();
  }

  const user = getCurrentUser();
  if (user) {
    const authGroup = document.createElement('div');
    authGroup.className = 'auth-actions';

    const userInfo = document.createElement('span');
    userInfo.className = 'nav-user-info';
    userInfo.textContent = `${user.username} (${user.role})`;

    const logoutLink = document.createElement('a');
    logoutLink.href = '#';
    logoutLink.className = 'auth-link';
    logoutLink.textContent = 'Cerrar sesión';
    logoutLink.addEventListener('click', event => {
      event.preventDefault();
      logoutUser();
    });

    authGroup.appendChild(userInfo);
    authGroup.appendChild(logoutLink);
    nav.appendChild(authGroup);
  } else {
    const loginLink = document.createElement('a');
    loginLink.href = getPageLink('login.html');
    loginLink.className = 'auth-link';
    loginLink.textContent = 'Iniciar sesión';
    nav.appendChild(loginLink);
  }
}

function showMessage(elementId, message, isError = false) {
  const container = document.getElementById(elementId);
  if (!container) return;
  container.textContent = message;
  container.style.display = message ? 'block' : 'none';
  container.style.color = isError ? '#ad1457' : '#2e7d32';
}

function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const users = loadUsers();
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

    if (!user || user.password !== password) {
      showMessage('login-message', 'Usuario o contraseña incorrectos.', true);
      return;
    }

    setCurrentUser({ username: user.username, role: user.role });
    window.location.href = getPageLink('convocatorias.html');
  });
}

function initRegisterPage() {
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;

    if (!username || !password || !role) {
      showMessage('register-message', 'Completa todos los campos.', true);
      return;
    }

    const users = loadUsers();
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      showMessage('register-message', 'El nombre de usuario ya existe.', true);
      return;
    }

    users.push({ username, password, role });
    saveUsers(users);
    setCurrentUser({ username, role });
    window.location.href = getPageLink('convocatorias.html');
  });
}

function canPublish() {
  const user = getCurrentUser();
  return user && allowedRoles.includes(user.role);
}

function loadAnnouncements() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return [];

  const items = JSON.parse(stored);
  let changed = false;

  const normalized = items.map(item => {
    if (!item.id) {
      item.id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      changed = true;
    }
    return item;
  });

  if (changed) {
    saveAnnouncements(normalized);
  }

  return normalized;
}

function saveAnnouncements(items) {
  localStorage.setItem(storageKey, JSON.stringify(items));
}

function resetForm() {
  editingId = null;
  const form = document.getElementById('announcement-form');
  if (!form) return;
  form.reset();
  document.getElementById('announcement-id').value = '';
  document.querySelector('.dashboard-panel h2').textContent = 'Nuevo anuncio';
  document.querySelector('#announcement-form .btn-primary').textContent = 'Publicar anuncio';
  const cancelBtn = document.getElementById('cancel-edit-btn');
  if (cancelBtn) cancelBtn.style.display = 'none';
}

function populateForm(item) {
  editingId = item.id;
  document.getElementById('announcement-id').value = item.id;
  document.getElementById('title').value = item.title;
  document.getElementById('content').value = item.content;
  document.querySelector('.dashboard-panel h2').textContent = 'Editar anuncio';
  document.querySelector('#announcement-form .btn-primary').textContent = 'Guardar cambios';
  const cancelBtn = document.getElementById('cancel-edit-btn');
  if (cancelBtn) cancelBtn.style.display = 'inline-block';
}

function renderAnnouncements() {
  const list = document.getElementById('announcements');
  if (!list) return;

  const items = loadAnnouncements();
  const canEdit = canPublish();

  list.innerHTML = items.length === 0
    ? '<p>No hay anuncios publicados todavía.</p>'
    : items.map(item => {
      return `
        <article class="announcement-card" data-id="${item.id}">
          ${item.image ? `<img src="${item.image}" alt="Imagen del anuncio" />` : ''}
          <div class="card-body">
            <h3>${item.title}</h3>
            <p>${item.content}</p>
            <p class="meta">Publicado el ${item.date}</p>
            ${canEdit ? `
              <div class="card-actions">
                <button type="button" class="btn btn-secondary btn-small" data-action="edit">Editar</button>
                <button type="button" class="btn btn-danger btn-small" data-action="delete">Eliminar</button>
              </div>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');
}

function renderHomeAnnouncements(limit = 3) {
  const container = document.getElementById('home-announcements');
  if (!container) return;

  const items = loadAnnouncements();
  if (!items.length) {
    container.innerHTML = `
      <article class="announcement-card">
        <div class="card-body">
          <h3>Sin convocatorias activas</h3>
          <p>Aún no hay anuncios publicados en Convocatorias. Visita la página de <a href="${getPageLink('convocatorias.html')}">Convocatorias</a> para ver más detalles.</p>
        </div>
      </article>
    `;
    return;
  }

  const visible = items.slice(0, limit);
  container.innerHTML = visible.map(item => {
    const excerpt = item.content.length > 120
      ? `${item.content.slice(0, 120).trim()}...`
      : item.content;

    return `
      <article class="announcement-card">
        ${item.image ? `<img src="${item.image}" alt="Imagen del anuncio" />` : ''}
        <div class="card-body">
          <h3>${item.title}</h3>
          <p>${excerpt}</p>
          <p class="meta">Publicado el ${item.date}</p>
        </div>
      </article>
    `;
  }).join('');
}

async function handleFormSubmit(event) {
  event.preventDefault();

  if (!canPublish()) {
    alert('Solo los roles admin y encargado pueden crear o editar anuncios.');
    return;
  }

  const title = document.getElementById('title').value.trim();
  const content = document.getElementById('content').value.trim();
  const imageInput = document.getElementById('image');
  const idField = document.getElementById('announcement-id').value;

  if (!title || !content) {
    alert('Por favor completa el título y la descripción.');
    return;
  }

  let image = null;
  if (imageInput.files && imageInput.files[0]) {
    const file = imageInput.files[0];
    if (!file.type.startsWith('image/')) {
      alert('La imagen debe ser un archivo de imagen válido.');
      return;
    }
    image = await readFileAsDataURL(file);
  }

  const items = loadAnnouncements();

  if (idField) {
    const index = items.findIndex(item => item.id === idField);
    if (index !== -1) {
      items[index].title = title;
      items[index].content = content;
      if (image) {
        items[index].image = image;
      }
      items[index].date = formatDate(new Date());
      saveAnnouncements(items);
      resetForm();
      renderAnnouncements();
      return;
    }
  }

  const newItem = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    content,
    image,
    date: formatDate(new Date())
  };

  items.unshift(newItem);
  saveAnnouncements(items);
  renderAnnouncements();
  resetForm();
}

function handleAnnouncementAction(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const card = button.closest('.announcement-card');
  if (!card) return;
  const id = card.dataset.id;
  if (!id) return;

  if (action === 'edit') {
    startEdit(id);
  } else if (action === 'delete') {
    deleteAnnouncement(id);
  }
}

function startEdit(id) {
  if (!canPublish()) {
    alert('Solo los roles admin y encargado pueden editar anuncios.');
    return;
  }

  const items = loadAnnouncements();
  const item = items.find(item => item.id === id);
  if (!item) return;
  populateForm(item);
}

function deleteAnnouncement(id) {
  if (!canPublish()) {
    alert('Solo los roles admin y encargado pueden eliminar anuncios.');
    return;
  }

  if (!confirm('¿Eliminar este anuncio?')) return;
  const items = loadAnnouncements().filter(item => item.id !== id);
  saveAnnouncements(items);
  renderAnnouncements();
  if (editingId === id) {
    resetForm();
  }
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function applyConvocatoriasAccess() {
  const panel = document.querySelector('.dashboard-panel');
  const warning = document.getElementById('access-warning');
  const user = getCurrentUser();

  if (!warning || !panel) return;

  if (!canPublish()) {
    panel.style.display = 'none';
    warning.style.display = 'block';
    warning.innerHTML = user
      ? 'Solo los roles <strong>admin</strong> y <strong>encargado</strong> pueden publicar o editar anuncios.'
      : 'Debes iniciar sesión como <strong>admin</strong> o <strong>encargado</strong> para publicar anuncios.';
  } else {
    panel.style.display = 'block';
    warning.style.display = 'none';
    warning.innerHTML = '';
  }
}

function initConvocatoriasPage() {
  const form = document.getElementById('announcement-form');
  const list = document.getElementById('announcements');
  if (!form || !list) return;
  renderAnnouncements();
  applyConvocatoriasAccess();
  form.addEventListener('submit', handleFormSubmit);
  list.addEventListener('click', handleAnnouncementAction);
  const cancelBtn = document.getElementById('cancel-edit-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', resetForm);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  updateAuthNav();
  initLoginPage();
  initRegisterPage();
  initConvocatoriasPage();
  renderHomeAnnouncements();
});
