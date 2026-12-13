import { getToken } from './auth.js'

const BASE = import.meta.env.VITE_API_URL || '/api'

export async function api(path, body) {
  const token = getToken()
  let res
  try {
    res = await fetch(BASE + path, {
      method: body ? 'POST' : 'GET',
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Tidak bisa terhubung ke server.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.message || 'Server bermasalah. Coba lagi.'), { status: res.status, data })
  return data
}
