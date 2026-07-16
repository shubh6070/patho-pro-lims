const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; // AES block size

// Key must be exactly 32 bytes (256 bits)
const getSecretKey = () => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_encryption_key_32_chars_long!';
  // Hash the secret to ensure it is exactly 32 bytes
  return crypto.createHash('sha256').update(secret).digest();
};

function encrypt(text) {
  if (!text) return '';
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getSecretKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  // Prepend iv so we can decrypt later
  return iv.toString('hex') + ':' + encrypted;
}

function decrypt(text) {
  if (!text) return '';
  try {
    const parts = text.split(':');
    if (parts.length !== 2) return text; // Return as-is if not formatted like encrypted string
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = Buffer.from(parts[1], 'hex');
    const key = getSecretKey();
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    // Fallback if decryption fails (e.g. backward compatibility for plain credentials)
    return text;
  }
}

module.exports = { encrypt, decrypt };
