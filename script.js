console.log('Student Management System');
console.log('commit 2.0');

const STORAGE_KEY = 'fod_demo_students_v1';
const THEME_KEY = 'fod_demo_theme';

const AVATAR_COLORS = ['#4f46e5', '#0d9488', '#d97706', '#db2777', '#2563eb', '#7c3aed'];

const SEED_STUDENTS = [
  {
    id: 's-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@university.edu',
    course: 'Computer Science',
    attendance: 94,
    gpa: 3.82,
    status: 'Active',
  },
  {
    id: 's-2',
    name: 'Maya Patel',
    email: 'maya.patel@university.edu',
    course: 'Data Science',
    attendance: 89,
    gpa: 3.64,
    status: 'Active',
  },
  {
    id: 's-3',
    name: 'Liam O’Connor',
    email: 'liam.oconnor@university.edu',
    course: 'Design Systems',
    attendance: 71,
    gpa: 2.75,
    status: 'At Risk',
  },
  {
    id: 's-4',
    name: 'Sofia Reyes',
    email: 'sofia.reyes@university.edu',
    course: 'Business Analytics',
    attendance: 96,
    gpa: 3.91,
    status: 'Active',
  },
  {
    id: 's-5',
    name: 'Noah Kim',
    email: 'noah.kim@university.edu',
    course: 'Computer Science',
    attendance: 78,
    gpa: 3.05,
    status: 'On Leave',
  },
  {
    id: 's-6',
    name: 'Priya Nair',
    email: 'priya.nair@university.edu',
    course: 'Data Science',
    attendance: 91,
    gpa: 3.74,
    status: 'Active',
  },
  {
    id: 's-7',
    name: 'Ethan Brooks',
    email: 'ethan.brooks@university.edu',
    course: 'Mechanical Eng.',
    attendance: 64,
    gpa: 2.48,
    status: 'At Risk',
  },
];

let students = loadStudents();
let currentView = 'overview';

// Elements
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const menuToggle = document.getElementById('menuToggle');
const themeToggle = document.getElementById('themeToggle');
const navItems = document.querySelectorAll('.nav-item');

const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');

const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const courseFilter = document.getElementById('courseFilter');

const statTotalStudents = document.getElementById('statTotalStudents');
const statActiveCount = document.getElementById('statActiveCount');
const statCourses = document.getElementById('statCourses');
const statAttendance = document.getElementById('statAttendance');
const statGpa = document.getElementById('statGpa');
const statAtRiskCount = document.getElementById('statAtRiskCount');

const studentsPanel = document.getElementById('studentsPanel');
const coursesPanel = document.getElementById('coursesPanel');
const attendancePanel = document.getElementById('attendancePanel');

const tableCount = document.getElementById('tableCount');
const studentTableBody = document.getElementById('studentTableBody');
const emptyState = document.getElementById('emptyState');
const coursesGrid = document.getElementById('coursesGrid');
const attendanceList = document.getElementById('attendanceList');

const addStudentBtn = document.getElementById('addStudentBtn');
const studentModal = document.getElementById('studentModal');
const modalTitle = document.getElementById('modalTitle');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const studentForm = document.getElementById('studentForm');
const formError = document.getElementById('formError');

const fieldId = document.getElementById('studentId');
const fieldName = document.getElementById('studentName');
const fieldEmail = document.getElementById('studentEmail');
const fieldCourse = document.getElementById('studentCourse');
const fieldStatus = document.getElementById('studentStatus');
const fieldAttendance = document.getElementById('studentAttendance');
const fieldGpa = document.getElementById('studentGpa');

const toastContainer = document.getElementById('toastContainer');

// Persistence
function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return [...SEED_STUDENTS];
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch {
    // Ignore storage quota errors
  }
}

// Theme
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore
  }
});

// Helpers
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getAttendanceClass(pct) {
  if (pct >= 85) return 'good';
  if (pct >= 75) return 'warn';
  return 'low';
}

