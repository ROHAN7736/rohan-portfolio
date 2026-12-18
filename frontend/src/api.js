export const RESUME = '/api/resumes/resume/'

export async function getProjects() {
  const r = await fetch('/api/projects/')
  if (!r.ok) throw new Error('projects')
  return r.json()
}

export async function sendContact(payload) {
  const r = await fetch('/api/contact/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) {
    const first = data.errors && Object.values(data.errors)[0]
    throw new Error(first || data.error || 'Something went wrong. Please try again.')
  }
}
