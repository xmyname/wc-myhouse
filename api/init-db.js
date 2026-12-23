import { sql } from './db.js';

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
        price INT NOT NULL DEFAULT 0,
        capacity INT NOT NULL DEFAULT 2,
        type VARCHAR(50) DEFAULT '당일치기',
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
        guests INT DEFAULT 1,
        total_price INT DEFAULT 0,
        status VARCHAR(30) DEFAULT 'CONFIRMED',
        memo TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await sql`
      ALTER TABLE bookings ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'CONFIRMED';
    `;
    await sql`
      ALTER TABLE bookings ADD COLUMN IF NOT EXISTS memo TEXT DEFAULT '';
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
        user_email VARCHAR(255) NOT NULL,
        user_name VARCHAR(100) NOT NULL,
        rating INT NOT NULL DEFAULT 5,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const countRows = await sql`SELECT COUNT(*)::int AS count FROM rooms`;
    const roomCount = Number(countRows[0]?.count ?? 0);

    if (roomCount === 0) {
      await sql`
        INSERT INTO rooms (name, description, price, capacity, type, image_url)
        VALUES
        ('안방 스위트 (VIP)', '가장 넓은 메인 침대, 대형 TV, 넷플릭스/유튜브 완비. 조용한 1박 숙박에 최적화된 프라이빗 공간', 0, 2, '1박', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80'),
        ('거실 라운지 & 보드게임존', '배달음식 파티, 콘솔 게임, 보드게임 무제한 이용. 친구들과 낮부터 밤까지 즐기는 메인 라운지', 0, 4, '당일치기', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80'),
        ('베란다 야식 테라스', '밤공기 마시며 컵라면, 맥주 한잔하기 좋은 아지트. 감성 조명과 블루투스 스피커 세팅 완료', 0, 2, '야식', 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1000&q=80');
      `;
    }

    const reviewCountRows = await sql`SELECT COUNT(*)::int AS count FROM reviews`;
    if (Number(reviewCountRows[0]?.count ?? 0) === 0) {
      const firstRooms = await sql`SELECT id FROM rooms ORDER BY id ASC LIMIT 1`;
      if (firstRooms.length > 0) {
        await sql`
          INSERT INTO reviews (room_id, user_email, user_name, rating, comment)
          VALUES
          (${firstRooms[0].id}, 'vip@woorijib.com', '단골손님', 5, '침구도 깔끔하고 OTT 세팅이 완벽해요. 다음 주에 또 예약할게요!')
        `;
      }
    }

    res.status(200).json({
      message: 'SQL 테이블(users, rooms, bookings, reviews) 업그레이드 및 기본 데이터 세팅 완료!'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
