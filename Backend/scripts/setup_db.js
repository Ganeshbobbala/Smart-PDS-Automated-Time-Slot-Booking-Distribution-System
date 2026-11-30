const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { Client } = require('pg');
const { createClient } = require('@supabase/supabase-js');
const { hashPassword } = require('../auth');

const REQUIRED_TABLES = ['Stock', 'User', 'Booking', 'SmsNotification', 'AdminAccount', 'Shipment', 'Feedback'];
const DEFAULT_STOCK = { rice: 5000, wheat: 2000, sugar: 500, oil: 1000, dal: 500, salt: 500, soap: 1000 };

async function checkViaSupabaseRest() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
    if (!url || !key) {
        console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY/SUPABASE_KEY in Backend/.env');
        return false;
    }

    const sb = createClient(url, key);
    const missing = [];
    for (const table of REQUIRED_TABLES) {
        const { error } = await sb.from(table).select('*').limit(1);
        if (error) {
            missing.push({ table, reason: error.message });
        } else {
            console.log(`  ✅ Table "${table}" accessible`);
        }
    }

    if (missing.length > 0) {
        console.error('\n❌ Missing or inaccessible Supabase tables:');
        missing.forEach(m => console.error(`   - ${m.table}: ${m.reason}`));
        console.error('\nRun Backend/schema_setup.sql in Supabase SQL Editor or set DATABASE_URL and run: npm run db:setup');
        return false;
    }
    return true;
}

async function runSetup({ checkOnly }) {
    if (checkOnly && !process.env.DATABASE_URL) {
        const ok = await checkViaSupabaseRest();
        process.exit(ok ? 0 : 1);
    }

    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        console.error('❌ DATABASE_URL is not set in Backend/.env.');
        console.error('   Copy your Supabase Postgres connection string (Settings -> Database -> Connection string) into DATABASE_URL,');
        console.error('   or paste Backend/schema_setup.sql directly into the Supabase SQL Editor.');
        process.exit(1);
    }

    const isLocal = /localhost|127\.0\.0\.1/i.test(connectionString);
    const client = new Client({
        connectionString,
        ssl: isLocal ? false : { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL database');

        if (!checkOnly) {
            const schemaPath = path.join(__dirname, '..', 'schema_setup.sql');
            const sql = fs.readFileSync(schemaPath, 'utf8');
            await client.query(sql);
            console.log('✅ Applied Backend/schema_setup.sql cleanly');

            // Ensure initial Stock row exists
            const stockCountRes = await client.query('SELECT COUNT(*)::int AS count FROM public."Stock"');
            if (stockCountRes.rows[0].count === 0) {
                await client.query(
                    'INSERT INTO public."Stock" (rice, wheat, sugar, oil, dal, salt, soap) VALUES ($1,$2,$3,$4,$5,$6,$7)',
                    [DEFAULT_STOCK.rice, DEFAULT_STOCK.wheat, DEFAULT_STOCK.sugar, DEFAULT_STOCK.oil, DEFAULT_STOCK.dal, DEFAULT_STOCK.salt, DEFAULT_STOCK.soap]
                );
                console.log('✅ Seeded default Stock inventory row');
            }

            // Seed configured initial Admin / Gov accounts if provided in environment
            const seedOps = [
                { email: process.env.ADMIN_DEFAULT_EMAIL, password: process.env.ADMIN_DEFAULT_PASSWORD, name: 'Administrator', role: 'admin' },
                { email: process.env.GOV_DEFAULT_EMAIL, password: process.env.GOV_DEFAULT_PASSWORD, name: 'Civil Supplies Department', role: 'gov' }
            ];
            for (const op of seedOps) {
                if (op.email && op.password) {
                    const normalized = op.email.trim().toLowerCase();
                    const pwHash = hashPassword(op.password);
                    await client.query(
                        `INSERT INTO public."AdminAccount" (email, name, role, password_hash)
                         VALUES ($1, $2, $3, $4)
                         ON CONFLICT (email) DO NOTHING`,
                        [normalized, op.name, op.role, pwHash]
                    );
                    console.log(`✅ Ensured ${op.role} operator account exists: ${normalized}`);
                }
            }
        }

        // Verify all tables and RLS status
        const res = await client.query(
            `SELECT tablename, rowsecurity
             FROM pg_tables
             WHERE schemaname = 'public' AND tablename = ANY($1::text[])`,
            [REQUIRED_TABLES]
        );
        const foundMap = new Map(res.rows.map(r => [r.tablename, r.rowsecurity]));
        let allOk = true;
        for (const table of REQUIRED_TABLES) {
            if (!foundMap.has(table)) {
                console.error(`❌ Missing table: public."${table}"`);
                allOk = false;
            } else {
                const rls = foundMap.get(table) ? 'RLS ON' : 'RLS OFF';
                console.log(`  ✅ public."${table}" (${rls})`);
            }
        }
        process.exit(allOk ? 0 : 1);
    } catch (err) {
        console.error('❌ Database setup/check failed:', err.message);
        process.exit(1);
    } finally {
        await client.end().catch(() => {});
    }
}

const checkOnly = process.argv.includes('--check');
runSetup({ checkOnly });
