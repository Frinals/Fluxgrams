// E2EE на X25519 + AES-GCM. Приватный ключ только в браузере.
import { x25519 } from '@noble/curves/ed25519';
import { gcm } from '@noble/ciphers/aes';
import { hkdf } from '@noble/hashes/hkdf';
import { sha256 } from '@noble/hashes/sha256';
import { supabase } from './supabase';

// ---------- утилиты ----------
const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const fromB64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// ---------- IndexedDB (для приватного ключа) ----------
const DB = 'flux-crypto';
const STORE = 'keys';

function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function savePrivKey(userId: string, priv: string) {
  const d = await db();
  await new Promise<void>((res, rej) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(priv, userId);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

async function loadPrivKey(userId: string): Promise<string | null> {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, 'readonly');
    const r = tx.objectStore(STORE).get(userId);
    r.onsuccess = () => res(r.result ?? null);
    r.onerror = () => rej(r.error);
  });
}

// ---------- Публичный API ----------

/**
 * Вызывается ОДИН РАЗ после логина.
 * Генерирует пару ключей, приватный кладёт в IndexedDB, публичный — в Supabase.
 * Если ключ уже есть — ничего не делает.
 */
export async function initMyKeys(userId: string): Promise<void> {
  try {
    const existing = await loadPrivKey(userId);
    if (existing) {
      console.log('Ключи уже есть в IndexedDB');
      return; // уже есть
    }

    console.log('Генерация новых ключей...');
    const priv = x25519.utils.randomPrivateKey();
    const pub = x25519.getPublicKey(priv);

    // Сохраняем приватный ключ в память телефона/браузера
    await savePrivKey(userId, toB64(priv));
    alert('✅ Шаг 1: Приватный ключ сохранен в память устройства');

    // Пытаемся сохранить публичный ключ в Supabase
    const { error } = await supabase.from('user_keys').upsert({
      user_id: userId,
      public_key: toB64(pub),
    });

    if (error) {
      alert('❌ Шаг 2 ОШИБКА БАЗЫ: ' + error.message);
    } else {
      alert('✅ Шаг 2: Публичный ключ успешно отправлен в Supabase!');
    }
  } catch (err: any) {
    alert('❌ КРИТИЧЕСКАЯ ОШИБКА: ' + err.message);
  }
}

/** Достаём чужой публичный ключ из Supabase */
async function getPeerPublicKey(peerId: string): Promise<string> {
  const { data, error } = await supabase
    .from('user_keys')
    .select('public_key')
    .eq('user_id', peerId)
    .maybeSingle();

  if (error || !data) throw new Error('У собеседника нет ключа. Пусть зайдёт в приложение.');
  return data.public_key;
}

/** ECDH: из моего приватного + его публичного получаем общий 32-байтный ключ */
function sharedKey(myPrivB64: string, theirPubB64: string): Uint8Array {
  const shared = x25519.getSharedSecret(fromB64(myPrivB64), fromB64(theirPubB64));
  return hkdf(sha256, shared, undefined, 'flux-msg', 32);
}

/**
 * Зашифровать текст.
 * Возвращает строку "enc:<base64(iv+ciphertext)>" — чтобы отличать от старых сообщений.
 */
export async function encryptFor(
  myId: string,
  peerId: string,
  plaintext: string
): Promise<string> {
  const myPriv = await loadPrivKey(myId);
  if (!myPriv) throw new Error('Нет приватного ключа. Перезайди.');

  const theirPub = await getPeerPublicKey(peerId);
  const key = sharedKey(myPriv, theirPub);

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = gcm(key, iv).encrypt(new TextEncoder().encode(plaintext));

  const buf = new Uint8Array(iv.length + ct.length);
  buf.set(iv, 0);
  buf.set(ct, iv.length);

  return 'enc:' + toB64(buf);
}

/** Расшифровать. Если сообщение старое (без префикса) — вернёт как есть. */
export async function decryptFrom(
  myId: string,
  peerId: string,
  payload: string
): Promise<string> {
  if (!payload.startsWith('enc:')) return payload; // старые сообщения

  const myPriv = await loadPrivKey(myId);
  if (!myPriv) return '[нет ключа]';

  try {
    const theirPub = await getPeerPublicKey(peerId);
    const key = sharedKey(myPriv, theirPub);

    const buf = fromB64(payload.slice(4));
    const iv = buf.slice(0, 12);
    const ct = buf.slice(12);

    const pt = gcm(key, iv).decrypt(ct);
    return new TextDecoder().decode(pt);
  } catch {
    return '[не удалось расшифровать]';
  }
}

/** Проверка: есть ли у меня ключ на этом устройстве */
export async function hasMyKeys(userId: string): Promise<boolean> {
  return (await loadPrivKey(userId)) !== null;
}
