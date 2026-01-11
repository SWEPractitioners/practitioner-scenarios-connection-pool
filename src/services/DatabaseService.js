/**
 * Database Service
 * 
 * BUG: Bu serviste connection pool exhaustion problemi var.
 * Görevi: Bağlantı sızıntısını bulun ve düzeltin.
 */

class ConnectionPool {
  constructor(maxConnections = 5) {
    this.maxConnections = maxConnections;
    this.activeConnections = 0;
    this.waitingQueue = [];
    this.connectionLog = [];
  }
  
  async acquire() {
    if (this.activeConnections >= this.maxConnections) {
      // Wait for available connection with timeout
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection pool exhausted - no available connections'));
        }, 1000);
        
        this.waitingQueue.push({ resolve, reject, timeout });
      });
    }
    
    this.activeConnections++;
    this.connectionLog.push({ action: 'acquire', time: Date.now(), active: this.activeConnections });
    return { id: Math.random().toString(36).substr(2, 9) };
  }
  
  release(connection) {
    if (this.activeConnections > 0) {
      this.activeConnections--;
      this.connectionLog.push({ action: 'release', time: Date.now(), active: this.activeConnections });
      
      // If someone is waiting, give them a connection
      if (this.waitingQueue.length > 0) {
        const waiting = this.waitingQueue.shift();
        clearTimeout(waiting.timeout);
        this.activeConnections++;
        waiting.resolve({ id: Math.random().toString(36).substr(2, 9) });
      }
    }
  }
  
  getStats() {
    return {
      active: this.activeConnections,
      max: this.maxConnections,
      waiting: this.waitingQueue.length
    };
  }
}

class DatabaseService {
  constructor() {
    this.pool = new ConnectionPool(5);
  }
  
  // BUG: Connection leak! Connection açılıyor ama kapatılmıyor
  async getUser(userId) {
    const connection = await this.pool.acquire();
    console.log(`[${connection.id}] Fetching user ${userId}`);
    
    // Simulate database query
    await this.simulateQuery();
    
    // BUG: connection.release() çağrılmıyor!
    // this.pool.release(connection);  // Bu satır eksik!
    
    return { id: userId, name: `User ${userId}` };
  }
  
  // BUG: Error durumunda connection kapatılmıyor
  async updateUser(userId, data) {
    const connection = await this.pool.acquire();
    console.log(`[${connection.id}] Updating user ${userId}`);
    
    // Simulate database query that might fail
    await this.simulateQuery();
    
    if (Math.random() < 0.3) {
      // BUG: Hata fırlatılıyor ama connection kapatılmıyor!
      throw new Error('Database error');
    }
    
    // Bu satıra hiç ulaşılmayabilir
    this.pool.release(connection);
    
    return { success: true };
  }
  
  async simulateQuery() {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  
  getPoolStats() {
    return this.pool.getStats();
  }
  
  // HINT: Nasıl düzeltilir?
  // 1. try-finally pattern kullanın
  // 2. Her zaman finally bloğunda connection'ı kapatın
  // 3. Using pattern veya connection wrapper kullanın
}

module.exports = DatabaseService;
