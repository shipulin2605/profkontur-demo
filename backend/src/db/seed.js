const pool = require('./index');
const { seedDemoData } = require('./demoData');

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const summary = await seedDemoData(client);

    await client.query('COMMIT');
    console.log('Seed completed successfully.');
    console.log(`Demo students: ${summary.students}`);
    console.log(`Demo employers: ${summary.employers}`);
    console.log(`Demo offers: ${summary.offers}`);
    console.log('Test accounts:');
    summary.accounts.forEach((account) => {
      console.log(`  ${account.role.padEnd(8)} ${account.email} / ${account.password}`);
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
