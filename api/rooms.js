import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = neon(connectionString);

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { rows } = await sql`SELECT * FROM rooms ORDER BY id ASC`;
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const { name, description, price, capacity, type, image_url } = req.body;
      const { rows } = await sql`
        INSERT INTO rooms (name, description, price, capacity, type, image_url)
        VALUES (${name}, ${description}, ${Number(price) || 0}, ${Number(capacity) || 2}, ${type || '당일치기'}, ${image_url || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'})
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'PUT') {
      const { id, name, description, price, capacity, type, image_url } = req.body;
      const { rows } = await sql`
        UPDATE rooms
        SET name = ${name}, description = ${description}, price = ${Number(price) || 0}, capacity = ${Number(capacity) || 2}, type = ${type || '당일치기'}, image_url = ${image_url || ''}
        WHERE id = ${id}
        RETURNING *;
      `;
      return res.status(200).json(rows[0]);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM rooms WHERE id = ${id}`;
      return res.status(200).json({ deleted: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