function getStatusClass(status) {
  if (status === 'Active') return 'active';
  if (status === 'At Risk') return 'at-risk';
  return 'on-leave';
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function getFilteredStudents() {
  const q = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;
  const course = courseFilter.value;

  return students.filter((s) => {
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q);
    const matchesStatus = status === 'all' || s.status === status;
    const matchesCourse = course === 'all' || s.course === course;
    return matchesQuery && matchesStatus && matchesCourse;
  });
}

// Rendering
function renderStats() {
  const total = students.length;
  const active = students.filter((s) => s.status === 'Active').length;
  const atRisk = students.filter((s) => s.status === 'At Risk').length;
  const courses = new Set(students.map((s) => s.course)).size;
  const avgAttendance = total
    ? Math.round(students.reduce((sum, s) => sum + Number(s.attendance), 0) / total)
    : 0;
  const avgGpa = total
    ? (students.reduce((sum, s) => sum + Number(s.gpa), 0) / total).toFixed(2)
    : '0.00';

  statTotalStudents.textContent = total;
  statActiveCount.textContent = `${active} active this term`;
  statCourses.textContent = courses;
  statAttendance.textContent = `${avgAttendance}%`;
  statGpa.textContent = avgGpa;
  statAtRiskCount.textContent = `${atRisk} needing follow-up`;
}

function renderCourseFilter() {
  const prev = courseFilter.value;
  const uniqueCourses = [...new Set(students.map((s) => s.course))].sort();
  courseFilter.innerHTML =
    '<option value="all">All Courses</option>' +
    uniqueCourses.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  courseFilter.value = uniqueCourses.includes(prev) ? prev : 'all';
}

