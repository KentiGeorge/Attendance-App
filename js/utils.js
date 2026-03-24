const utils = {
  generateId: () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  },

  formatDate: (date) => {
    const d = date || new Date();
    return d.toISOString().split('T')[0];
  },

  formatDisplayDate: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  },

  addDays: (dateString, days) => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + days);
    return utils.formatDate(date);
  },

  checkAttendanceTime: () => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTime = currentHour * 60 + currentMinutes;

    // School hours check (8 AM - 6 PM)
    if (currentTime < 8 * 60 || currentTime >= 18 * 60) {
      return 'closed';
    }

    const classSchedule = [
      { start: 8 * 60, end: 10 * 60 },     // 8:00 AM - 10:00 AM
      { start: 10 * 60, end: 12 * 60 },    // 10:00 AM - 12:00 PM
      { start: 12.5 * 60, end: 14.5 * 60 }, // 12:30 PM - 2:30 PM
      { start: 14.5 * 60, end: 16.5 * 60 }, // 2:30 PM - 4:30 PM
      { start: 16.5 * 60, end: 18 * 60 }    // 4:30 PM - 6:00 PM
    ];

    for (const period of classSchedule) {
      // Check if current time is within class period
      if (currentTime >= period.start && currentTime <= period.end) {
        // If within first 30 minutes, mark as present
        if (currentTime <= period.start + 30) {
          return 'present';
        }
        // If after 30 minutes but within class period, mark as late
        return 'late';
      }
    }

    return 'between-classes';
  },

  formatTime: (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
  },

  getCurrentClass: () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const schedule = [
      { start: 8 * 60, end: 10 * 60, label: '8:00 AM - 10:00 AM' },
      { start: 10 * 60, end: 12 * 60, label: '10:00 AM - 12:00 PM' },
      { start: 12.5 * 60, end: 14.5 * 60, label: '12:30 PM - 2:30 PM' },
      { start: 14.5 * 60, end: 16.5 * 60, label: '2:30 PM - 4:30 PM' },
      { start: 16.5 * 60, end: 18 * 60, label: '4:30 PM - 6:00 PM' }
    ];

    for (const period of schedule) {
      if (currentTime >= period.start && currentTime <= period.end) {
        return period.label;
      }
    }

    return 'No class in session';
  },

  showToast: (message, type = 'success') => {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.className = `toast show toast-${type}`;
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  },

  exportToCSV: (data, filename) => {
    if (!data || !data.length) {
      utils.showToast('No data to export', 'warning');
      return;
    }

    const headers = Object.keys(data[0]);
    let csvContent = headers.join(',') + '\n';
    
    data.forEach(item => {
      const row = headers.map(header => {
        let field = item[header] !== undefined && item[header] !== null ? 
          item[header].toString() : '';
        
        if (field.includes(',') || field.includes('"') || field.includes('\n')) {
          field = field.replace(/"/g, '""');
          field = `"${field}"`;
        }
        
        return field;
      }).join(',');
      
      csvContent += row + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    utils.showToast(`Exported ${data.length} records to ${filename}`, 'success');
  }
};