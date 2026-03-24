/**
 * Students management module
 * Handles student-related UI and operations
 */

const studentsManager = (() => {
  // DOM elements
  let addStudentModal;
  let studentForm;
  let confirmDeleteModal;
  let studentNameInput;
  let studentEmailInput;
  let studentPhoneInput;
  let studentIdInput;
  let deleteStudentIdInput;
  let modalTitle;
  
  /**
   * Initialize the module
   */
  const init = () => {
    // Get DOM elements
    addStudentModal = document.getElementById('addStudentModal');
    studentForm = document.getElementById('studentForm');
    confirmDeleteModal = document.getElementById('confirmDeleteModal');
    studentNameInput = document.getElementById('studentName');
    studentEmailInput = document.getElementById('studentEmail');
    studentPhoneInput = document.getElementById('studentPhone');
    studentIdInput = document.getElementById('studentId');
    deleteStudentIdInput = document.getElementById('deleteStudentId');
    modalTitle = document.getElementById('modalTitle');
    
    // Set up event listeners
    document.getElementById('addStudentBtn').addEventListener('click', openAddStudentModal);
    document.getElementById('emptyStateAddBtn').addEventListener('click', openAddStudentModal);
    
    document.querySelectorAll('.close-button').forEach(button => {
      button.addEventListener('click', closeModals);
    });
    
    document.querySelectorAll('.cancel-button').forEach(button => {
      button.addEventListener('click', closeModals);
    });
    
    studentForm.addEventListener('submit', handleStudentFormSubmit);
    
    document.getElementById('confirmDeleteBtn').addEventListener('click', handleStudentDelete);
    
    // Close modals if clicking outside content
    window.addEventListener('click', (event) => {
      if (event.target === addStudentModal) {
        closeModals();
      }
      if (event.target === confirmDeleteModal) {
        closeModals();
      }
    });
  };
  
  /**
   * Open the add student modal
   */
  const openAddStudentModal = () => {
    // Reset form
    studentForm.reset();
    studentIdInput.value = '';
    modalTitle.textContent = 'Add New Student';
    
    // Open modal with animation
    addStudentModal.classList.add('active');
    setTimeout(() => {
      studentNameInput.focus();
    }, 300);
  };
  
  /**
   * Open the edit student modal
   * @param {string} studentId - ID of student to edit
   */
  const openEditStudentModal = (studentId) => {
    const student = dataManager.getStudents().find(s => s.id === studentId);
    
    if (!student) {
      utils.showToast('Student not found', 'error');
      return;
    }
    
    // Fill the form
    studentIdInput.value = student.id;
    studentNameInput.value = student.name;
    studentEmailInput.value = student.email;
    studentPhoneInput.value = student.phone || '';
    modalTitle.textContent = 'Edit Student';
    
    // Open modal with animation
    addStudentModal.classList.add('active');
    setTimeout(() => {
      studentNameInput.focus();
    }, 300);
  };
  
  /**
   * Open the delete confirmation modal
   * @param {string} studentId - ID of student to delete
   */
  const openDeleteConfirmModal = (studentId) => {
    deleteStudentIdInput.value = studentId;
    confirmDeleteModal.classList.add('active');
  };
  
  /**
   * Close all modals
   */
  const closeModals = () => {
    addStudentModal.classList.remove('active');
    confirmDeleteModal.classList.remove('active');
  };
  
  /**
   * Handle student form submission
   * @param {Event} event - Form submit event
   */
  const handleStudentFormSubmit = (event) => {
    event.preventDefault();
    
    const studentId = studentIdInput.value;
    const student = {
      name: studentNameInput.value.trim(),
      email: studentEmailInput.value.trim(),
      phone: studentPhoneInput.value.trim()
    };
    
    if (studentId) {
      // Update existing student
      const updatedStudent = dataManager.updateStudent(studentId, student);
      
      if (updatedStudent) {
        utils.showToast('Student updated successfully');
        closeModals();
        attendanceManager.refreshAttendanceTable();
      } else {
        utils.showToast('Failed to update student', 'error');
      }
    } else {
      // Add new student
      const newStudent = dataManager.addStudent(student);
      
      utils.showToast('Student added successfully');
      closeModals();
      attendanceManager.refreshAttendanceTable();
    }
  };
  
  /**
   * Handle student deletion
   */
  const handleStudentDelete = () => {
    const studentId = deleteStudentIdInput.value;
    
    if (!studentId) {
      utils.showToast('Invalid student', 'error');
      return;
    }
    
    const success = dataManager.deleteStudent(studentId);
    
    if (success) {
      utils.showToast('Student deleted successfully');
      closeModals();
      attendanceManager.refreshAttendanceTable();
    } else {
      utils.showToast('Failed to delete student', 'error');
    }
  };

  // Public API
  return {
    init,
    openAddStudentModal,
    openEditStudentModal,
    openDeleteConfirmModal
  };
})();