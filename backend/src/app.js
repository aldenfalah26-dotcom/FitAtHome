import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomInt } from 'node:crypto'
import { pool, ready } from './db.js'
import { sendOtp } from './mail.js'

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) throw new Error('Isi DATABASE_URL dan JWT_SECRET di file .env')

const app = express()
app.use(cors())
app.use(express.json({ limit: '10kb' }))
app.use(async (req, res, next) => { await ready(); next() })

const EMAIL = /^\S+@\S+\.\S+$/
const GOALS = ['bakar-lemak', 'bentuk-otot', 'mobilitas']
const str = v => (typeof v === 'string' ? v : '')
const mail = v => str(v).trim().toLowerCase()
const publicUser = u => ({ nama: u.nama, email: u.email, role: u.role, goals: u.goals })
const session = u => ({ token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: publicUser(u) })
const findUser = async email => (await pool.query('SELECT * FROM users WHERE email = $1', [email])).rows[0]

// Buat OTP 6 digit, simpan hash-nya, lalu kirim. Jeda kirim ulang 60 detik.
async function issueOtp(user) {
  const code = String(randomInt(0, 1000000)).padStart(6, '0')
  const { rowCount } = await pool.query(
    `UPDATE users SET otp_hash = $1, otp_expires = now() + interval '10 minutes', otp_attempts = 0, otp_sent_at = now()
     WHERE id = $2 AND (otp_sent_at IS NULL OR otp_sent_at < now() - interval '60 seconds')`,
    [await bcrypt.hash(code, 10), user.id])
  if (!rowCount) return false
  try {
    await sendOtp(user.email, code)
  } catch (e) {
    await pool.query('UPDATE users SET otp_sent_at = NULL WHERE id = $1', [user.id])
    console.error(e)
    throw Object.assign(new Error('Gagal mengirim email OTP. Coba lagi.'), { status: 502 })
  }
  return true
}

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.post('/api/auth/register', async (req, res) => {
  const body = req.body ?? {}
  const nama = str(body.nama).trim(), email = mail(body.email), sandi = str(body.sandi)
  const goals = Array.isArray(body.goals) ? body.goals.filter(g => GOALS.includes(g)) : []
  if (nama.length < 3 || nama.length > 100) return res.status(400).json({ message: 'Nama 3-100 karakter.' })
  if (!EMAIL.test(email) || email.length > 200) return res.status(400).json({ message: 'Email tidak valid.' })
  if (sandi.length < 8 || sandi.length > 72) return res.status(400).json({ message: 'Kata sandi 8-72 karakter.' })

  // Email yang belum diverifikasi boleh mendaftar ulang; yang sudah aktif ditolak.
  const { rows } = await pool.query(
    `INSERT INTO users (nama, email, password_hash, goals) VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET nama = $1, password_hash = $3, goals = $4 WHERE users.verified = FALSE
     RETURNING *`,
    [nama, email, await bcrypt.hash(sandi, 10), goals])
  if (!rows[0]) return res.status(409).json({ message: 'Email sudah terdaftar. Silakan masuk.' })
  await issueOtp(rows[0])
  res.status(201).json({ message: 'Kode OTP dikirim ke email Anda.', email })
})

app.post('/api/auth/verify-otp', async (req, res) => {
  const email = mail(req.body?.email), code = str(req.body?.code).trim()
  // Jumlah percobaan dinaikkan sekaligus diperiksa (maksimal 5 kali per kode).
  const { rows: [u] } = await pool.query(
    `UPDATE users SET otp_attempts = otp_attempts + 1
     WHERE email = $1 AND otp_hash IS NOT NULL AND otp_expires > now() AND otp_attempts < 5 RETURNING *`,
    [email])
  if (!u) return res.status(400).json({ message: 'Kode kedaluwarsa atau percobaan habis. Kirim ulang kode.' })
  if (!await bcrypt.compare(code, u.otp_hash)) return res.status(400).json({ message: 'Kode OTP salah.' })
  await pool.query('UPDATE users SET verified = TRUE, otp_hash = NULL, otp_expires = NULL WHERE id = $1', [u.id])
  res.json(session(u))
})

app.post('/api/auth/resend-otp', async (req, res) => {
  const u = await findUser(mail(req.body?.email))
  if (!u || u.verified) return res.status(400).json({ message: 'Tidak ada verifikasi yang menunggu untuk email ini.' })
  if (!await issueOtp(u)) return res.status(429).json({ message: 'Tunggu 60 detik sebelum kirim ulang.' })
  res.json({ message: 'Kode baru dikirim.' })
})

app.post('/api/auth/login', async (req, res) => {
  const u = await findUser(mail(req.body?.email))
  if (!u || !await bcrypt.compare(str(req.body?.sandi), u.password_hash))
    return res.status(401).json({ message: 'Email atau kata sandi salah.' })
  if (!u.verified) {
    await issueOtp(u)
    return res.status(403).json({ message: 'Akun belum diverifikasi.', needOtp: true, email: u.email })
  }
  res.json(session(u))
})

app.get('/api/me', async (req, res) => {
  let id
  try { id = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), process.env.JWT_SECRET).id }
  catch { return res.status(401).json({ message: 'Sesi tidak valid. Silakan masuk lagi.' }) }
  const { rows: [u] } = await pool.query('SELECT * FROM users WHERE id = $1', [id])
  if (!u) return res.status(401).json({ message: 'Akun tidak ditemukan.' })
  res.json({ user: publicUser(u) })
})

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }))
app.use((err, req, res, next) => {
  if (!err.status) console.error(err)
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Terjadi kesalahan di server.' })
})

export default app
