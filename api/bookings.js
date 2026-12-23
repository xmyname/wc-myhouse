import { sql } from './db.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await sql`SELECT * FROM bookings ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const { booking_code, user_email, room_id, room_name, check_in, guests, total_price, memo } = req.body || {};
      const rows = await sql`
        INSERT INTO bookings (booking_code, user_email, room_id, room_name, check_in, guests, total_price, status, memo)
        VALUES (
          ${String(booking_code || '')},
          ${String(user_email || '')},
          ${room_id ? Number(room_id) : null},
          ${String(room_name || '')},
          ${String(check_in || '')},
          ${Math.max(1, Number(guests) || 1)},
          ${Math.max(0, Number(total_price) || 0)},
          'CONFIRMED',
          ${String(memo || '').trim()}
        )
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'PATCH') {
      const { id, status } = req.body || {};
      const rows = await sql`
        UPDATE bookings SET status = ${String(status || 'CONFIRMED')}
        WHERE id = ${Number(id)}
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM bookings WHERE id = ${Number(id)}`;
      return res.status(200).json({ deleted: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
