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

  window.roleRepository = {
    // One page of roles, with page, limit, total and totalPages.
    async getPage(options = {}) {
      const params = new URLSearchParams();
      params.set("page", String(options.page || 1));
      params.set("limit", String(options.limit || 8));
      const response = await fetch(`${baseUrl()}/roles?${params.toString()}`);
      return handlePageResponse(response);
    },

    async getAll() {
      // The form dropdown needs every role, so ask for the biggest page.
      const response = await fetch(`${baseUrl()}/roles?limit=50`);
      return handleResponse(response);
    },

    async getById(id) {
      const response = await fetch(`${baseUrl()}/roles/${encodeURIComponent(id)}`);
      return handleResponse(response);
    },

    async create(input) {
      const token = await window.pixellAuth.getToken();
      const response = await fetch(`${baseUrl()}/roles`, {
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
