import pg from 'pg'
import bcrypt from 'bcryptjs'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      nama          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'member',
      goals         TEXT[] NOT NULL DEFAULT '{}',
      verified      BOOLEAN NOT NULL DEFAULT FALSE,
      otp_hash      TEXT,
      otp_expires   TIMESTAMPTZ,
      otp_attempts  INT NOT NULL DEFAULT 0,
      otp_sent_at   TIMESTAMPTZ,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )`)

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await pool.query(
      `INSERT INTO users (nama, email, password_hash, role, verified)
       VALUES ('Admin FitAtHome', $1, $2, 'admin', TRUE) ON CONFLICT (email) DO NOTHING`,
      [ADMIN_EMAIL.toLowerCase(), await bcrypt.hash(ADMIN_PASSWORD, 10)])
  }
}

// Tabel dibuat sekali; bila gagal, dicoba lagi pada permintaan berikutnya.
let started
export const ready = () => (started ??= init().catch(e => { started = undefined; throw e }))
