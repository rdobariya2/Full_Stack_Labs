let currentPage = 1;
const pageSize = 8;
let totalPages = 1;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("current-year").textContent = new Date().getFullYear();
  loadRoles();
  document.getElementById("role-form").addEventListener("submit", submitRole);
  document.getElementById("prev-page").addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      loadRoles();
    }
  });
  document.getElementById("next-page").addEventListener("click", () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadRoles();
    }
  });
});

async function loadRoles() {
  const main = document.getElementById("main-content");
  const loading = document.getElementById("loading-message");
  const errorEl = document.getElementById("error-message");

  try {
    const page = await window.roleRepository.getPage({ page: currentPage, limit: pageSize });
    loading.hidden = true;
    main.querySelectorAll(".role-section").forEach((el) => el.remove());
    const section = document.createElement("section");
    section.className = "role-section";
    const ul = document.createElement("ul");
    ul.className = "role-list";
    page.data.forEach((role) => {
      const li = document.createElement("li");
      const title = document.createElement("span");
      title.className = "role-title";
      title.textContent = role.title;
      li.appendChild(title);
      const desc = document.createElement("span");
      desc.className = "role-description";
      desc.textContent = `${role.description} (${role.category})`;
      li.appendChild(desc);
      ul.appendChild(li);
    });
    section.appendChild(ul);
    main.appendChild(section);
    updatePagination(page);
  } catch (err) {
    console.error(err);
    loading.hidden = true;
    errorEl.hidden = false;
    errorEl.textContent =
      "Could not load roles. " +
      "Make sure the back-end is running (in backend: npm run dev) and try again. " +
      `(${err.message})`;
  }
}

async function submitRole(event) {
  event.preventDefault();
  const form = event.target;
  const message = document.getElementById("role-form-message");
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    await window.roleRepository.create(data);
    message.textContent = "Role added.";
    form.reset();
    // A new role goes to the end of the list, so start back at page 1.
    currentPage = 1;
    loadRoles();
  } catch (err) {
    message.textContent = err.message;
  }
}

function updatePagination(page) {
  totalPages = page.totalPages;
  document.getElementById("page-label").textContent = `Page ${page.page} of ${page.totalPages}`;
  document.getElementById("prev-page").disabled = page.page <= 1;
  document.getElementById("next-page").disabled = page.page >= page.totalPages;
  const nav = document.getElementById("pagination");
  nav.hidden = false;
  // Keep the controls under the list, not above the form.
  document.getElementById("main-content").appendChild(nav);
}
