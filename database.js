// Database Manager for Civic Issue Tracker
// Uses IndexedDB for persistent storage across all browser modes

class CivicDatabase {
  constructor() {
    this.dbName = 'CivicIssueTrackerDB';
    this.dbVersion = 1;
    this.db = null;
  }

  // Initialize database
  async init() {
    return new Promise((resolve, reject) => {
      // Check if IndexedDB is supported
      if (!window.indexedDB) {
        console.error('IndexedDB is not supported in this browser');
        reject(new Error('IndexedDB not supported'));
        return;
      }

      console.log('🔄 Opening database:', this.dbName, 'version:', this.dbVersion);
      
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('Database failed to open:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('✅ Database opened successfully:', this.dbName);
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        console.log('🔄 Database upgrade needed...');
        const db = event.target.result;

        // Create object stores
        if (!db.objectStoreNames.contains('complaints')) {
          const complaintsStore = db.createObjectStore('complaints', { keyPath: 'id' });
          complaintsStore.createIndex('status', 'status', { unique: false });
          complaintsStore.createIndex('type', 'type', { unique: false });
          complaintsStore.createIndex('reportedDate', 'reportedDate', { unique: false });
          console.log('✅ Complaints store created');
        }

        if (!db.objectStoreNames.contains('users')) {
          const usersStore = db.createObjectStore('users', { keyPath: 'id' });
          usersStore.createIndex('email', 'email', { unique: true });
          usersStore.createIndex('role', 'role', { unique: false });
          console.log('✅ Users store created');
        }

        if (!db.objectStoreNames.contains('sessions')) {
          const sessionsStore = db.createObjectStore('sessions', { keyPath: 'id' });
          sessionsStore.createIndex('email', 'email', { unique: false });
          sessionsStore.createIndex('timestamp', 'timestamp', { unique: false });
          console.log('✅ Sessions store created');
        }
      };
    });
  }

  // Generic method to add data
  async add(storeName, data) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => {
        console.log(`Data added to ${storeName}:`, data);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`Failed to add data to ${storeName}:`, request.error);
        reject(request.error);
      };
    });
  }

  // Generic method to get all data
  async getAll(storeName) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        console.log(`Retrieved ${request.result.length} items from ${storeName}`);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`Failed to get data from ${storeName}:`, request.error);
        reject(request.error);
      };
    });
  }

  // Generic method to update data
  async update(storeName, data) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => {
        console.log(`Data updated in ${storeName}:`, data);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`Failed to update data in ${storeName}:`, request.error);
        reject(request.error);
      };
    });
  }

  // Generic method to delete data
  async delete(storeName, id) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log(`Data deleted from ${storeName}:`, id);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`Failed to delete data from ${storeName}:`, request.error);
        reject(request.error);
      };
    });
  }

  // Clear all data in a store
  async clear(storeName) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => {
        console.log(`All data cleared from ${storeName}`);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`Failed to clear data from ${storeName}:`, request.error);
        reject(request.error);
      };
    });
  }

  // Specific methods for complaints
  async addComplaint(complaint) {
    // Add timestamp if not present
    if (!complaint.reportedDate) {
      complaint.reportedDate = new Date().toISOString();
    }
    
    // Add blockchain metadata
    complaint.blockchainId = `BC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    complaint.transactions = [];
    complaint.verificationStatus = 'pending';
    complaint.verifiedBy = null;
    complaint.verifiedAt = null;
    
    return await this.add('complaints', complaint);
  }

  async getAllComplaints() {
    return await this.getAll('complaints');
  }

  async updateComplaint(complaint) {
    // Add transaction record
    if (!complaint.transactions) {
      complaint.transactions = [];
    }
    
    const transaction = {
      timestamp: new Date().toISOString(),
      action: 'update',
      field: 'status',
      oldValue: complaint.previousStatus || 'pending',
      newValue: complaint.status
    };
    
    complaint.transactions.push(transaction);
    complaint.previousStatus = complaint.status;
    
    return await this.update('complaints', complaint);
  }

  async deleteComplaint(id) {
    return await this.delete('complaints', id);
  }

  async clearAllComplaints() {
    return await this.clear('complaints');
  }

  // Specific methods for users
  async addUser(user) {
    return await this.add('users', user);
  }

  async getAllUsers() {
    return await this.getAll('users');
  }

  async getUserByEmail(email) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const index = store.index('email');
      const request = index.get(email);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error('Failed to get user by email:', request.error);
        reject(request.error);
      };
    });
  }

  // Specific methods for sessions
  async addSession(session) {
    session.timestamp = new Date().toISOString();
    return await this.add('sessions', session);
  }

  async getActiveSessions() {
    const sessions = await this.getAll('sessions');
    const now = new Date();
    return sessions.filter(session => {
      const sessionTime = new Date(session.timestamp);
      return (now - sessionTime) < 24 * 60 * 60 * 1000; // 24 hours
    });
  }

  async clearSessions() {
    return await this.clear('sessions');
  }

  // Export data for backup
  async exportData() {
    const complaints = await this.getAllComplaints();
    const users = await this.getAllUsers();
    const sessions = await this.getAllSessions();
    
    return {
      complaints,
      users,
      sessions,
      exportDate: new Date().toISOString(),
      version: this.dbVersion
    };
  }

  // Import data from backup
  async importData(data) {
    try {
      // Clear existing data
      await this.clear('complaints');
      await this.clear('users');
      await this.clear('sessions');
      
      // Import new data
      for (const complaint of data.complaints || []) {
        await this.add('complaints', complaint);
      }
      
      for (const user of data.users || []) {
        await this.add('users', user);
      }
      
      for (const session of data.sessions || []) {
        await this.add('sessions', session);
      }
      
      console.log('Data imported successfully');
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}

// Create global database instance
const civicDB = new CivicDatabase();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CivicDatabase;
} else {
  window.CivicDatabase = CivicDatabase;
  window.civicDB = civicDB;
}
