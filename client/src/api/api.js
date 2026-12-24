async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api/groups${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null;

  // If Express is down, the Vite proxy answers with an empty page instead of JSON.
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(data?.message ?? 'The server is not responding. Is the backend running?');
  }
  return data;
}

export const api = {
  listGroups: () => request(''),
  createGroup: (group) => request('', { method: 'POST', body: group }),
  getGroup: (groupId) => request(`/${groupId}`),
  deleteGroup: (groupId) => request(`/${groupId}`, { method: 'DELETE' }),
  getSummary: (groupId) => request(`/${groupId}/summary`),

  addMember: (groupId, name) => request(`/${groupId}/members`, { method: 'POST', body: { name } }),
  removeMember: (groupId, memberId) =>
    request(`/${groupId}/members/${memberId}`, { method: 'DELETE' }),

  listExpenses: (groupId, category) =>
    request(`/${groupId}/expenses${category ? `?category=${category}` : ''}`),
  createExpense: (groupId, expense) =>
    request(`/${groupId}/expenses`, { method: 'POST', body: expense }),
  updateExpense: (groupId, expenseId, expense) =>
    request(`/${groupId}/expenses/${expenseId}`, { method: 'PUT', body: expense }),
  deleteExpense: (groupId, expenseId) =>
    request(`/${groupId}/expenses/${expenseId}`, { method: 'DELETE' }),

  listPayments: (groupId) => request(`/${groupId}/payments`),
  createPayment: (groupId, payment) =>
    request(`/${groupId}/payments`, { method: 'POST', body: payment }),
  deletePayment: (groupId, paymentId) =>
    request(`/${groupId}/payments/${paymentId}`, { method: 'DELETE' }),
};
