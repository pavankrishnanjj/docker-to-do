const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api"
).replace(/\/$/, "");

/**
 * Send an HTTP request to the backend API and return parsed response data.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    throw new Error(
      "Unable to reach the server. Please make sure the backend is running."
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch (parseError) {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    throw new Error("Received an unexpected response from the server.");
  }

  if (!response.ok || (payload && payload.success === false)) {
    throw new Error(
      (payload && payload.message) ||
        `Request failed with status ${response.status}`
    );
  }

  return payload;
}

export async function getHealth() {
  return request("/health");
}

export async function getTodos() {
  return request("/todos");
}

export async function createTodo({ title, description }) {
  return request("/todos", {
    method: "POST",
    body: JSON.stringify({ title, description })
  });
}

export async function updateTodo(id, { title, description }) {
  return request(`/todos/${id}`, {
    method: "PUT",
    body: JSON.stringify({ title, description })
  });
}

export async function toggleTodo(id) {
  return request(`/todos/${id}/toggle`, {
    method: "PATCH"
  });
}

export async function deleteTodo(id) {
  return request(`/todos/${id}`, {
    method: "DELETE"
  });
}
