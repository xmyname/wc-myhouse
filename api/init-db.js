import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = neon(connectionString);

export default async function handler(req, res) {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS rooms (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price INT NOT NULL,
        capacity INT NOT NULL,
        type VARCHAR(50),
        image_url TEXT
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        booking_code VARCHAR(50) UNIQUE NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        room_id INT REFERENCES rooms(id) ON DELETE SET NULL,
        room_name VARCHAR(255),
        check_in VARCHAR(50),
        guests INT,
        total_price INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 기본 객실 데이터가 없으면 샘플 데이터 추가
    const { rows } = await sql`SELECT COUNT(*) FROM rooms`;
    if (parseInt(rows[0].count) === 0) {
      await sql`
        INSERT INTO rooms (name, description, price, capacity, type, image_url)
        VALUES
        ('안방 스위트 (VIP)', '가장 넓은 메인 침대, 대형 TV, 넷플릭스/유튜브 완비', 0, 2, '1박', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'),
        ('거실 라운지 & 보드게임존', '배달음식 파티, 콘솔 게임, 보드게임 무제한 이용', 0, 4, '당일치기', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'),
        ('베란다 야식 테라스', '밤공기 마시며 컵라면, 맥주 한잔하기 좋은 아지트', 0, 2, '야식', 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80');
      `;
    }

    res.status(200).json({ message: 'SQL 테이블 생성 및 기본 객실 세팅 완료!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
