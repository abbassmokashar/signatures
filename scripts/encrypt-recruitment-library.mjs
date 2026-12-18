import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  throw new Error('Usage: node encrypt-recruitment-library.mjs <input-json> <output-json>');
}

const terminal = createInterface({ input: process.stdin, output: process.stdout, terminal: false });
const password = await new Promise(resolve=>terminal.once('line',line=>{terminal.close();resolve(line)}));
if (password.length < 20) throw new Error('Use a password with at least 20 characters.');

const plaintext = await readFile(inputPath);
const salt = randomBytes(16);
const iv = randomBytes(12);
const iterations = 600_000;
const key = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
const ciphertext = Buffer.concat([encrypted, cipher.getAuthTag()]);

const payload = {
  version: 1,
  kdf: 'PBKDF2-SHA-256',
  iterations,
  cipher: 'AES-256-GCM',
  salt: salt.toString('base64'),
  iv: iv.toString('base64'),
  ciphertext: ciphertext.toString('base64')
};

await writeFile(outputPath, `${JSON.stringify(payload)}\n`, 'utf8');
process.stdout.write(`Encrypted ${plaintext.length} bytes.\n`);
