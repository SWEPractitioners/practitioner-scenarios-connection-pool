const DatabaseService = require('../src/services/DatabaseService');

async function runTests() {
  console.log('🧪 Running Connection Pool Tests...\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test 1: Connections should be released after use
  console.log('Test 1: Connection release after successful query');
  {
    const db = new DatabaseService();
    
    await db.getUser(1);
    await db.getUser(2);
    await db.getUser(3);
    
    const stats = db.getPoolStats();
    console.log('Pool stats after 3 queries:', stats);
    
    if (stats.active === 0) {
      console.log('✅ PASS: All connections released\n');
      passed++;
    } else {
      console.log(`❌ FAIL: ${stats.active} connections still active (expected 0)`);
      console.log('   Connection leak detected!\n');
      failed++;
    }
  }
  
  // Test 2: Should handle many sequential requests
  console.log('Test 2: Handle many sequential requests without exhaustion');
  {
    const db = new DatabaseService();
    let allSucceeded = true;
    
    for (let i = 1; i <= 20; i++) {
      try {
        await db.getUser(i);
      } catch (error) {
        console.log(`   Request ${i} failed: ${error.message}`);
        allSucceeded = false;
        break;
      }
    }
    
    if (allSucceeded) {
      console.log('✅ PASS: All 20 requests completed\n');
      passed++;
    } else {
      console.log('❌ FAIL: Pool exhausted before completing all requests\n');
      failed++;
    }
  }
  
  // Test 3: Connections should be released even on error
  console.log('Test 3: Connection release on error');
  {
    const db = new DatabaseService();
    let errorCount = 0;
    
    for (let i = 1; i <= 10; i++) {
      try {
        await db.updateUser(i, { name: 'Test' });
      } catch (error) {
        errorCount++;
      }
    }
    
    const stats = db.getPoolStats();
    console.log(`Pool stats after ${errorCount} errors:`, stats);
    
    if (stats.active === 0) {
      console.log('✅ PASS: Connections released even after errors\n');
      passed++;
    } else {
      console.log(`❌ FAIL: ${stats.active} connections leaked after errors\n`);
      failed++;
    }
  }
  
  console.log(`📊 Results: ${passed}/3 tests passed`);
  
  if (failed > 0) {
    console.log('\n💡 Hint: Use try-finally to ensure connections are always released.');
    console.log('   Example:');
    console.log('   const connection = await pool.acquire();');
    console.log('   try {');
    console.log('     // do work');
    console.log('   } finally {');
    console.log('     pool.release(connection);');
    console.log('   }');
    process.exit(1);
  } else {
    console.log('\n🎉 All tests passed! Great job fixing the connection pool leak!');
    process.exit(0);
  }
}

runTests();
