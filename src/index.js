const DatabaseService = require('./services/DatabaseService');

async function main() {
  const db = new DatabaseService();
  
  console.log('Initial pool stats:', db.getPoolStats());
  console.log('\nMaking 10 database requests...\n');
  
  for (let i = 1; i <= 10; i++) {
    try {
      await db.getUser(i);
      console.log(`Request ${i} completed. Pool stats:`, db.getPoolStats());
    } catch (error) {
      console.error(`Request ${i} failed:`, error.message);
      console.log('Pool stats:', db.getPoolStats());
    }
  }
  
  console.log('\n⚠️ Notice how active connections keep increasing but never decrease!');
  console.log('This is a connection pool exhaustion bug.');
}

main();
