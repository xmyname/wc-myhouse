import { sql } from './db.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT
          r.*,
          COALESCE(ROUND(AVG(rv.rating)::numeric, 1), 5.0) AS avg_rating,
          COUNT(rv.id)::int AS review_count
        FROM rooms r
        LEFT JOIN reviews rv ON rv.room_id = r.id
        GROUP BY r.id
        ORDER BY r.id ASC
      `;
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const { name, description, price, capacity, type, image_url } = req.body || {};
      const rows = await sql`
        INSERT INTO rooms (name, description, price, capacity, type, image_url)
        VALUES (
          ${String(name || '').trim()},
          ${String(description || '').trim()},
          ${Math.max(0, Number(price) || 0)},
          ${Math.max(1, Number(capacity) || 2)},
          ${String(type || '당일치기').trim()},
          ${String(image_url || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80').trim()}
        )
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'PUT') {
      const { id, name, description, price, capacity, type, image_url } = req.body || {};
      const rows = await sql`
        UPDATE rooms
        SET
          name = ${String(name || '').trim()},
          description = ${String(description || '').trim()},
          price = ${Math.max(0, Number(price) || 0)},
          capacity = ${Math.max(1, Number(capacity) || 2)},
          type = ${String(type || '당일치기').trim()},
          image_url = ${String(image_url || '').trim()}
        WHERE id = ${Number(id)}
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM rooms WHERE id = ${Number(id)}`;
      return res.status(200).json({ deleted: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
