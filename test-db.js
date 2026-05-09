const initSqlJs = require('sql.js');

async function test() {
  console.log('Loading sql.js...');
  const SQL = await initSqlJs({ locateFile: f => 'https://sql.js.org/dist/' + f });
  console.log('sql.js loaded');
  const db = new SQL.Database();
  db.run("CREATE TABLE IF NOT EXISTS test (id TEXT)");
  db.run("INSERT INTO test VALUES ('hello')");
  const result = db.exec("SELECT * FROM test");
  console.log('DB result:', JSON.stringify(result));
  db.close();
  console.log('OK');
}

test().catch(e => console.error('Error:', e.message, e.stack));
