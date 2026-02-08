// Blockchain Implementation for Civic Issue Tracker
class Block {
  constructor(index, timestamp, data, previousHash = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data; // Complaint data
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
    this.nonce = 0;
  }

  calculateHash() {
    return SHA256(
      this.index + 
      this.previousHash + 
      this.timestamp + 
      JSON.stringify(this.data) + 
      this.nonce
    ).toString();
  }

  mineBlock(difficulty) {
    while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log("Block mined: " + this.hash);
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingComplaints = [];
    this.miningReward = 100;
  }

  createGenesisBlock() {
    return new Block(0, "01/01/2026", {
      type: "Genesis Block",
      message: "Civic Issue Tracker Blockchain Initialized"
    }, "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addComplaint(complaint) {
    this.pendingComplaints.push({
      ...complaint,
      timestamp: new Date().toISOString(),
      transactionId: this.generateTransactionId()
    });
  }

  minePendingComplaints() {
    if (this.pendingComplaints.length === 0) return null;

    const blockData = {
      complaints: this.pendingComplaints,
      miner: "CivicSystem"
    };

    const block = new Block(
      this.chain.length,
      new Date().toISOString(),
      blockData,
      this.getLatestBlock().hash
    );

    block.mineBlock(this.difficulty);
    
    console.log(`Block successfully mined with ${this.pendingComplaints.length} complaints`);
    this.chain.push(block);
    
    const minedComplaints = [...this.pendingComplaints];
    this.pendingComplaints = [];
    
    return minedComplaints;
  }

  generateTransactionId() {
    return SHA256(Date.now() + Math.random()).toString().substring(0, 16);
  }

  getChainValidity() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }

  getAllComplaints() {
    const allComplaints = [];
    
    for (const block of this.chain) {
      if (block.data.complaints) {
        allComplaints.push(...block.data.complaints);
      }
    }
    
    return allComplaints;
  }

  getComplaintById(complaintId) {
    const allComplaints = this.getAllComplaints();
    return allComplaints.find(c => c.transactionId === complaintId);
  }

  updateComplaintStatus(complaintId, newStatus, updatedBy) {
    for (let i = 0; i < this.chain.length; i++) {
      const block = this.chain[i];
      if (block.data.complaints) {
        const complaint = block.data.complaints.find(c => c.transactionId === complaintId);
        if (complaint) {
          // Create update transaction
          const updateTransaction = {
            type: "STATUS_UPDATE",
            complaintId: complaintId,
            oldStatus: complaint.status,
            newStatus: newStatus,
            updatedBy: updatedBy,
            timestamp: new Date().toISOString(),
            updateId: this.generateTransactionId()
          };
          
          this.pendingComplaints.push(updateTransaction);
          this.minePendingComplaints();
          return true;
        }
      }
    }
    return false;
  }

  getBlockchainInfo() {
    return {
      isValid: this.getChainValidity(),
      totalBlocks: this.chain.length,
      totalComplaints: this.getAllComplaints().length,
      pendingTransactions: this.pendingComplaints.length,
      latestBlock: this.getLatestBlock(),
      chain: this.chain
    };
  }
}

// Simple SHA256 implementation (for demo purposes)
function SHA256(message) {
  // In production, use a proper crypto library
  // This is a simplified version for demonstration
  let hash = 0;
  if (message.length === 0) return hash;
  
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  // Convert to positive and format as hex
  return Math.abs(hash).toString(16).padStart(64, '0');
}

// Initialize blockchain
const civicBlockchain = new Blockchain();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Blockchain, Block, civicBlockchain };
}
