const API_URL = 'http://localhost:3001/todos'

async function request(url, options) {
  const response = await fetch(url, options)

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Please try again.`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function getTodos() {
  return request(API_URL)
}

export function createTodo(title) {
  return request(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, completed: false }),
  })
}

export function updateTodo(id, updates) {
  return request(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  })
}

export function deleteTodo(id) {
  return request(`${API_URL}/${id}`, { method: 'DELETE' })
}
