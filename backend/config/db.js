const fs = require("fs");
const mysql = require("mysql2/promise");

function buildSecurityOptions() {
  const opts = {};

  // Use TLS only if enabled
  if (String(process.env.DB_SSL).toLowerCase() === "true") {
    opts.ssl = {
      rejectUnauthorized:
        String(
          process.env.DB_SSL_REJECT_UNAUTHORIZED ?? "true"
        ).toLowerCase() !== "false",
    };

    if (process.env.DB_SSL_CA) {
      opts.ssl.ca = fs.readFileSync(process.env.DB_SSL_CA, "utf8");
    }
  }

  // Use server public key only if provided
  if (process.env.DB_PUBLIC_KEY_PATH) {
    opts.serverPublicKey = fs.readFileSync(
      process.env.DB_PUBLIC_KEY_PATH,
      "utf8"
    );
  }

  return opts;
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "the_little_artbox",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  enableKeepAlive: true,
  decimalNumbers: true,

  // ✅ Required for local MySQL 8 with caching_sha2_password
  allowPublicKeyRetrieval:
    String(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toLowerCase() === "true",

  ssl:
    String(process.env.DB_SSL).toLowerCase() === "true"
      ? buildSecurityOptions().ssl
      : false,

  ...buildSecurityOptions(),
});

async function connectDB() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();

    console.log(
      "✅ MySQL Connected Successfully:",
      process.env.DB_NAME || "the_little_artbox"
    );
  } catch (err) {
    console.error("❌ MySQL Connection Failed");
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = {
  pool,
  connectDB,
};