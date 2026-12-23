import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = neon(connectionString);

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { rows } = await sql`SELECT * FROM bookings ORDER BY created_at DESC`;
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const { booking_code, user_email, room_id, room_name, check_in, guests, total_price } = req.body;
      const { rows } = await sql`
        INSERT INTO bookings (booking_code, user_email, room_id, room_name, check_in, guests, total_price)
        VALUES (${booking_code}, ${user_email}, ${room_id}, ${room_name}, ${check_in}, ${Number(guests) || 1}, ${Number(total_price) || 0})
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM bookings WHERE id = ${id}`;
      return res.status(200).json({ deleted: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
