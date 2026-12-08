let currentPage = 1;
const pageSize = 8;
let totalPages = 1;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("current-year").textContent = new Date().getFullYear();
  loadDirectory();
  document.getElementById("employee-form").addEventListener("submit", submitEmployee);
  document.getElementById("prev-page").addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      loadDirectory();
    }
  });
  document.getElementById("next-page").addEventListener("click", () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadDirectory();
    }
  });
});

async function submitEmployee(event) {
  event.preventDefault();
  const form = event.target;
  const message = document.getElementById("employee-form-message");
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    await window.employeeRepository.create(data);
    message.textContent = "Employee added.";
    form.reset();
    // A new employee goes to the end of the list, so start back at page 1.
    currentPage = 1;
    loadDirectory();
  } catch (err) {
    message.textContent = err.message;
  }
}

function fillFormOptions(employees, roles) {
  const deptSelect = document.getElementById("department-select");
  const roleSelect = document.getElementById("role-select");
  deptSelect.innerHTML = "";
  roleSelect.innerHTML = "";
  const departments = [...new Set(employees.map((e) => e.department))];
  departments.forEach((name) => {
    const option = document.createElement("option");
    option.textContent = name;
    deptSelect.appendChild(option);
  });
  roles.forEach((role) => {
    const option = document.createElement("option");
    option.value = role.id;
    option.textContent = role.title;
    roleSelect.appendChild(option);
  });
}

async function loadDirectory() {
  const main = document.getElementById("main-content");
  const loading = document.getElementById("loading-message");
  const errorEl = document.getElementById("error-message");

  try {
    const [page, allEmployees, roles] = await Promise.all([
      window.employeeRepository.getPage({ page: currentPage, limit: pageSize }),
      // The form dropdowns need every employee, not just this page.
      window.employeeRepository.getAll(),
      window.roleRepository.getAll(),
    ]);
    const roleById = new Map(roles.map((role) => [role.id, role]));
    fillFormOptions(allEmployees, roles);
    renderDirectory(main, page.data, roleById);
    updatePagination(page);
  } catch (err) {
    console.error(err);
    loading.hidden = true;
    errorEl.hidden = false;
    errorEl.textContent =
      "Could not load the employee directory. " +
      "Make sure the back-end is running (in backend: npm run dev) and try again. " +
      `(${err.message})`;
  }
}

function renderDirectory(main, employees, roleById) {
  document.getElementById("loading-message").hidden = true;
  main.querySelectorAll(".department-section").forEach((el) => el.remove());

  const byDepartment = new Map();
  employees.forEach((emp) => {
    if (!byDepartment.has(emp.department)) byDepartment.set(emp.department, []);
    byDepartment.get(emp.department).push(emp);
  });

  byDepartment.forEach((deptEmployees, departmentName) => {
    const section = document.createElement("section");
    section.className = "department-section";

    const title = document.createElement("h2");
    title.className = "department-title";
    title.textContent = departmentName;
    section.appendChild(title);

    const ul = document.createElement("ul");
    ul.className = "employee-list";

    deptEmployees.forEach((emp) => {
      const li = document.createElement("li");

      const name = document.createElement("span");
      name.className = "employee-name";
      name.textContent = emp.fullName || `${emp.firstName} ${emp.lastName}`;
      li.appendChild(name);

      const roleTitle = emp.roleTitle || roleById.get(emp.roleId)?.title;
      if (roleTitle) {
        const role = document.createElement("span");
        role.className = "employee-role";
        role.textContent = roleTitle;
        li.appendChild(role);
      }

      ul.appendChild(li);
    });

    section.appendChild(ul);
    main.appendChild(section);
  });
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
