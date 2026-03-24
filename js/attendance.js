/**
 * Attendance management module
 * Handles attendance tracking UI and operations
 */

const attendanceManager = (() => {
  // DOM elements
  let attendanceTableBody;
  let emptyState;
  let presentCount;
  let absentCount;
  let lateCount;
  let totalCount;
  let attendanceDateInput;
  let notesModal;
  let notesForm;
  let notesStudentIdInput;
  let studentNotesTextarea;
  let searchInput;
  
  // Current attendance date
  let currentDate = utils.formatDate(new Date());
  
  /**
   * Initialize the module
   */
  const init = () => {
    // Get DOM elements
    attendanceTableBody = document.getElementById('attendanceTableBody');
    emptyState = document.getElementById('emptyState');
    presentCount = document.getElementById('presentCount');
    absentCount = document.getElementById('absentCount');
    lateCount = document.getElementById('lateCount');
    totalCount = document.getElementById('totalCount');
    attendanceDateInput = document.getElementById('attendanceDate');
    notesModal = document.getElementById('notesModal');
    notesForm = document.getElementById('notesForm');
    notesStudentIdInput = document.getElementById('notesStudentId');
    studentNotesTextarea = document.getElementById('studentNotes');
    searchInput = document.getElementById('searchInput');
    
    // Set initial date
    attendanceDateInput.value = currentDate;
    
    // Set up event listeners
    document.getElementById('prevDate').addEventListener('click', () => navigateDate(-1));
    document.getElementById('nextDate').addEventListener('click', () => navigateDate(1));
    
    attendanceDateInput.addEventListener('change', (e) => {
      currentDate = e.target.value;
      refreshAttendanceTable();
    });
    
    notesForm.addEventListener('submit', handleNotesSubmit);
    
    document.querySelectorAll('.close-button, .cancel-button').forEach(button => {
      button.addEventListener('click', () => {
        notesModal.classList.remove('active');
      });
    });
    
    // Close modal if clicking outside content
    window.addEventListener('click', (event) => {
      if (event.target === notesModal) {
        notesModal.classList.remove('active');
      }
    });
    
    // Export button
    document.getElementById('exportBtn').addEventListener('click', exportAttendance);
    
    // Search functionality
    searchInput.addEventListener('keyup', handleSearch);
    
    // Initial refresh
    refreshAttendanceTable();
  };
  
  /**
   * Navigate to a different date
   * @param {number} direction - Direction to navigate (-1 for previous, 1 for next)
   */
  const navigateDate = (direction) => {
    // Animate the date change
    const dateSelector = document.querySelector('.date-selector');
    dateSelector.classList.remove('animate-prev', 'animate-next');
    void dateSelector.offsetWidth; // Force reflow for animation restart
    
    if (direction < 0) {
      dateSelector.classList.add('animate-prev');
    } else {
      dateSelector.classList.add('animate-next');
    }
    
    // Update date
    currentDate = utils.addDays(currentDate, direction);
    attendanceDateInput.value = currentDate;
    
    // Refresh the table
    refreshAttendanceTable();
  };
  
  /**
   * Create an attendance row for a student
   * @param {Object} student - Student object
   * @param {Object} attendanceRecord - Attendance record for the student
   * @returns {HTMLTableRowElement} - Table row element
   */
  const createAttendanceRow = (student, attendanceRecord = null) => {
    const tr = document.createElement('tr');
    
    // Student ID
    const idCell = document.createElement('td');
    idCell.textContent = student.id.substring(0, 8);
    tr.appendChild(idCell);
    
    // Student Name
    const nameCell = document.createElement('td');
    nameCell.textContent = student.name;
    tr.appendChild(nameCell);
    
    // Attendance Status
    const statusCell = document.createElement('td');
    const statusButtons = createAttendanceButtons(student.id, attendanceRecord?.status);
    statusCell.appendChild(statusButtons);
    tr.appendChild(statusCell);
    
    // Notes
    const notesCell = document.createElement('td');
    const notesButton = document.createElement('button');
    notesButton.className = 'icon-button notes-button';
    if (attendanceRecord?.notes) {
      notesButton.classList.add('has-notes');
    }
    
    notesButton.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
      </svg>
    `;
    
    notesButton.title = attendanceRecord?.notes || 'Add notes';
    notesButton.addEventListener('click', () => openNotesModal(student.id, attendanceRecord?.notes || ''));
    
    notesCell.appendChild(notesButton);
    tr.appendChild(notesCell);
    
    // Actions
    const actionsCell = document.createElement('td');
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'student-actions';
    
    // Edit button
    const editButton = document.createElement('button');
    editButton.className = 'icon-button edit-button';
    editButton.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
      </svg>
    `;
    editButton.title = 'Edit student';
    editButton.addEventListener('click', () => studentsManager.openEditStudentModal(student.id));
    
    // Delete button
    const deleteButton = document.createElement('button');
    deleteButton.className = 'icon-button delete-button';
    deleteButton.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
      </svg>
    `;
    deleteButton.title = 'Delete student';
    deleteButton.addEventListener('click', () => studentsManager.openDeleteConfirmModal(student.id));
    
    actionsDiv.appendChild(editButton);
    actionsDiv.appendChild(deleteButton);
    actionsCell.appendChild(actionsDiv);
    tr.appendChild(actionsCell);
    
    return tr;
  };
  
  /**
   * Create attendance buttons for a student
   * @param {string} studentId - Student ID
   * @param {string} currentStatus - Current attendance status
   * @returns {HTMLDivElement} - Div containing attendance buttons
   */
  const createAttendanceButtons = (studentId, currentStatus = null) => {
    const container = document.createElement('div');
    container.className = 'attendance-actions';
    
    // Attendance status options
    const statuses = [
      { value: 'present', class: 'present-button', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' },
      { value: 'absent', class: 'absent-button', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' },
      { value: 'late', class: 'late-button', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' },
      { value: 'excused', class: 'excused-button', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>' }
    ];
    
    statuses.forEach(status => {
      const button = document.createElement('button');
      button.className = `attendance-button ${status.class}`;
      button.innerHTML = status.icon;
      button.title = status.value.charAt(0).toUpperCase() + status.value.slice(1);
      
      if (currentStatus === status.value) {
        button.classList.add('active');
      }
      
      button.addEventListener('click', () => {
        // Update all buttons in the container
        container.querySelectorAll('.attendance-button').forEach(btn => {
          btn.classList.remove('active');
        });
        
        // If clicking the already active button, deselect it
        if (currentStatus === status.value) {
          currentStatus = null;
          updateAttendanceStatus(studentId, null);
        } else {
          button.classList.add('active');
          currentStatus = status.value;
          updateAttendanceStatus(studentId, status.value);
        }
      });
      
      container.appendChild(button);
    });
    
    return container;
  };
  
  /**
   * Update attendance status for a student
   * @param {string} studentId - Student ID
   * @param {string} status - Attendance status
   */
  const updateAttendanceStatus = (studentId, status) => {
    if (status) {
      dataManager.updateAttendance(currentDate, studentId, status);
    } else {
      // Find the student's attendance record and remove it
      const attendance = dataManager.getAttendanceByDate(currentDate);
      const newAttendance = attendance.filter(record => record.studentId !== studentId);
      
      // Update storage
      const allAttendance = dataManager.getAttendanceRecords();
      allAttendance[currentDate] = newAttendance;
      localStorage.setItem('attendtrack_attendance', JSON.stringify(allAttendance));
    }
    
    // Update stats
    updateAttendanceStats();
  };
  
  /**
   * Open the notes modal for a student
   * @param {string} studentId - Student ID
   * @param {string} notes - Current notes content
   */
  const openNotesModal = (studentId, notes = '') => {
    notesStudentIdInput.value = studentId;
    studentNotesTextarea.value = notes;
    
    notesModal.classList.add('active');
    setTimeout(() => {
      studentNotesTextarea.focus();
    }, 300);
  };
  
  /**
   * Handle notes form submission
   * @param {Event} event - Form submit event
   */
  const handleNotesSubmit = (event) => {
    event.preventDefault();
    
    const studentId = notesStudentIdInput.value;
    const notes = studentNotesTextarea.value.trim();
    
    if (!studentId) return;
    
    // Find the student's attendance record
    const attendance = dataManager.getAttendanceByDate(currentDate);
    const record = attendance.find(record => record.studentId === studentId);
    
    if (record) {
      // Update existing record
      dataManager.updateAttendanceNotes(currentDate, studentId, notes);
    } else if (notes) {
      // Create new record with status "present" by default
      dataManager.updateAttendance(currentDate, studentId, 'present', notes);
    }
    
    notesModal.classList.remove('active');
    refreshAttendanceTable();
  };
  
  /**
   * Update attendance statistics display
   */
  const updateAttendanceStats = () => {
    const stats = dataManager.getAttendanceStats(currentDate);
    
    presentCount.textContent = stats.present;
    absentCount.textContent = stats.absent;
    lateCount.textContent = stats.late;
    totalCount.textContent = stats.total;
    
    // Animate stats
    document.querySelectorAll('.stat-card').forEach(card => {
      card.classList.remove('animate');
      void card.offsetWidth; // Force reflow
      card.classList.add('animate');
    });
  };
  
  /**
   * Refresh the attendance table
   */
  const refreshAttendanceTable = (searchTerm = '') => {
    // Clear table
    attendanceTableBody.innerHTML = '';
    
    // Get all students
    let students = dataManager.getStudents();
    
    // Apply search filter if needed
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      students = students.filter(student => 
        student.name.toLowerCase().includes(term) || 
        student.email.toLowerCase().includes(term)
      );
    }
    
    // Get attendance for current date
    const attendance = dataManager.getAttendanceByDate(currentDate);
    
    // Show empty state if no students
    if (students.length === 0) {
      attendanceTableBody.style.display = 'none';
      emptyState.style.display = 'flex';
    } else {
      attendanceTableBody.style.display = '';
      emptyState.style.display = 'none';
      
      // Create table rows
      students.forEach(student => {
        const attendanceRecord = attendance.find(
          record => record.studentId === student.id
        );
        
        const row = createAttendanceRow(student, attendanceRecord);
        attendanceTableBody.appendChild(row);
      });
    }
    
    // Update stats
    updateAttendanceStats();
  };
  
  /**
   * Handle search input
   * @param {Event} event - Input event
   */
  const handleSearch = (event) => {
    const searchTerm = event.target.value.trim();
    refreshAttendanceTable(searchTerm);
  };
  
  /**
   * Export attendance data
   */
  const exportAttendance = () => {
    // Export last 7 days by default
    const endDate = currentDate;
    const startDate = utils.addDays(endDate, -6); // Last 7 days including current
    
    const exportData = dataManager.generateAttendanceExport(startDate, endDate);
    const filename = `attendance_${startDate}_to_${endDate}.csv`;
    
    utils.exportToCSV(exportData, filename);
  };
  
  // Public API
  return {
    init,
    refreshAttendanceTable,
    updateAttendanceStats
  };
})();