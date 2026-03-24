/**
 * Data management for the attendance tracking app
 * Handles all local storage operations
 */

const dataManager = (() => {
  // Storage keys
  const KEYS = {
    STUDENTS: 'attendtrack_students',
    ATTENDANCE: 'attendtrack_attendance'
  };

  /**
   * Save data to local storage
   * @param {string} key - Storage key
   * @param {any} data - Data to store
   */
  const saveData = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  /**
   * Load data from local storage
   * @param {string} key - Storage key
   * @returns {any} - Retrieved data or default value
   */
  const loadData = (key, defaultValue = []) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  };

  /**
   * Get all students
   * @returns {Array} - Array of student objects
   */
  const getStudents = () => {
    return loadData(KEYS.STUDENTS);
  };

  /**
   * Add a new student
   * @param {Object} student - Student object
   * @returns {Object} - Added student with ID
   */
  const addStudent = (student) => {
    const students = getStudents();
    const newStudent = {
      ...student,
      id: utils.generateId(),
      createdAt: new Date().toISOString()
    };
    
    students.push(newStudent);
    saveData(KEYS.STUDENTS, students);
    return newStudent;
  };

  /**
   * Update an existing student
   * @param {string} id - Student ID
   * @param {Object} updatedData - Updated student data
   * @returns {Object|null} - Updated student or null if not found
   */
  const updateStudent = (id, updatedData) => {
    const students = getStudents();
    const index = students.findIndex(student => student.id === id);
    
    if (index === -1) return null;
    
    const updatedStudent = {
      ...students[index],
      ...updatedData,
      updatedAt: new Date().toISOString()
    };
    
    students[index] = updatedStudent;
    saveData(KEYS.STUDENTS, students);
    return updatedStudent;
  };

  /**
   * Delete a student
   * @param {string} id - Student ID
   * @returns {boolean} - Success status
   */
  const deleteStudent = (id) => {
    const students = getStudents();
    const newStudents = students.filter(student => student.id !== id);
    
    if (newStudents.length === students.length) return false;
    
    saveData(KEYS.STUDENTS, newStudents);
    
    // Also delete student's attendance records
    const attendance = getAttendanceRecords();
    const newAttendance = {};
    
    Object.keys(attendance).forEach(date => {
      newAttendance[date] = attendance[date].filter(record => record.studentId !== id);
    });
    
    saveData(KEYS.ATTENDANCE, newAttendance);
    return true;
  };

  /**
   * Get attendance records for all dates
   * @returns {Object} - Object with dates as keys and attendance arrays as values
   */
  const getAttendanceRecords = () => {
    return loadData(KEYS.ATTENDANCE, {});
  };

  /**
   * Get attendance records for a specific date
   * @param {string} date - Date string (YYYY-MM-DD)
   * @returns {Array} - Array of attendance records for the date
   */
  const getAttendanceByDate = (date) => {
    const allAttendance = getAttendanceRecords();
    return allAttendance[date] || [];
  };

  /**
   * Update attendance for a student on a specific date
   * @param {string} date - Date string (YYYY-MM-DD)
   * @param {string} studentId - Student ID
   * @param {string} status - Attendance status (present, absent, late, excused)
   * @param {string} notes - Optional notes
   * @returns {Object} - Updated attendance record
   */
  const updateAttendance = (date, studentId, status, notes = '') => {
    const allAttendance = getAttendanceRecords();
    const dateAttendance = allAttendance[date] || [];
    
    // Check if record already exists
    const existingIndex = dateAttendance.findIndex(
      record => record.studentId === studentId
    );
    
    const attendanceRecord = {
      studentId,
      status,
      notes,
      updatedAt: new Date().toISOString()
    };
    
    if (existingIndex >= 0) {
      // Update existing record
      dateAttendance[existingIndex] = attendanceRecord;
    } else {
      // Add new record
      dateAttendance.push(attendanceRecord);
    }
    
    allAttendance[date] = dateAttendance;
    saveData(KEYS.ATTENDANCE, allAttendance);
    return attendanceRecord;
  };

  /**
   * Update notes for a student's attendance
   * @param {string} date - Date string (YYYY-MM-DD)
   * @param {string} studentId - Student ID
   * @param {string} notes - Notes content
   * @returns {Object|null} - Updated attendance record or null if not found
   */
  const updateAttendanceNotes = (date, studentId, notes) => {
    const allAttendance = getAttendanceRecords();
    const dateAttendance = allAttendance[date] || [];
    
    const recordIndex = dateAttendance.findIndex(
      record => record.studentId === studentId
    );
    
    if (recordIndex === -1) return null;
    
    dateAttendance[recordIndex].notes = notes;
    dateAttendance[recordIndex].updatedAt = new Date().toISOString();
    
    allAttendance[date] = dateAttendance;
    saveData(KEYS.ATTENDANCE, allAttendance);
    return dateAttendance[recordIndex];
  };

  /**
   * Get attendance statistics for a specific date
   * @param {string} date - Date string (YYYY-MM-DD)
   * @returns {Object} - Statistics object with counts
   */
  const getAttendanceStats = (date) => {
    const attendance = getAttendanceByDate(date);
    const students = getStudents();
    
    const stats = {
      total: students.length,
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      unmarked: 0
    };
    
    // Count each status
    attendance.forEach(record => {
      if (stats[record.status] !== undefined) {
        stats[record.status]++;
      }
    });
    
    // Calculate unmarked
    stats.unmarked = stats.total - (stats.present + stats.absent + stats.late + stats.excused);
    
    return stats;
  };

  /**
   * Generate attendance export data
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Array} - Array of attendance records for export
   */
  const generateAttendanceExport = (startDate, endDate) => {
    const students = getStudents();
    const allAttendance = getAttendanceRecords();
    const exportData = [];
    
    // Create a range of dates
    const currentDate = new Date(startDate);
    const lastDate = new Date(endDate);
    const dates = [];
    
    while (currentDate <= lastDate) {
      dates.push(utils.formatDate(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Generate export data
    students.forEach(student => {
      const studentData = {
        id: student.id,
        name: student.name,
        email: student.email
      };
      
      // Add attendance status for each date
      dates.forEach(date => {
        const record = (allAttendance[date] || []).find(
          record => record.studentId === student.id
        );
        
        studentData[`${date}_status`] = record ? record.status : 'unmarked';
        studentData[`${date}_notes`] = record ? record.notes : '';
      });
      
      exportData.push(studentData);
    });
    
    return exportData;
  };

  // Public API
  return {
    getStudents,
    addStudent,
    updateStudent,
    deleteStudent,
    getAttendanceRecords,
    getAttendanceByDate,
    updateAttendance,
    updateAttendanceNotes,
    getAttendanceStats,
    generateAttendanceExport
  };
})();