function renderStudentsTable() {
  const filtered = getFilteredStudents();
  tableCount.textContent = `Showing ${filtered.length} of ${students.length} student${students.length === 1 ? '' : 's'}`;

  if (filtered.length === 0) {
    studentTableBody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  studentTableBody.innerHTML = filtered
    .map((s) => {
      const attClass = getAttendanceClass(s.attendance);
      const statusClass = getStatusClass(s.status);
      return `
        <tr>
          <td>
            <div class="student-cell">
              <div class="avatar" style="background:${getAvatarColor(s.name)}">${escapeHtml(getInitials(s.name))}</div>
              <div>
                <div class="student-name">${escapeHtml(s.name)}</div>
                <div class="student-email">${escapeHtml(s.email)}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(s.course)}</td>
          <td>
            <div class="attendance-cell">
              <div class="progress-track">
                <div class="progress-fill ${attClass}" style="width:${Math.max(0, Math.min(100, s.attendance))}%"></div>
              </div>
              <span class="attendance-pct">${s.attendance}%</span>
            </div>
          </td>
          <td><span class="gpa-value">${Number(s.gpa).toFixed(2)}</span></td>
          <td><span class="badge ${statusClass}">${escapeHtml(s.status)}</span></td>
          <td class="align-right">
            <div class="row-actions">
              <button class="action-btn" data-action="edit" data-id="${escapeHtml(s.id)}" title="Edit student" aria-label="Edit ${escapeHtml(s.name)}">
                <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
              </button>
              <button class="action-btn delete" data-action="delete" data-id="${escapeHtml(s.id)}" title="Delete student" aria-label="Delete ${escapeHtml(s.name)}">
                <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderCourses() {
  const byCourse = new Map();
  students.forEach((s) => {
    if (!byCourse.has(s.course)) byCourse.set(s.course, []);
    byCourse.get(s.course).push(s);
  });

  if (byCourse.size === 0) {
    coursesGrid.innerHTML = '<p class="empty-sub">No courses yet. Add a student to get started.</p>';
    return;
  }

  coursesGrid.innerHTML = [...byCourse.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([course, list]) => {
      const avgAtt = Math.round(list.reduce((sum, s) => sum + Number(s.attendance), 0) / list.length);
      const avgGpa = (list.reduce((sum, s) => sum + Number(s.gpa), 0) / list.length).toFixed(2);
      const attClass = getAttendanceClass(avgAtt);
      return `
        <article class="course-card">
          <h3 class="course-card-title">${escapeHtml(course)}</h3>
          <div class="course-meta-row"><span>Enrolled</span><strong>${list.length} student${list.length === 1 ? '' : 's'}</strong></div>
          <div class="course-meta-row"><span>Avg. GPA</span><strong>${avgGpa}</strong></div>
          <div class="course-meta-row"><span>Avg. Attendance</span><strong>${avgAtt}%</strong></div>
          <div class="progress-track">
            <div class="progress-fill ${attClass}" style="width:${avgAtt}%"></div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderAttendance() {
  const sorted = [...getFilteredStudents()].sort((a, b) => a.attendance - b.attendance);

  if (sorted.length === 0) {
    attendanceList.innerHTML = '<p class="empty-sub">No students match the current search.</p>';
    return;
  }

  attendanceList.innerHTML = sorted
    .map((s) => {
      const attClass = getAttendanceClass(s.attendance);
      return `
        <div class="attendance-row">
          <div class="student-cell">
            <div class="avatar" style="background:${getAvatarColor(s.name)}">${escapeHtml(getInitials(s.name))}</div>
            <div>
              <div class="student-name">${escapeHtml(s.name)}</div>
              <div class="student-email">${escapeHtml(s.course)}</div>
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${attClass}" style="width:${Math.max(0, Math.min(100, s.attendance))}%"></div>
          </div>
          <span class="attendance-pct">${s.attendance}%</span>
        </div>
      `;
    })
    .join('');
}

function renderAll() {
  renderStats();
  renderCourseFilter();
  renderStudentsTable();
  renderCourses();
  renderAttendance();
}

// View Navigation
const VIEW_META = {
  overview: {
    title: 'Student Dashboard',
    subtitle: 'Track enrollment, attendance, and academic performance.',
  },
  students: {
    title: 'Students',
    subtitle: 'Search, filter, add, and update student records.',
  },
  courses: {
    title: 'Courses',
    subtitle: 'Compare enrollment and performance across courses.',
  },
  attendance: {
    title: 'Attendance',
    subtitle: 'Spot students below the 85% attendance target.',
  },
};

function switchView(view) {
  currentView = view;
  navItems.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));

  pageTitle.textContent = VIEW_META[view].title;
  pageSubtitle.textContent = VIEW_META[view].subtitle;

  studentsPanel.classList.toggle('hidden', view === 'courses' || view === 'attendance');
  coursesPanel.classList.toggle('hidden', view !== 'courses');
  attendancePanel.classList.toggle('hidden', view !== 'attendance');

  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
}

navItems.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  sidebarBackdrop.classList.toggle('open');
});

sidebarBackdrop.addEventListener('click', () => {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
});

// Modal
function openModal(student = null) {
  formError.classList.add('hidden');
  formError.textContent = '';

  if (student) {
    modalTitle.textContent = 'Edit Student';
    fieldId.value = student.id;
    fieldName.value = student.name;
    fieldEmail.value = student.email;
    fieldCourse.value = student.course;
    fieldStatus.value = student.status;
    fieldAttendance.value = student.attendance;
    fieldGpa.value = student.gpa;
  } else {
    modalTitle.textContent = 'Add Student';
    studentForm.reset();
    fieldId.value = '';
    fieldStatus.value = 'Active';
  }

  studentModal.classList.remove('hidden');
  setTimeout(() => fieldName.focus(), 40);
}

function closeModal() {
  studentModal.classList.add('hidden');
}

addStudentBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

studentModal.addEventListener('click', (e) => {
  if (e.target === studentModal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !studentModal.classList.contains('hidden')) {
    closeModal();
  }
});

studentForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = fieldName.value.trim();
  const email = fieldEmail.value.trim();
  const course = fieldCourse.value.trim();
  const status = fieldStatus.value;
  const attendance = Number(fieldAttendance.value);
  const gpa = Number(fieldGpa.value);

  if (!name || !email || !course) {
    formError.textContent = 'Please fill in name, email, and course.';
    formError.classList.remove('hidden');
    return;
  }

  if (Number.isNaN(attendance) || attendance < 0 || attendance > 100) {
    formError.textContent = 'Attendance must be between 0 and 100.';
    formError.classList.remove('hidden');
    return;
  }

  if (Number.isNaN(gpa) || gpa < 0 || gpa > 4) {
    formError.textContent = 'GPA must be between 0.0 and 4.0.';
    formError.classList.remove('hidden');
    return;
  }

  const existingId = fieldId.value;
  if (existingId) {
    students = students.map((s) =>
      s.id === existingId ? { ...s, name, email, course, status, attendance, gpa } : s
    );
    showToast(`Updated ${name}`);
  } else {
    students.unshift({
      id: `s-${Date.now()}`,
      name,
      email,
      course,
      status,
      attendance,
      gpa,
    });
    showToast(`Added ${name}`);
  }

  saveStudents();
  renderAll();
  closeModal();
});

// Table actions
studentTableBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  const target = students.find((s) => s.id === id);
  if (!target) return;

  if (action === 'edit') {
    openModal(target);
  } else if (action === 'delete') {
    students = students.filter((s) => s.id !== id);
    saveStudents();
    renderAll();
    showToast(`Removed ${target.name}`);
  }
});

// Filters
searchInput.addEventListener('input', () => {
  renderStudentsTable();
  if (currentView === 'attendance') renderAttendance();
});

statusFilter.addEventListener('change', () => {
  renderStudentsTable();
  renderAttendance();
});

courseFilter.addEventListener('change', () => {
  renderStudentsTable();
  renderAttendance();
});

// Init
initTheme();
renderAll();

const STORAGE_KEY = 'fod_demo_students_v1';
const THEME_KEY = 'fod_demo_theme';

const AVATAR_COLORS = ['#4f46e5', '#0d9488', '#d97706', '#db2777', '#2563eb', '#7c3aed'];

const SEED_STUDENTS = [
  {
    id: 's-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@university.edu',
    course: 'Computer Science',
    attendance: 94,
    gpa: 3.82,
    status: 'Active',
  },
  {
    id: 's-2',
    name: 'Maya Patel',
    email: 'maya.patel@university.edu',
    course: 'Data Science',
    attendance: 89,
    gpa: 3.64,
    status: 'Active',
  },
  {
    id: 's-3',
    name: 'Liam O’Connor',
    email: 'liam.oconnor@university.edu',
    course: 'Design Systems',
    attendance: 71,
    gpa: 2.75,
    status: 'At Risk',
  },
  {
    id: 's-4',
    name: 'Sofia Reyes',
    email: 'sofia.reyes@university.edu',
    course: 'Business Analytics',
    attendance: 96,
    gpa: 3.91,
    status: 'Active',
  },
  {
    id: 's-5',
    name: 'Noah Kim',
    email: 'noah.kim@university.edu',
    course: 'Computer Science',
    attendance: 78,
    gpa: 3.05,
    status: 'On Leave',
  },
  {
    id: 's-6',
    name: 'Priya Nair',
    email: 'priya.nair@university.edu',
    course: 'Data Science',
    attendance: 91,
    gpa: 3.74,
    status: 'Active',
  },
  {
    id: 's-7',
    name: 'Ethan Brooks',
    email: 'ethan.brooks@university.edu',
    course: 'Mechanical Eng.',
    attendance: 64,
    gpa: 2.48,
    status: 'At Risk',
  },
];

let students = loadStudents();
let currentView = 'overview';

