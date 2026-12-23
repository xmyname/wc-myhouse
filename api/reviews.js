import { sql } from './db.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { roomId } = req.query;
      if (roomId) {
        const rows = await sql`
          SELECT * FROM reviews WHERE room_id = ${Number(roomId)} ORDER BY created_at DESC
        `;
        return res.status(200).json(rows);
      }
      const rows = await sql`SELECT * FROM reviews ORDER BY created_at DESC LIMIT 50`;
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const { room_id, user_email, user_name, rating, comment } = req.body || {};
      const cleanComment = String(comment || '').trim();
      if (!room_id || !cleanComment) {
        return res.status(400).json({ error: '객실과 후기 내용을 입력해 주세요.' });
      }
      const clampedRating = Math.min(5, Math.max(1, Number(rating) || 5));
      const rows = await sql`
        INSERT INTO reviews (room_id, user_email, user_name, rating, comment)
        VALUES (
          ${Number(room_id)},
          ${String(user_email || 'guest@woorijib.com').trim()},
          ${String(user_name || '방문객').trim()},
          ${clampedRating},
          ${cleanComment}
        )
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM reviews WHERE id = ${Number(id)}`;
      return res.status(200).json({ deleted: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
