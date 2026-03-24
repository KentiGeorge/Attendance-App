document.addEventListener('DOMContentLoaded', () => {
  const stats = {
    present: document.getElementById('presentCount'),
    absent: document.getElementById('absentCount'),
    late: document.getElementById('lateCount'),
    total: document.getElementById('totalCount')
  };

  const dateInput = document.getElementById('attendanceDate');
  const prevDate = document.getElementById('prevDate');
  const nextDate = document.getElementById('nextDate');
  const currentTimeElement = document.getElementById('currentTime');
  const attendanceStatusElement = document.getElementById('attendanceStatus');
  const registrationModal = document.getElementById('registrationModal');
  const registrationForm = document.getElementById('registrationForm');

  // Set today's date as default
  const today = new Date().toISOString().split('T')[0];
  dateInput.value = today;

  // Update current time and attendance status
  function updateTime() {
    const now = new Date();
    currentTimeElement.textContent = now.toLocaleTimeString();
    const status = utils.checkAttendanceTime();
    attendanceStatusElement.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    attendanceStatusElement.className = `attendance-status status-${status}`;
  }

  setInterval(updateTime, 1000);
  updateTime();

  // Load initial stats
  updateStats();

  // Date navigation handlers
  prevDate.addEventListener('click', () => {
    const date = new Date(dateInput.value);
    date.setDate(date.getDate() - 1);
    dateInput.value = date.toISOString().split('T')[0];
    updateStats();
  });

  nextDate.addEventListener('click', () => {
    const date = new Date(dateInput.value);
    date.setDate(date.getDate() + 1);
    dateInput.value = date.toISOString().split('T')[0];
    updateStats();
  });

  dateInput.addEventListener('change', updateStats);

  // Registration modal
  document.getElementById('registerStudent').addEventListener('click', () => {
    registrationModal.style.display = 'block';
  });

  document.getElementById('cancelRegistration').addEventListener('click', () => {
    registrationModal.style.display = 'none';
  });

  registrationForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = {
      name: document.getElementById('studentName').value,
      email: document.getElementById('studentEmail').value,
      id: document.getElementById('studentId').value
    };

    // Add student to data
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    students.push(formData);
    localStorage.setItem('students', JSON.stringify(students));

    // Reset form and close modal
    registrationForm.reset();
    registrationModal.style.display = 'none';
    updateStats();
    utils.showToast('Student registered successfully');
  });

  // Attendance buttons
  const attendanceButtons = document.querySelectorAll('.attendance-button');
  attendanceButtons.forEach(button => {
    button.addEventListener('click', function() {
      const currentActive = this.parentElement.querySelector('.active');
      if (currentActive) {
        currentActive.classList.remove('active');
      }
      this.classList.add('active');
      updateStats();
    });
  });

  function updateStats() {
    const activeButtons = document.querySelectorAll('.attendance-button.active');
    const counts = {
      present: 0,
      absent: 0,
      late: 0,
      total: document.querySelectorAll('.attendance-actions').length
    };

    activeButtons.forEach(button => {
      if (button.classList.contains('present-button')) counts.present++;
      if (button.classList.contains('absent-button')) counts.absent++;
      if (button.classList.contains('late-button')) counts.late++;
    });

    stats.present.textContent = counts.present;
    stats.absent.textContent = counts.absent;
    stats.late.textContent = counts.late;
    stats.total.textContent = counts.total;

    document.querySelectorAll('.stat-card').forEach(card => {
      card.classList.remove('animate');
      void card.offsetWidth;
      card.classList.add('animate');
    });
  }
});