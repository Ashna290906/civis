// Ultra-simple data storage test
let complaints = [];

function testAdd() {
  console.log("🧪 Testing addComplaint function...");
  
  const testComplaint = {
    type: "Test Issue",
    location: "Test Location", 
    description: "Test Description",
    citizenInfo: {
      name: "Test User",
      email: "test@example.com"
    }
  };
  
  try {
    const newComplaint = {
      id: Date.now(),
      ...testComplaint,
      status: "Pending",
      reportedDate: new Date().toISOString().split("T")[0]
    };
    
    complaints.push(newComplaint);
    localStorage.setItem('civicComplaints', JSON.stringify(complaints));
    
    console.log("✅ Test successful! Added:", newComplaint);
    console.log("📊 Total complaints:", complaints.length);
    
    return newComplaint.id;
  } catch (error) {
    console.error("❌ Test failed:", error);
    return null;
  }
}

function testLoad() {
  console.log("🧪 Testing loadComplaints function...");
  
  try {
    const saved = localStorage.getItem('civicComplaints');
    if (saved) {
      complaints = JSON.parse(saved);
      console.log("✅ Load successful! Found:", complaints.length, "complaints");
    } else {
      console.log("ℹ️ No saved complaints found");
      complaints = [];
    }
  } catch (error) {
    console.error("❌ Load failed:", error);
    complaints = [];
  }
  
  return complaints;
}

// Export for global use
window.testAdd = testAdd;
window.testLoad = testLoad;
window.complaints = complaints;

console.log("🚀 Simple data test loaded!");
