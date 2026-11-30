// Usage: pnpm staff:grant <email>. Gives an existing user the Better Auth admin role (Deeds staff).
import pg from "pg";

const email = process.argv[2];
if (!email) {
  console.error("Usage: pnpm staff:grant <email>");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const { rowCount } = await pool.query(`UPDATE "user" SET role = 'admin' WHERE lower(email) = lower($1)`, [email]);
await pool.end();

if (!rowCount) {
  console.error(`No user with email ${email}. Sign up first.`);
  process.exit(1);
}
console.log(`${email} is now Deeds staff.`);
