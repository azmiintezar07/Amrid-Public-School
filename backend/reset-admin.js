#!/usr/bin/env node
/**
 * reset-admin.js - Secure Administrative Password Reset Utility
 * AMRID PUBLIC SCHOOL
 * 
 * Authorization & Security Model:
 * - This script can ONLY be executed locally on the server via CLI by authorized operators
 *   with direct filesystem and process access.
 * - It is NOT exposed through any HTTP endpoint, preventing unauthorized web access.
 * - Invalidates all active JWT admin session tokens by rotating JWT_SECRET.
 * - Preserves all student records, admissions enquiries, messages, and school database content.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import readline from 'readline/promises';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '.env');

// Helper to safely parse CLI flags
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--username' || args[i] === '-u') {
      options.username = args[++i];
    } else if (args[i] === '--password' || args[i] === '-p') {
      options.password = args[++i];
    } else if (args[i] === '--help' || args[i] === '-h') {
      options.help = true;
    }
  }
  return options;
}

// Safely update or append key-value pairs in .env preserving other lines & comments
function updateEnvContent(content, updates) {
  let lines = content ? content.split(/\r?\n/) : [];
  const handled = new Set();

  lines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return line;

    const match = line.match(/^([A-Za-z0-9_]+)\s*=\s*(.*)$/);
    if (match) {
      const key = match[1];
      if (key in updates) {
        handled.add(key);
        return `${key}=${updates[key]}`;
      }
    }
    return line;
  });

  // Append any keys that weren't already in the file
  for (const [key, value] of Object.entries(updates)) {
    if (!handled.has(key)) {
      lines.push(`${key}=${value}`);
    }
  }

  return lines.join('\n');
}

async function main() {
  const options = parseArgs();

  if (options.help) {
    console.log(`
AMRID PUBLIC SCHOOL - Admin Password Reset Utility
Usage:
  Interactive Mode:
    node reset-admin.js
  
  Command Line Mode:
    node reset-admin.js --username <username> --password <newPassword>
    
Options:
  -u, --username   New or existing admin username
  -p, --password   New admin password (minimum 8 characters)
  -h, --help       Show this help message
`);
    process.exit(0);
  }

  console.log('==================================================');
  console.log(' AMRID PUBLIC SCHOOL - Admin Password Reset Tool  ');
  console.log('==================================================\n');

  let username = options.username;
  let password = options.password;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    // 1. Prompt for Username if not provided
    if (!username) {
      const defaultUser = process.env.ADMIN_USERNAME || 'Azmi';
      const inputUser = await rl.question(`Enter Admin Username [default: ${defaultUser}]: `);
      username = (inputUser.trim() || defaultUser);
    } else {
      username = username.trim();
    }

    if (!username) {
      console.error('❌ Error: Username cannot be empty.');
      process.exit(1);
    }

    // 2. Prompt for Password if not provided
    if (!password) {
      password = await rl.question('Enter New Admin Password (min 8 chars): ');
      password = password.trim();

      if (password.length < 8) {
        console.error('❌ Error: Password must be at least 8 characters long for security.');
        process.exit(1);
      }

      const confirmPassword = await rl.question('Confirm New Admin Password: ');
      if (password !== confirmPassword.trim()) {
        console.error('❌ Error: Passwords do not match. Reset aborted.');
        process.exit(1);
      }
    } else {
      password = password.trim();
      if (password.length < 8) {
        console.error('❌ Error: Password must be at least 8 characters long for security.');
        process.exit(1);
      }
    }

    console.log('\n🔒 Generating secure cryptographic hash & credentials...');

    // 3. Generate salt & bcrypt hash (cost 10)
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    // Verify bcrypt hash locally before writing
    const verified = bcrypt.compareSync(password, hash);
    if (!verified) {
      console.error('❌ Internal error: Hash verification self-test failed.');
      process.exit(1);
    }

    // 4. Generate fresh JWT secret to immediately invalidate any rogue/old active tokens
    const newJwtSecret = 'aps_' + crypto.randomBytes(24).toString('hex');

    // 5. Read existing .env or prepare new
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }

    // 6. Update .env content safely
    const updatedContent = updateEnvContent(envContent, {
      ADMIN_USERNAME: username,
      ADMIN_PASSWORD: password,
      ADMIN_PASSWORD_HASH: hash,
      JWT_SECRET: newJwtSecret
    });

    fs.writeFileSync(envPath, updatedContent, 'utf8');

    console.log('✅ .env updated successfully.');
    console.log('✅ New Bcrypt hash generated and stored.');
    console.log('✅ JWT_SECRET rotated (all prior session tokens invalidated).');
    console.log('✅ School database, student enquiries, and website content preserved intact.\n');
    console.log('--------------------------------------------------');
    console.log(` Admin Username : ${username}`);
    console.log(` Password Status : Successfully Updated`);
    console.log('--------------------------------------------------\n');
    console.log('⚠️  IMPORTANT NEXT STEP:');
    console.log('The running server needs to be restarted to load the updated .env credentials:');
    console.log('  1. If running locally with `node server.js` or `npm start`:');
    console.log('     Stop the existing server (Ctrl+C) and run:');
    console.log('     npm start');
    console.log('  2. In production (PM2 / Render / Railway):');
    console.log('     pm2 restart server (or trigger redeploy with the new environment variables).\n');
    console.log('You can now log in at http://localhost:8000/admin with your new credentials.');

  } catch (err) {
    console.error('❌ Error during password reset:', err.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
