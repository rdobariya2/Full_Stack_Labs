(function () {
  const baseUrl = () => window.PIXELL_API_BASE_URL;

  async function handleResponse(response) {
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = body?.error?.message || `Request failed (${response.status}).`;
      throw new Error(message);
    }
    return body.data;
  }

  async function handlePageResponse(response) {
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = body?.error?.message || `Request failed (${response.status}).`;
      throw new Error(message);
    }
    return body;
  }

  window.employeeRepository = {
    // One page of employees, with page, limit, total and totalPages.
    async getPage(options = {}) {
      const params = new URLSearchParams();
      if (options.department) params.set("department", options.department);
      if (options.roleId) params.set("roleId", options.roleId);
      params.set("page", String(options.page || 1));
      params.set("limit", String(options.limit || 8));
      const response = await fetch(`${baseUrl()}/employees?${params.toString()}`);
      return handlePageResponse(response);
    },

    async getAll(filters = {}) {
      const params = new URLSearchParams();
      if (filters.department) params.set("department", filters.department);
      if (filters.roleId) params.set("roleId", filters.roleId);
      // The form dropdowns need every employee, so ask for the biggest page.
      params.set("limit", "50");
      const query = params.toString();
      const response = await fetch(`${baseUrl()}/employees${query ? `?${query}` : ""}`);
      return handleResponse(response);
    },

    async getById(id) {
      const response = await fetch(`${baseUrl()}/employees/${encodeURIComponent(id)}`);
      return handleResponse(response);
    },

    async create(input) {
      const token = await window.pixellAuth.getToken();
      const response = await fetch(`${baseUrl()}/employees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(input),
      });
      return handleResponse(response);
    },
  };
})();
