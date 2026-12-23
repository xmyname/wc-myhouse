import crypto from 'crypto';
import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL 또는 POSTGRES_URL 환경변수가 설정되지 않았습니다.');
}

export const sql = neon(connectionString);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  if (!storedHash.startsWith('scrypt$')) {
    // 기존 평문 비밀번호 호환 (로그인 성공 시 해시로 자동 업그레이드)
    return { valid: password === storedHash, needsUpgrade: password === storedHash };
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, originalHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derivedBuf.length !== originalBuf.length) return false;
  return { valid: crypto.timingSafeEqual(derivedBuf, originalBuf), needsUpgrade: false };
}
