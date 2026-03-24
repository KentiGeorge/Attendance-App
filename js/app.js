/**
 * Main application entry point
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize modules
  studentsManager.init();
  attendanceManager.init();
  
  // Add demo data if none exists
  addDemoDataIfEmpty();
});

/**
 * Add demo data if the application is empty
 */
function addDemoDataIfEmpty() {
  const students = dataManager.getStudents();
  
  // If there are already students, don't add demo data
  if (students.length > 0) return;
  
  // Add demo students
  const demoStudents = [
    { name: 'John Smith', email: 'john.smith@example.com', phone: '555-123-4567' },
    { name: 'Sarah Johnson', email: 'sarah.j@example.com', phone: '555-234-5678' },
    { name: 'Michael Brown', email: 'mbrown@example.com', phone: '555-345-6789' },
    { name: 'Emily Davis', email: 'emily.davis@example.com', phone: '555-456-7890' },
    { name: 'James Wilson', email: 'jwilson@example.com', phone: '555-567-8901' }
  ];
  
  demoStudents.forEach(student => {
    dataManager.addStudent(student);
  });
  
  // Add demo attendance for today
  const today = utils.formatDate(new Date());
  
  // Get the added students with IDs
  const addedStudents = dataManager.getStudents();
  
  // Add attendance records
  dataManager.updateAttendance(today, addedStudents[0].id, 'present');
  dataManager.updateAttendance(today, addedStudents[1].id, 'absent');
  dataManager.updateAttendance(today, addedStudents[2].id, 'late', 'Arrived 15 minutes late');
  dataManager.updateAttendance(today, addedStudents[3].id, 'present');
  
  // Add attendance for yesterday
  const yesterday = utils.addDays(today, -1);
  
  dataManager.updateAttendance(yesterday, addedStudents[0].id, 'present');
  dataManager.updateAttendance(yesterday, addedStudents[1].id, 'present');
  dataManager.updateAttendance(yesterday, addedStudents[2].id, 'present');
  dataManager.updateAttendance(yesterday, addedStudents[3].id, 'absent', 'Sick leave');
  dataManager.updateAttendance(yesterday, addedStudents[4].id, 'excused', 'Family emergency');
}