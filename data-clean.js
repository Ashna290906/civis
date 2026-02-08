// Clean data storage - no errors, no complications
var complaints = [];

// Load from localStorage
function loadData() {
    try {
        var saved = localStorage.getItem('civicComplaints');
        if (saved) {
            complaints = JSON.parse(saved);
            console.log('Loaded ' + complaints.length + ' complaints');
        } else {
            complaints = [];
            console.log('No saved complaints found');
        }
    } catch (e) {
        console.error('Error loading:', e);
        complaints = [];
    }
    return complaints;
}

// Save to localStorage
function saveData() {
    try {
        localStorage.setItem('civicComplaints', JSON.stringify(complaints));
        console.log('Saved ' + complaints.length + ' complaints');
        return true;
    } catch (e) {
        console.error('Error saving:', e);
        return false;
    }
}

// Add complaint
function addComplaint(complaint) {
    console.log('Adding complaint:', complaint);
    
    var newComplaint = {
        id: Date.now(),
        type: complaint.type,
        location: complaint.location,
        description: complaint.description,
        citizenInfo: complaint.citizenInfo,
        status: 'Pending',
        reportedDate: new Date().toISOString().split('T')[0]
    };
    
    complaints.push(newComplaint);
    var saved = saveData();
    
    if (saved) {
        console.log('Complaint added successfully');
        return newComplaint.id;
    } else {
        console.log('Failed to save complaint');
        return null;
    }
}

// Get all complaints
function getAllComplaints() {
    return complaints;
}

// Initialize on load
loadData();

// Export functions
window.addComplaint = addComplaint;
window.loadData = loadData;
window.saveData = saveData;
window.getAllComplaints = getAllComplaints;
window.complaints = complaints;

console.log('Clean data module loaded');
