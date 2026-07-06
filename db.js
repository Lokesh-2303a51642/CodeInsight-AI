const { Pool } = require("pg");

// Many managed Postgres providers (Neon, Supabase, Render, Heroku, etc.)
// require SSL. Allow it to be toggled via DATABASE_SSL, defaulting to off
// for local development.
const useSSL = String(process.env.DATABASE_SSL).toLowerCase() === "true";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

// Without this handler, an unexpected error on an idle client (e.g. the
// database restarting or a network blip) would throw an uncaught
// exception and crash the whole process.
pool.on("error", (err) => {
  console.error("❌ Unexpected PostgreSQL pool error:", err.message);
});

async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      username VARCHAR(100) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      last_login TIMESTAMP,
      reset_token VARCHAR(255),
      reset_token_expiry TIMESTAMP,
      theme VARCHAR(10) DEFAULT 'dark'
    );

    CREATE TABLE IF NOT EXISTS user_stats (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      errors_explained INTEGER DEFAULT 0,
      code_analyses INTEGER DEFAULT 0,
      code_reviews INTEGER DEFAULT 0,
      ai_chats INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_history (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(50) NOT NULL,
      input_text TEXT,
      output_text TEXT,
      language VARCHAR(50),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_token);
    CREATE INDEX IF NOT EXISTS idx_user_history_user_id_created_at ON user_history(user_id, created_at DESC);
  `);
  console.log("✅ Database schema ready");
}

module.exports = { pool, initSchema };
