import { sql, hashPassword, verifyPassword } from './db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { action, email, password, name } = req.body || {};

  try {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (action === 'signup') {
      const cleanName = String(name || '').trim();
      if (!cleanEmail || !cleanPassword || !cleanName) {
        return res.status(400).json({ error: '이름, 이메일, 비밀번호를 모두 입력해 주세요.' });
      }
      if (cleanPassword.length < 4) {
        return res.status(400).json({ error: '비밀번호는 4자 이상으로 입력해 주세요.' });
      }

      const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${cleanEmail}`;
      if (existing.length > 0) {
        return res.status(409).json({ error: '이미 가입된 이메일입니다.' });
      }

      const countRes = await sql`SELECT COUNT(*)::int AS count FROM users`;
      const isAdmin = Number(countRes[0]?.count ?? 0) === 0 || cleanEmail === 'admin@woorijib.com';
      const hashed = hashPassword(cleanPassword);

      const result = await sql`
        INSERT INTO users (email, password, name, is_admin)
        VALUES (${cleanEmail}, ${hashed}, ${cleanName}, ${isAdmin})
        RETURNING id, email, name, is_admin, created_at;
      `;
      return res.status(200).json({ user: result[0] });
    }

    if (action === 'login') {
      if (!cleanEmail || !cleanPassword) {
        return res.status(400).json({ error: '이메일과 비밀번호를 입력해 주세요.' });
      }

      const rows = await sql`
        SELECT id, email, password, name, is_admin, created_at
        FROM users
        WHERE LOWER(email) = ${cleanEmail};
      `;
      if (rows.length === 0) {
        return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });
      }

      const userRow = rows[0];
      const check = verifyPassword(cleanPassword, userRow.password);
      if (!check || !check.valid) {
        return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다.' });
      }

      if (check.needsUpgrade) {
        const upgraded = hashPassword(cleanPassword);
        await sql`UPDATE users SET password = ${upgraded} WHERE id = ${userRow.id}`;
      }

      const { password: _, ...safeUser } = userRow;
      return res.status(200).json({ user: safeUser });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