// Elements
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const menuToggle = document.getElementById('menuToggle');
const themeToggle = document.getElementById('themeToggle');
const navItems = document.querySelectorAll('.nav-item');

const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');

const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const courseFilter = document.getElementById('courseFilter');

const statTotalStudents = document.getElementById('statTotalStudents');
const statActiveCount = document.getElementById('statActiveCount');
const statCourses = document.getElementById('statCourses');
const statAttendance = document.getElementById('statAttendance');
const statGpa = document.getElementById('statGpa');
const statAtRiskCount = document.getElementById('statAtRiskCount');

const studentsPanel = document.getElementById('studentsPanel');
const coursesPanel = document.getElementById('coursesPanel');
const attendancePanel = document.getElementById('attendancePanel');

const tableCount = document.getElementById('tableCount');
const studentTableBody = document.getElementById('studentTableBody');
const emptyState = document.getElementById('emptyState');
const coursesGrid = document.getElementById('coursesGrid');
const attendanceList = document.getElementById('attendanceList');

const addStudentBtn = document.getElementById('addStudentBtn');
const studentModal = document.getElementById('studentModal');
const modalTitle = document.getElementById('modalTitle');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const studentForm = document.getElementById('studentForm');
const formError = document.getElementById('formError');

const fieldId = document.getElementById('studentId');
const fieldName = document.getElementById('studentName');
const fieldEmail = document.getElementById('studentEmail');
const fieldCourse = document.getElementById('studentCourse');
const fieldStatus = document.getElementById('studentStatus');
const fieldAttendance = document.getElementById('studentAttendance');
const fieldGpa = document.getElementById('studentGpa');

const toastContainer = document.getElementById('toastContainer');

// Persistence
function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return [...SEED_STUDENTS];
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch {
    // Ignore storage quota errors
  }
}

// Theme
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore
  }
});

// Helpers
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getAttendanceClass(pct) {
  if (pct >= 85) return 'good';
  if (pct >= 75) return 'warn';
  return 'low';
}

function getStatusClass(status) {
  if (status === 'Active') return 'active';
  if (status === 'At Risk') return 'at-risk';
  return 'on-leave';
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function getFilteredStudents() {
  const q = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;
  const course = courseFilter.value;

  return students.filter((s) => {
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q);
    const matchesStatus = status === 'all' || s.status === status;
    const matchesCourse = course === 'all' || s.course === course;
    return matchesQuery && matchesStatus && matchesCourse;
  });
}

// Rendering
function renderStats() {
  const total = students.length;
  const active = students.filter((s) => s.status === 'Active').length;
  const atRisk = students.filter((s) => s.status === 'At Risk').length;
  const courses = new Set(students.map((s) => s.course)).size;
  const avgAttendance = total
    ? Math.round(students.reduce((sum, s) => sum + Number(s.attendance), 0) / total)
    : 0;
  const avgGpa = total
    ? (students.reduce((sum, s) => sum + Number(s.gpa), 0) / total).toFixed(2)
    : '0.00';

  statTotalStudents.textContent = total;
  statActiveCount.textContent = `${active} active this term`;
  statCourses.textContent = courses;
  statAttendance.textContent = `${avgAttendance}%`;
  statGpa.textContent = avgGpa;
  statAtRiskCount.textContent = `${atRisk} needing follow-up`;
}

function renderCourseFilter() {
  const prev = courseFilter.value;
  const uniqueCourses = [...new Set(students.map((s) => s.course))].sort();
  courseFilter.innerHTML =
    '<option value="all">All Courses</option>' +
    uniqueCourses.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  courseFilter.value = uniqueCourses.includes(prev) ? prev : 'all';
}

