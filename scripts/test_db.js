import pg from 'pg';
const { Client } = pg;

const client = new Client({
    user: 'admin',
    host: '127.0.0.1',
    database: 'movielens_db',

    port: 5432,
    ssl: false
});

async function test() {
    try {
        console.log('Connecting...');
        await client.connect();
        console.log('Connected! Querying version...');
        const res = await client.query('SELECT version()');
        console.log(res.rows[0]);
        await client.end();
    } catch (err) {
        console.error('Test failed:', err);
    }
}
test();
