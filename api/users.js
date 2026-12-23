import { sql } from './db.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT id, email, name, is_admin, created_at FROM users ORDER BY created_at DESC
      `;
      return res.status(200).json(rows);
    }

    if (req.method === 'PATCH') {
      const { id, is_admin } = req.body || {};
      const rows = await sql`
        UPDATE users SET is_admin = ${Boolean(is_admin)}
        WHERE id = ${Number(id)}
        RETURNING id, email, name, is_admin, created_at;
      `;
      return res.status(200).json(rows[0]);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