function renderStudentsTable() {
  const filtered = getFilteredStudents();
  tableCount.textContent = `Showing ${filtered.length} of ${students.length} student${students.length === 1 ? '' : 's'}`;

  if (filtered.length === 0) {
    studentTableBody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  studentTableBody.innerHTML = filtered
    .map((s) => {
      const attClass = getAttendanceClass(s.attendance);
      const statusClass = getStatusClass(s.status);
      return `
        <tr>
          <td>
            <div class="student-cell">
              <div class="avatar" style="background:${getAvatarColor(s.name)}">${escapeHtml(getInitials(s.name))}</div>
              <div>
                <div class="student-name">${escapeHtml(s.name)}</div>
                <div class="student-email">${escapeHtml(s.email)}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(s.course)}</td>
          <td>
            <div class="attendance-cell">
              <div class="progress-track">
                <div class="progress-fill ${attClass}" style="width:${Math.max(0, Math.min(100, s.attendance))}%"></div>
              </div>
              <span class="attendance-pct">${s.attendance}%</span>
            </div>
          </td>
          <td><span class="gpa-value">${Number(s.gpa).toFixed(2)}</span></td>
          <td><span class="badge ${statusClass}">${escapeHtml(s.status)}</span></td>
          <td class="align-right">
            <div class="row-actions">
              <button class="action-btn" data-action="edit" data-id="${escapeHtml(s.id)}" title="Edit student" aria-label="Edit ${escapeHtml(s.name)}">
                <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
              </button>
              <button class="action-btn delete" data-action="delete" data-id="${escapeHtml(s.id)}" title="Delete student" aria-label="Delete ${escapeHtml(s.name)}">
                <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderCourses() {
  const byCourse = new Map();
  students.forEach((s) => {
    if (!byCourse.has(s.course)) byCourse.set(s.course, []);
    byCourse.get(s.course).push(s);
  });

  if (byCourse.size === 0) {
    coursesGrid.innerHTML = '<p class="empty-sub">No courses yet. Add a student to get started.</p>';
    return;
  }

  coursesGrid.innerHTML = [...byCourse.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([course, list]) => {
      const avgAtt = Math.round(list.reduce((sum, s) => sum + Number(s.attendance), 0) / list.length);
      const avgGpa = (list.reduce((sum, s) => sum + Number(s.gpa), 0) / list.length).toFixed(2);
      const attClass = getAttendanceClass(avgAtt);
      return `
        <article class="course-card">
          <h3 class="course-card-title">${escapeHtml(course)}</h3>
          <div class="course-meta-row"><span>Enrolled</span><strong>${list.length} student${list.length === 1 ? '' : 's'}</strong></div>
          <div class="course-meta-row"><span>Avg. GPA</span><strong>${avgGpa}</strong></div>
          <div class="course-meta-row"><span>Avg. Attendance</span><strong>${avgAtt}%</strong></div>
          <div class="progress-track">
            <div class="progress-fill ${attClass}" style="width:${avgAtt}%"></div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderAttendance() {
  const sorted = [...getFilteredStudents()].sort((a, b) => a.attendance - b.attendance);

  if (sorted.length === 0) {
    attendanceList.innerHTML = '<p class="empty-sub">No students match the current search.</p>';
    return;
  }

  attendanceList.innerHTML = sorted
    .map((s) => {
      const attClass = getAttendanceClass(s.attendance);
      return `
        <div class="attendance-row">
          <div class="student-cell">
            <div class="avatar" style="background:${getAvatarColor(s.name)}">${escapeHtml(getInitials(s.name))}</div>
            <div>
              <div class="student-name">${escapeHtml(s.name)}</div>
              <div class="student-email">${escapeHtml(s.course)}</div>
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${attClass}" style="width:${Math.max(0, Math.min(100, s.attendance))}%"></div>
          </div>
          <span class="attendance-pct">${s.attendance}%</span>
        </div>
      `;
    })
    .join('');
}

function renderAll() {
  renderStats();
  renderCourseFilter();
  renderStudentsTable();
  renderCourses();
  renderAttendance();
}

// View Navigation
const VIEW_META = {
  overview: {
    title: 'Student Dashboard',
    subtitle: 'Track enrollment, attendance, and academic performance.',
  },
  students: {
    title: 'Students',
    subtitle: 'Search, filter, add, and update student records.',
  },
  courses: {
    title: 'Courses',
    subtitle: 'Compare enrollment and performance across courses.',
  },
  attendance: {
    title: 'Attendance',
    subtitle: 'Spot students below the 85% attendance target.',
  },
};

function switchView(view) {
  currentView = view;
  navItems.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));

  pageTitle.textContent = VIEW_META[view].title;
  pageSubtitle.textContent = VIEW_META[view].subtitle;

  studentsPanel.classList.toggle('hidden', view === 'courses' || view === 'attendance');
  coursesPanel.classList.toggle('hidden', view !== 'courses');
  attendancePanel.classList.toggle('hidden', view !== 'attendance');

  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
}

navItems.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  sidebarBackdrop.classList.toggle('open');
});

