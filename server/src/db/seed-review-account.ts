import { randomBytes, scryptSync } from 'node:crypto';
import { getDb } from './index.js';
import { migrate } from './migrate.js';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

async function main() {
  await migrate();
  const db = await getDb();

  const email = 'review@blackfram.test';
  const username = 'razorpayreview';
  const password = 'ReviewAccount@2026';

  const existing = await db.query<{ id: string; tenant_id: string }>(
    'select id, tenant_id from users where lower(email) = lower($1)',
    [email],
  );

  let tenantId: string;
  if (existing.rows[0]) {
    tenantId = existing.rows[0].tenant_id;
    await db.query('update users set password_hash = $1, email_verified = true where id = $2', [
      hashPassword(password),
      existing.rows[0].id,
    ]);
  } else {
    const { rows: tRows } = await db.query<{ id: string }>(
      `insert into tenants (name) values ('Razorpay Review Creator') returning id`,
    );
    tenantId = tRows[0]!.id;
    await db.query(
      `insert into users (tenant_id, email, password_hash, role, email_verified)
       values ($1, $2, $3, 'creator', true)`,
      [tenantId, email, hashPassword(password)],
    );
  }

  await db.query(
    `insert into profiles (tenant_id, username, display_name, bio, is_published, onboarding_completed)
     values ($1, $2, 'Blackfram Review Creator', 'Published creator storefront for Razorpay checkout verification.', true, true)
     on conflict (tenant_id) do update set
       is_published = true,
       onboarding_completed = true`,
    [tenantId, username],
  );

  console.log('\n=== Razorpay Review Account Ready ===');
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log(`Public:   /u/${username}`);
  console.log('=====================================\n');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
