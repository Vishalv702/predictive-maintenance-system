const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
export async function predictFailure(payload) {
  const response = await fetch(`${API_BASE}/predict`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.detail || 'Prediction request failed')
  return data
}