sidebarBackdrop.addEventListener('click', () => {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
});

// Modal
function openModal(student = null) {
  formError.classList.add('hidden');
  formError.textContent = '';

  if (student) {
    modalTitle.textContent = 'Edit Student';
    fieldId.value = student.id;
    fieldName.value = student.name;
    fieldEmail.value = student.email;
    fieldCourse.value = student.course;
    fieldStatus.value = student.status;
    fieldAttendance.value = student.attendance;
    fieldGpa.value = student.gpa;
  } else {
    modalTitle.textContent = 'Add Student';
    studentForm.reset();
    fieldId.value = '';
    fieldStatus.value = 'Active';
  }

  studentModal.classList.remove('hidden');
  setTimeout(() => fieldName.focus(), 40);
}

function closeModal() {
  studentModal.classList.add('hidden');
}

addStudentBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

studentModal.addEventListener('click', (e) => {
  if (e.target === studentModal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !studentModal.classList.contains('hidden')) {
    closeModal();
  }
});

studentForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = fieldName.value.trim();
  const email = fieldEmail.value.trim();
  const course = fieldCourse.value.trim();
  const status = fieldStatus.value;
  const attendance = Number(fieldAttendance.value);
  const gpa = Number(fieldGpa.value);

  if (!name || !email || !course) {
    formError.textContent = 'Please fill in name, email, and course.';
    formError.classList.remove('hidden');
    return;
  }

  if (Number.isNaN(attendance) || attendance < 0 || attendance > 100) {
    formError.textContent = 'Attendance must be between 0 and 100.';
    formError.classList.remove('hidden');
    return;
  }

  if (Number.isNaN(gpa) || gpa < 0 || gpa > 4) {
    formError.textContent = 'GPA must be between 0.0 and 4.0.';
    formError.classList.remove('hidden');
    return;
  }

  const existingId = fieldId.value;
  if (existingId) {
    students = students.map((s) =>
      s.id === existingId ? { ...s, name, email, course, status, attendance, gpa } : s
    );
    showToast(`Updated ${name}`);
  } else {
    students.unshift({
      id: `s-${Date.now()}`,
      name,
      email,
      course,
      status,
      attendance,
      gpa,
    });
    showToast(`Added ${name}`);
  }

  saveStudents();
  renderAll();
  closeModal();
});

// Table actions
studentTableBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  const target = students.find((s) => s.id === id);
  if (!target) return;

  if (action === 'edit') {
    openModal(target);
  } else if (action === 'delete') {
    students = students.filter((s) => s.id !== id);
    saveStudents();
    renderAll();
    showToast(`Removed ${target.name}`);
  }
});

// Filters
searchInput.addEventListener('input', () => {
  renderStudentsTable();
  if (currentView === 'attendance') renderAttendance();
});

statusFilter.addEventListener('change', () => {
  renderStudentsTable();
  renderAttendance();
});

courseFilter.addEventListener('change', () => {
  renderStudentsTable();
  renderAttendance();
});

// Init
initTheme();
renderAll();
