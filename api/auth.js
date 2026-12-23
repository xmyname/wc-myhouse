import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = neon(connectionString);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { action, email, password, name } = req.body;

  try {
    if (action === 'signup') {
      const countRes = await sql`SELECT COUNT(*) FROM users`;
      const isAdmin = parseInt(countRes.rows[0].count) === 0 || email === 'admin@woorijib.com';

      const result = await sql`
        INSERT INTO users (email, password, name, is_admin)
        VALUES (${email}, ${password}, ${name}, ${isAdmin})
        RETURNING id, email, name, is_admin, created_at;
      `;
      return res.status(200).json({ user: result.rows[0] });
    }

    if (action === 'login') {
      const result = await sql`
        SELECT id, email, name, is_admin, created_at FROM users
        WHERE email = ${email} AND password = ${password};
      `;
      if (result.rows.length === 0) {
        return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });
      }
      return res.status(200).json({ user: result.rows[0] });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}
