const apiUrl = '/api/subscriptions'; // adjust base path if different

export async function updateSubscription(id, data) {
  const res = await fetch(`${apiUrl}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update');
  return res.json();
}

export async function deleteSubscription(id) {
  const res = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete');
  return res.json();
}

export default { updateSubscription, deleteSubscription };
