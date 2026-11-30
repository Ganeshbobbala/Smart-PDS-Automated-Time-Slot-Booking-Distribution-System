const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { Client } = require('pg');

async function test() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        console.error('Missing DATABASE_URL in Backend/.env. Refusing to use hardcoded credentials.');
        process.exit(1);
    }

    const client = new Client({ connectionString });
    try {
        await client.connect();
        console.log('Connected to PG!');

        const trig = await client.query(
            "SELECT tgname, proname, prosrc FROM pg_trigger JOIN pg_proc ON pg_trigger.tgfoid = pg_proc.oid JOIN pg_class ON pg_class.oid = pg_trigger.tgrelid WHERE relname = 'Booking';"
        );
        console.log('Triggers:', trig.rows);
    } catch (err) {
        console.error('Failed to connect:', err.message);
        process.exitCode = 1;
    } finally {
        await client.end().catch(() => {});
    }
}

test();
