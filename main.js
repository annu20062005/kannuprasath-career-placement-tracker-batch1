import './index.css';

/* ============================================================
   Placement Readiness Tracker - Part 5
   Vanilla JavaScript
   LocalStorage keys:
     placementTrackerProfile    - student profile object
     placementTrackerGoals      - array of career goal objects
     placementTrackerRoadmap    - array of milestone objects
     placementTrackerTasks      - array of task objects
   ============================================================ */

/* ============================================================
   SECTION 1: DOM REFERENCES
   ============================================================ */

var navItems = document.querySelectorAll('.nav-item');
var pageSections = document.querySelectorAll('.page-section');
var dateElement = document.getElementById('currentDate');
var greetingElement = document.getElementById('greetingText');
var menuToggle = document.getElementById('menuToggle');
var sidebar = document.getElementById('sidebar');
var headerProfile = document.getElementById('headerProfile');

/* ============================================================
   SECTION 2: NAVIGATION
   ============================================================ */

function displayCurrentDate() {
  if (!dateElement) return;
  var today = new Date();
  var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateElement.textContent = today.toLocaleDateString('en-US', options);
}

function setGreeting() {
  if (!greetingElement) return;
  var hour = new Date().getHours();
  var greeting = 'Welcome';

  var profile = loadProfile();
  var studentName = profile ? profile.name : 'Student';

  if (hour < 12) {
    greeting = 'Good morning';
  } else if (hour < 17) {
    greeting = 'Good afternoon';
  } else {
    greeting = 'Good evening';
  }

  greetingElement.textContent = greeting + ', ' + studentName;
  updateHeaderAvatar(studentName);
  var roleMeta = document.getElementById('dashboardRoleMeta');
  if (roleMeta) {
    var goals = loadGoals();
    var goal = goals.length ? goals[goals.length - 1] : null;
    var targetRole = goal && goal.role;
    roleMeta.textContent = targetRole ? 'Target role: ' + targetRole + '  ·  Your preparation is saved in this browser.' : 'Set a career goal to personalize your preparation journey. Your data is saved in this browser.';
  }
}

function updateHeaderAvatar(name) {
  var avatar = document.querySelector('.profile-avatar');
  if (!avatar) return;

  var initials = 'S';
  if (name && name.trim() !== '' && name !== 'Student') {
    var parts = name.trim().split(/\s+/);
    initials = parts[0].charAt(0).toUpperCase();
    if (parts.length > 1) {
      initials += parts[parts.length - 1].charAt(0).toUpperCase();
    }
  }
  avatar.textContent = initials;
}

function showSection(sectionId) {
  pageSections.forEach(function (section) {
    section.classList.remove('active');
  });

  var targetSection = document.getElementById(sectionId);
  if (targetSection) {
    targetSection.classList.add('active');
  }

  navItems.forEach(function (item) {
    item.classList.remove('active');
  });

  var activeNav = document.querySelector('.nav-item[data-section="' + sectionId + '"]');
  if (activeNav) {
    activeNav.classList.add('active');
  }

  if (sectionId === 'dashboard') {
    refreshDashboard();
  }

  if (sectionId === 'skills') {
    renderSkillProgress();
  }

  
if (sectionId === 'readiness') {
  renderReadinessAssessment();
}


if (sectionId === 'analytics') {
  renderAnalyticsHistory();
}


if (sectionId === 'achievements') {
  renderAchievementsConsistency();
}

if (sectionId === 'skillGaps') {
  renderSkillGaps();
}

if (sectionId === 'recommendations') {
  renderRecommendations();
}

  closeSidebar();
}

function setupNavigation() {
  navItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var sectionId = item.getAttribute('data-section') || '';
      showSection(sectionId);
    });
  });
}

function setupProfileShortcut() {
  if (headerProfile) {
    headerProfile.addEventListener('click', function () {
      showSection('profile');
    });
  }
}

function openSidebar() {
  if (sidebar) sidebar.classList.add('open');
  showOverlay();
}

function closeSidebar() {
  if (sidebar) sidebar.classList.remove('open');
  hideOverlay();
}

function showOverlay() {
  var overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.addEventListener('click', closeSidebar);
    document.body.appendChild(overlay);
  }
  overlay.classList.add('show');
}

function hideOverlay() {
  var overlay = document.querySelector('.sidebar-overlay');
  if (overlay) {
    overlay.classList.remove('show');
  }
}

function setupMenuToggle() {
  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      if (sidebar && sidebar.classList.contains('open')) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
  }
}

/* ============================================================
   SECTION 3: LOCAL STORAGE HELPERS
   ============================================================ */

function loadProfile() {
  var data = localStorage.getItem('placementTrackerProfile');
  if (!data) return null;
  try {
    var parsed = JSON.parse(data);
    if (parsed && typeof parsed === 'object' && parsed.name) {
      return parsed;
    }
    return null;
  } catch (e) {
    return null;
  }
}

function saveProfileToStorage(profile) {
  localStorage.setItem('placementTrackerProfile', JSON.stringify(profile));
}

function loadGoals() {
  var data = localStorage.getItem('placementTrackerGoals');
  if (!data) return [];
  try {
    var parsed = JSON.parse(data);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (e) {
    return [];
  }
}

function saveGoalsToStorage(goals) {
  localStorage.setItem('placementTrackerGoals', JSON.stringify(goals));
}

function loadMilestones() {
  var data = localStorage.getItem('placementTrackerRoadmap');
  if (!data) return [];
  try {
    var parsed = JSON.parse(data);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (e) {
    return [];
  }
}

function saveMilestonesToStorage(milestones) {
  localStorage.setItem('placementTrackerRoadmap', JSON.stringify(milestones));
}

function loadTasks() {
  var data = localStorage.getItem('placementTrackerTasks');
  if (!data) return [];
  try {
    var parsed = JSON.parse(data);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (e) {
    return [];
  }
}

function saveTasksToStorage(tasks) {
  localStorage.setItem('placementTrackerTasks', JSON.stringify(tasks));
}

/* ============================================================
   SECTION 4: PROFILE MANAGEMENT
   ============================================================ */

var profileForm = document.getElementById('profileForm');
var profileFormContainer = document.getElementById('profileFormContainer');
var profileDisplay = document.getElementById('profileDisplay');
var profileMessage = document.getElementById('profileMessage');
var profileSaveBtn = document.getElementById('profileSaveBtn');
var profileCancelBtn = document.getElementById('profileCancelBtn');

function showProfileMessage(text, type) {
  if (!profileMessage) return;
  profileMessage.textContent = text;
  profileMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      if (profileMessage) profileMessage.className = 'form-message';
    }, 4000);
  }
}

function clearProfileErrors() {
  var errorFields = document.querySelectorAll('#profileForm .field-error');
  errorFields.forEach(function (span) {
    span.textContent = '';
  });

  var inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
  inputs.forEach(function (input) {
    input.classList.remove('input-error');
  });
}

function setFieldError(inputId, errorId, message) {
  var input = document.getElementById(inputId);
  var error = document.getElementById(errorId);
  if (input) input.classList.add('input-error');
  if (error) error.textContent = message;
}

function validateProfile() {
  clearProfileErrors();
  var isValid = true;

  var name = document.getElementById('profileName').value.trim();
  var institution = document.getElementById('profileInstitution').value.trim();
  var degree = document.getElementById('profileDegree').value.trim();
  var year = document.getElementById('profileYear').value;
  var cgpa = document.getElementById('profileCgpa').value.trim();
  var email = document.getElementById('profileEmail').value.trim();

  if (name === '') {
    setFieldError('profileName', 'errorProfileName', 'Name is required');
    isValid = false;
  }
  if (institution === '') {
    setFieldError('profileInstitution', 'errorProfileInstitution', 'Institution is required');
    isValid = false;
  }
  if (degree === '') {
    setFieldError('profileDegree', 'errorProfileDegree', 'Degree is required');
    isValid = false;
  }
  if (year === '') {
    setFieldError('profileYear', 'errorProfileYear', 'Please select your year');
    isValid = false;
  }
  if (cgpa === '') {
    setFieldError('profileCgpa', 'errorProfileCgpa', 'CGPA or percentage is required');
    isValid = false;
  }
  if (email === '') {
    setFieldError('profileEmail', 'errorProfileEmail', 'Email is required');
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('profileEmail', 'errorProfileEmail', 'Please enter a valid email address');
    isValid = false;
  }

  return isValid;
}

function isValidEmail(email) {
  var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

function getProfileFromForm() {
  return {
    name: document.getElementById('profileName').value.trim(),
    institution: document.getElementById('profileInstitution').value.trim(),
    degree: document.getElementById('profileDegree').value.trim(),
    year: document.getElementById('profileYear').value,
    cgpa: document.getElementById('profileCgpa').value.trim(),
    email: document.getElementById('profileEmail').value.trim(),
    skills: document.getElementById('profileSkills').value.trim(),
    interests: document.getElementById('profileInterests').value.trim()
  };
}

function fillProfileForm(profile) {
  document.getElementById('profileName').value = profile.name || '';
  document.getElementById('profileInstitution').value = profile.institution || '';
  document.getElementById('profileDegree').value = profile.degree || '';
  document.getElementById('profileYear').value = profile.year || '';
  document.getElementById('profileCgpa').value = profile.cgpa || '';
  document.getElementById('profileEmail').value = profile.email || '';
  document.getElementById('profileSkills').value = profile.skills || '';
  document.getElementById('profileInterests').value = profile.interests || '';
}

function renderProfileDisplay(profile) {
  if (!profileDisplay) return;

  if (!profile) {
    profileDisplay.classList.add('hidden');
    profileDisplay.innerHTML = '';
    return;
  }

  profileDisplay.classList.remove('hidden');
  profileDisplay.innerHTML =
    '<div class="profile-info-card">' +
      '<div class="profile-info-header">' +
        '<h3>' + escapeHtml(profile.name) + '</h3>' +
        '<button class="btn btn-edit" id="editProfileBtn">Edit Profile</button>' +
      '</div>' +
      '<div class="profile-info-grid">' +
        '<div class="profile-info-item"><span class="info-label">Institution</span><span class="info-value">' + escapeHtml(profile.institution) + '</span></div>' +
        '<div class="profile-info-item"><span class="info-label">Degree &amp; Branch</span><span class="info-value">' + escapeHtml(profile.degree) + '</span></div>' +
        '<div class="profile-info-item"><span class="info-label">Year of Study</span><span class="info-value">' + escapeHtml(profile.year) + '</span></div>' +
        '<div class="profile-info-item"><span class="info-label">CGPA / Percentage</span><span class="info-value">' + escapeHtml(profile.cgpa) + '</span></div>' +
        '<div class="profile-info-item full-width"><span class="info-label">Email</span><span class="info-value">' + escapeHtml(profile.email) + '</span></div>' +
        '<div class="profile-info-item full-width"><span class="info-label">Technical Skills</span><span class="info-value">' + escapeHtml(profile.skills || 'Not specified') + '</span></div>' +
        '<div class="profile-info-item full-width"><span class="info-label">Career Interests</span><span class="info-value">' + escapeHtml(profile.interests || 'Not specified') + '</span></div>' +
      '</div>' +
    '</div>';

  var editBtn = document.getElementById('editProfileBtn');
  if (editBtn) {
    editBtn.addEventListener('click', startProfileEdit);
  }
}

function startProfileEdit() {
  var profile = loadProfile();
  if (profile) {
    fillProfileForm(profile);
  }
  if (profileDisplay) profileDisplay.classList.add('hidden');
  if (profileFormContainer) profileFormContainer.style.display = 'block';
  if (profileSaveBtn) profileSaveBtn.textContent = 'Update Profile';
  if (profileCancelBtn) profileCancelBtn.style.display = 'inline-block';
}

function showProfileDisplay() {
  var profile = loadProfile();
  if (profile) {
    renderProfileDisplay(profile);
    if (profileFormContainer) profileFormContainer.style.display = 'none';
  } else {
    if (profileFormContainer) profileFormContainer.style.display = 'block';
    if (profileSaveBtn) profileSaveBtn.textContent = 'Save Profile';
    if (profileCancelBtn) profileCancelBtn.style.display = 'none';
  }
}

function handleProfileSubmit(event) {
  event.preventDefault();

  if (!validateProfile()) {
    showProfileMessage('Please fix the errors below before saving.', 'error');
    return;
  }

  var profile = getProfileFromForm();
  saveProfileToStorage(profile);
  setGreeting();
  showProfileDisplay();
  showProfileMessage('Profile saved successfully!', 'success');
}

function handleProfileCancel() {
  clearProfileErrors();
  showProfileDisplay();
  if (profileMessage) profileMessage.className = 'form-message';
}

function setupProfile() {
  if (profileForm) {
    profileForm.addEventListener('submit', handleProfileSubmit);
  }
  if (profileCancelBtn) {
    profileCancelBtn.addEventListener('click', handleProfileCancel);
  }
  showProfileDisplay();
}

/* ============================================================
   SECTION 5: CAREER GOALS MANAGEMENT
   ============================================================ */

var goalForm = document.getElementById('goalForm');
var goalSubmitBtn = document.getElementById('goalSubmitBtn');
var goalCancelBtn = document.getElementById('goalCancelBtn');
var goalFormTitle = document.getElementById('goalFormTitle');
var goalsList = document.getElementById('goalsList');
var goalsMessage = document.getElementById('goalsMessage');

function showGoalsMessage(text, type) {
  if (!goalsMessage) return;
  goalsMessage.textContent = text;
  goalsMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      if (goalsMessage) goalsMessage.className = 'form-message';
    }, 4000);
  }
}

function clearGoalErrors() {
  var errorFields = document.querySelectorAll('#goalForm .field-error');
  errorFields.forEach(function (span) {
    span.textContent = '';
  });

  var inputs = document.querySelectorAll('#goalForm input, #goalForm textarea');
  inputs.forEach(function (input) {
    input.classList.remove('input-error');
  });
}

function validateGoal() {
  clearGoalErrors();
  var isValid = true;

  var role = document.getElementById('goalRole').value.trim();
  var objectives = document.getElementById('goalObjectives').value.trim();
  var deadline = document.getElementById('goalDeadline').value;

  if (role === '') {
    setFieldError('goalRole', 'errorGoalRole', 'Target job role is required');
    isValid = false;
  }
  if (objectives === '') {
    setFieldError('goalObjectives', 'errorGoalObjectives', 'Preparation objectives are required');
    isValid = false;
  }
  if (deadline === '') {
    setFieldError('goalDeadline', 'errorGoalDeadline', 'Target completion date is required');
    isValid = false;
  } else {
    var selectedDate = new Date(deadline);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      setFieldError('goalDeadline', 'errorGoalDeadline', 'Date cannot be in the past');
      isValid = false;
    }
  }

  return isValid;
}

function formatDeadline(dateStr) {
  var date = new Date(dateStr);
  var options = { day: 'numeric', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function isOverdue(dateStr) {
  var deadline = new Date(dateStr);
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  return deadline < today;
}

function getGoalFromForm() {
  return {
    role: document.getElementById('goalRole').value.trim(),
    company: document.getElementById('goalCompany').value.trim(),
    objectives: document.getElementById('goalObjectives').value.trim(),
    deadline: document.getElementById('goalDeadline').value
  };
}

function fillGoalForm(goal) {
  document.getElementById('goalRole').value = goal.role || '';
  document.getElementById('goalCompany').value = goal.company || '';
  document.getElementById('goalObjectives').value = goal.objectives || '';
  document.getElementById('goalDeadline').value = goal.deadline || '';
}

function resetGoalForm() {
  if (goalForm) goalForm.reset();
  document.getElementById('goalEditId').value = '';
  if (goalFormTitle) goalFormTitle.textContent = 'Add New Career Goal';
  if (goalSubmitBtn) goalSubmitBtn.textContent = 'Add Goal';
  if (goalCancelBtn) goalCancelBtn.style.display = 'none';
  clearGoalErrors();
}

function renderGoals() {
  if (!goalsList) return;
  var goals = loadGoals();

  if (goals.length === 0) {
    goalsList.innerHTML = '<div class="empty-state">No career goals yet. Add your first goal above.</div>';
    return;
  }

  var html = '';
  goals.forEach(function (goal) {
    var overdueClass = isOverdue(goal.deadline) ? ' overdue' : '';
    var companyHtml = goal.company
      ? '<div class="goal-company">@ ' + escapeHtml(goal.company) + '</div>'
      : '';

    html +=
      '<div class="goal-card" data-id="' + goal.id + '">' +
        '<div class="goal-card-header">' +
          '<div>' +
            '<div class="goal-role">' + escapeHtml(goal.role) + '</div>' +
            companyHtml +
          '</div>' +
        '</div>' +
        '<div class="goal-objectives">' + escapeHtml(goal.objectives) + '</div>' +
        '<div class="goal-deadline' + overdueClass + '">Deadline: ' + formatDeadline(goal.deadline) + '</div>' +
        '<div class="goal-actions">' +
          '<button class="btn btn-edit" data-action="edit" data-id="' + goal.id + '">Edit</button>' +
          '<button class="btn btn-delete" data-action="delete" data-id="' + goal.id + '">Delete</button>' +
        '</div>' +
      '</div>';
  });

  goalsList.innerHTML = html;

  var editButtons = goalsList.querySelectorAll('[data-action="edit"]');
  editButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startGoalEdit(btn.getAttribute('data-id') || '');
    });
  });

  var deleteButtons = goalsList.querySelectorAll('[data-action="delete"]');
  deleteButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      deleteGoal(btn.getAttribute('data-id') || '');
    });
  });
}

function handleGoalSubmit(event) {
  event.preventDefault();

  if (!validateGoal()) {
    showGoalsMessage('Please fix the errors below.', 'error');
    return;
  }

  var goals = loadGoals();
  var formData = getGoalFromForm();
  var editId = document.getElementById('goalEditId').value;

  if (editId) {
    goals.forEach(function (goal) {
      if (goal.id === editId) {
        goal.role = formData.role;
        goal.company = formData.company;
        goal.objectives = formData.objectives;
        goal.deadline = formData.deadline;
      }
    });
    saveGoalsToStorage(goals);
    showGoalsMessage('Goal updated successfully!', 'success');
  } else {
    var newGoal = {
      id: 'goal_' + Date.now(),
      role: formData.role,
      company: formData.company,
      objectives: formData.objectives,
      deadline: formData.deadline
    };
    goals.push(newGoal);
    saveGoalsToStorage(goals);
    showGoalsMessage('Career goal added successfully!', 'success');
  }

  resetGoalForm();
  renderGoals();
}

function startGoalEdit(goalId) {
  var goals = loadGoals();
  var goal = null;
  goals.forEach(function (g) {
    if (g.id === goalId) goal = g;
  });

  if (!goal) return;

  fillGoalForm(goal);
  document.getElementById('goalEditId').value = goalId;
  if (goalFormTitle) goalFormTitle.textContent = 'Edit Career Goal';
  if (goalSubmitBtn) goalSubmitBtn.textContent = 'Update Goal';
  if (goalCancelBtn) goalCancelBtn.style.display = 'inline-block';

  if (goalFormTitle) goalFormTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteGoal(goalId) {
  var confirmed = confirm('Are you sure you want to delete this career goal? This cannot be undone.');
  if (!confirmed) return;

  var goals = loadGoals();
  var updatedGoals = goals.filter(function (g) {
    return g.id !== goalId;
  });
  saveGoalsToStorage(updatedGoals);

  if (document.getElementById('goalEditId').value === goalId) {
    resetGoalForm();
  }

  renderGoals();
  showGoalsMessage('Goal deleted.', 'success');
}

function handleGoalCancel() {
  resetGoalForm();
  clearGoalErrors();
  if (goalsMessage) goalsMessage.className = 'form-message';
}

function setupGoals() {
  if (goalForm) {
    goalForm.addEventListener('submit', handleGoalSubmit);
  }
  if (goalCancelBtn) {
    goalCancelBtn.addEventListener('click', handleGoalCancel);
  }
  renderGoals();
}

/* ============================================================
   SECTION 6: ROADMAP / MILESTONE MANAGEMENT
   ============================================================ */

var milestoneForm = document.getElementById('milestoneForm');
var milestoneSubmitBtn = document.getElementById('milestoneSubmitBtn');
var milestoneCancelBtn = document.getElementById('milestoneCancelBtn');
var milestoneFormTitle = document.getElementById('milestoneFormTitle');
var milestoneList = document.getElementById('milestoneList');
var roadmapMessage = document.getElementById('roadmapMessage');

function showRoadmapMessage(text, type) {
  if (!roadmapMessage) return;
  roadmapMessage.textContent = text;
  roadmapMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      if (roadmapMessage) roadmapMessage.className = 'form-message';
    }, 4000);
  }
}

function clearMilestoneErrors() {
  var errorFields = document.querySelectorAll('#milestoneForm .field-error');
  errorFields.forEach(function (span) {
    span.textContent = '';
  });
  var inputs = document.querySelectorAll('#milestoneForm input, #milestoneForm select, #milestoneForm textarea');
  inputs.forEach(function (input) {
    input.classList.remove('input-error');
  });
}

function validateMilestone() {
  clearMilestoneErrors();
  var isValid = true;

  var title = document.getElementById('milestoneTitle').value.trim();
  var category = document.getElementById('milestoneCategory').value;
  var targetDate = document.getElementById('milestoneTargetDate').value;

  if (title === '') {
    setFieldError('milestoneTitle', 'errorMilestoneTitle', 'Milestone title is required');
    isValid = false;
  }
  if (category === '') {
    setFieldError('milestoneCategory', 'errorMilestoneCategory', 'Please select a category');
    isValid = false;
  }
  if (targetDate === '') {
    setFieldError('milestoneTargetDate', 'errorMilestoneTargetDate', 'Target date is required');
    isValid = false;
  } else {
    var selectedDate = new Date(targetDate);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      setFieldError('milestoneTargetDate', 'errorMilestoneTargetDate', 'Date cannot be in the past');
      isValid = false;
    }
  }

  return isValid;
}

function statusToClass(status) {
  if (status === 'In Progress') return 'status-in-progress';
  if (status === 'Completed') return 'status-completed';
  return 'status-not-started';
}

function renderMilestones() {
  if (!milestoneList) return;
  var milestones = loadMilestones();

  if (milestones.length === 0) {
    milestoneList.innerHTML = '<div class="empty-state">No milestones yet. Add your first milestone above.</div>';
    return;
  }

  var categories = {};
  var categoryOrder = ['DSA', 'Web Development', 'Programming Languages', 'Core CS Subjects', 'Projects', 'Aptitude'];

  milestones.forEach(function (m) {
    if (!categories[m.category]) {
      categories[m.category] = [];
    }
    categories[m.category].push(m);
  });

  var html = '';
  categoryOrder.forEach(function (cat) {
    if (!categories[cat]) return;

    html += '<div class="milestone-category-group">';
    html += '<div class="milestone-category-header">' + escapeHtml(cat) + ' (' + categories[cat].length + ')</div>';

    categories[cat].forEach(function (m) {
      var overdueClass = isOverdue(m.targetDate) && m.status !== 'Completed' ? ' overdue' : '';
      var cardClass = statusToClass(m.status);

      html +=
        '<div class="milestone-card ' + cardClass + '" data-id="' + m.id + '">' +
          '<div class="milestone-card-header">' +
            '<div class="milestone-title">' + escapeHtml(m.title) + '</div>' +
            '<span class="status-badge ' + statusToClass(m.status) + '">' + escapeHtml(m.status) + '</span>' +
          '</div>' +
          (m.description ? '<div class="milestone-description">' + escapeHtml(m.description) + '</div>' : '') +
          '<div class="milestone-meta">' +
            '<span class="milestone-date-badge' + overdueClass + '">Target: ' + formatDeadline(m.targetDate) + '</span>' +
          '</div>' +
          '<div class="milestone-actions">' +
            '<button class="btn btn-edit" data-action="edit-milestone" data-id="' + m.id + '">Edit</button>' +
            '<button class="btn btn-delete" data-action="delete-milestone" data-id="' + m.id + '">Delete</button>' +
          '</div>' +
        '</div>';
    });

    html += '</div>';
  });

  milestoneList.innerHTML = html;

  var editButtons = milestoneList.querySelectorAll('[data-action="edit-milestone"]');
  editButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startMilestoneEdit(btn.getAttribute('data-id') || '');
    });
  });

  var deleteButtons = milestoneList.querySelectorAll('[data-action="delete-milestone"]');
  deleteButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      deleteMilestone(btn.getAttribute('data-id') || '');
    });
  });
}

function getMilestoneFromForm() {
  return {
    title: document.getElementById('milestoneTitle').value.trim(),
    category: document.getElementById('milestoneCategory').value,
    description: document.getElementById('milestoneDescription').value.trim(),
    targetDate: document.getElementById('milestoneTargetDate').value,
    status: document.getElementById('milestoneStatus').value
  };
}

function fillMilestoneForm(m) {
  document.getElementById('milestoneTitle').value = m.title || '';
  document.getElementById('milestoneCategory').value = m.category || '';
  document.getElementById('milestoneDescription').value = m.description || '';
  document.getElementById('milestoneTargetDate').value = m.targetDate || '';
  document.getElementById('milestoneStatus').value = m.status || 'Not Started';
}

function resetMilestoneForm() {
  if (milestoneForm) milestoneForm.reset();
  document.getElementById('milestoneEditId').value = '';
  document.getElementById('milestoneStatus').value = 'Not Started';
  if (milestoneFormTitle) milestoneFormTitle.textContent = 'Add New Milestone';
  if (milestoneSubmitBtn) milestoneSubmitBtn.textContent = 'Add Milestone';
  if (milestoneCancelBtn) milestoneCancelBtn.style.display = 'none';
  clearMilestoneErrors();
}

function handleMilestoneSubmit(event) {
  event.preventDefault();

  if (!validateMilestone()) {
    showRoadmapMessage('Please fix the errors below.', 'error');
    return;
  }

  var milestones = loadMilestones();
  var formData = getMilestoneFromForm();
  var editId = document.getElementById('milestoneEditId').value;

  if (editId) {
    milestones.forEach(function (m) {
      if (m.id === editId) {
        m.title = formData.title;
        m.category = formData.category;
        m.description = formData.description;
        m.targetDate = formData.targetDate;
        m.status = formData.status;
      }
    });
    saveMilestonesToStorage(milestones);
    showRoadmapMessage('Milestone updated successfully!', 'success');
  } else {
    var newMilestone = {
      id: 'milestone_' + Date.now(),
      title: formData.title,
      category: formData.category,
      description: formData.description,
      targetDate: formData.targetDate,
      status: formData.status
    };
    milestones.push(newMilestone);
    saveMilestonesToStorage(milestones);
    showRoadmapMessage('Milestone added successfully!', 'success');
  }

  resetMilestoneForm();
  renderMilestones();
  refreshMilestoneDropdown();
  refreshDashboard();
}

function startMilestoneEdit(milestoneId) {
  var milestones = loadMilestones();
  var milestone = null;
  milestones.forEach(function (m) {
    if (m.id === milestoneId) milestone = m;
  });

  if (!milestone) return;

  fillMilestoneForm(milestone);
  document.getElementById('milestoneEditId').value = milestoneId;
  if (milestoneFormTitle) milestoneFormTitle.textContent = 'Edit Milestone';
  if (milestoneSubmitBtn) milestoneSubmitBtn.textContent = 'Update Milestone';
  if (milestoneCancelBtn) milestoneCancelBtn.style.display = 'inline-block';
  if (milestoneFormTitle) milestoneFormTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteMilestone(milestoneId) {
  var confirmed = confirm('Are you sure you want to delete this milestone? This cannot be undone.');
  if (!confirmed) return;

  var milestones = loadMilestones();
  var updatedMilestones = milestones.filter(function (m) {
    return m.id !== milestoneId;
  });
  saveMilestonesToStorage(updatedMilestones);

  var tasks = loadTasks();
  var tasksChanged = false;
  tasks.forEach(function (t) {
    if (t.milestoneId === milestoneId) {
      t.milestoneId = '';
      tasksChanged = true;
    }
  });
  if (tasksChanged) {
    saveTasksToStorage(tasks);
    renderTasks();
  }

  if (document.getElementById('milestoneEditId').value === milestoneId) {
    resetMilestoneForm();
  }

  renderMilestones();
  refreshMilestoneDropdown();
  refreshDashboard();
  showRoadmapMessage('Milestone deleted.', 'success');
}

function handleMilestoneCancel() {
  resetMilestoneForm();
  if (roadmapMessage) roadmapMessage.className = 'form-message';
}

function refreshMilestoneDropdown() {
  var dropdown = document.getElementById('taskMilestone');
  if (!dropdown) return;

  var currentSelection = dropdown.value;
  var milestones = loadMilestones();

  var html = '<option value="">None</option>';
  milestones.forEach(function (m) {
    html += '<option value="' + m.id + '">' + escapeHtml(m.title) + ' (' + escapeHtml(m.category) + ')</option>';
  });
  dropdown.innerHTML = html;

  if (currentSelection) {
    dropdown.value = currentSelection;
  }
}

function setupRoadmap() {
  if (milestoneForm) {
    milestoneForm.addEventListener('submit', handleMilestoneSubmit);
  }
  if (milestoneCancelBtn) {
    milestoneCancelBtn.addEventListener('click', handleMilestoneCancel);
  }
  renderMilestones();
}

/* ============================================================
   SECTION 7: TASK MANAGEMENT
   ============================================================ */

var taskForm = document.getElementById('taskForm');
var taskSubmitBtn = document.getElementById('taskSubmitBtn');
var taskCancelBtn = document.getElementById('taskCancelBtn');
var taskFormTitle = document.getElementById('taskFormTitle');
var taskList = document.getElementById('taskList');
var taskMessage = document.getElementById('taskMessage');
var taskListTitle = document.getElementById('taskListTitle');

function showTaskMessage(text, type) {
  if (!taskMessage) return;
  taskMessage.textContent = text;
  taskMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      if (taskMessage) taskMessage.className = 'form-message';
    }, 4000);
  }
}

function clearTaskErrors() {
  var errorFields = document.querySelectorAll('#taskForm .field-error');
  errorFields.forEach(function (span) {
    span.textContent = '';
  });
  var inputs = document.querySelectorAll('#taskForm input, #taskForm select, #taskForm textarea');
  inputs.forEach(function (input) {
    input.classList.remove('input-error');
  });
}

function validateTask() {
  clearTaskErrors();
  var isValid = true;

  var title = document.getElementById('taskTitle').value.trim();
  var category = document.getElementById('taskCategory').value;
  var dueDate = document.getElementById('taskDueDate').value;

  if (title === '') {
    setFieldError('taskTitle', 'errorTaskTitle', 'Task title is required');
    isValid = false;
  }
  if (category === '') {
    setFieldError('taskCategory', 'errorTaskCategory', 'Please select a category');
    isValid = false;
  }
  if (dueDate === '') {
    setFieldError('taskDueDate', 'errorTaskDueDate', 'Due date is required');
    isValid = false;
  } else {
    var selectedDate = new Date(dueDate);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      setFieldError('taskDueDate', 'errorTaskDueDate', 'Date cannot be in the past');
      isValid = false;
    }
  }

  return isValid;
}

function priorityToClass(priority) {
  if (priority === 'High') return 'priority-high';
  if (priority === 'Medium') return 'priority-medium';
  return 'priority-low';
}

function taskStatusToClass(status) {
  if (status === 'In Progress') return 'status-in-progress';
  if (status === 'Completed') return 'status-completed';
  return 'status-pending';
}

function getTaskFromForm() {
  return {
    title: document.getElementById('taskTitle').value.trim(),
    category: document.getElementById('taskCategory').value,
    description: document.getElementById('taskDescription').value.trim(),
    dueDate: document.getElementById('taskDueDate').value,
    priority: document.getElementById('taskPriority').value,
    status: document.getElementById('taskStatus').value,
    milestoneId: document.getElementById('taskMilestone').value
  };
}

function fillTaskForm(t) {
  document.getElementById('taskTitle').value = t.title || '';
  document.getElementById('taskCategory').value = t.category || '';
  document.getElementById('taskDescription').value = t.description || '';
  document.getElementById('taskDueDate').value = t.dueDate || '';
  document.getElementById('taskPriority').value = t.priority || 'Low';
  document.getElementById('taskStatus').value = t.status || 'Pending';
  document.getElementById('taskMilestone').value = t.milestoneId || '';
}

function resetTaskForm() {
  if (taskForm) taskForm.reset();
  document.getElementById('taskEditId').value = '';
  document.getElementById('taskPriority').value = 'Low';
  document.getElementById('taskStatus').value = 'Pending';
  document.getElementById('taskMilestone').value = '';
  if (taskFormTitle) taskFormTitle.textContent = 'Add New Task';
  if (taskSubmitBtn) taskSubmitBtn.textContent = 'Add Task';
  if (taskCancelBtn) taskCancelBtn.style.display = 'none';
  clearTaskErrors();
}

function getActiveFilters() {
  return {
    category: document.getElementById('filterCategory').value,
    priority: document.getElementById('filterPriority').value,
    status: document.getElementById('filterStatus').value,
     search: document.getElementById('taskSearch').value.trim().toLowerCase()
  };
}

function filterTasks(tasks) {
  var filters = getActiveFilters();

  return tasks.filter(function (t) {
    if (filters.category && t.category !== filters.category) return false;
    if (filters.priority && t.priority !== filters.priority) return false;
    if (filters.status && t.status !== filters.status) return false;

    if (filters.search &&
        !(t.title || '').toLowerCase().includes(filters.search)) {
      return false;
    }

    return true;
  });
}

function getMilestoneTitleById(milestoneId) {
  if (!milestoneId) return '';
  var milestones = loadMilestones();
  var title = '';
  milestones.forEach(function (m) {
    if (m.id === milestoneId) title = m.title;
  });
  return title;
}

function renderTasks() {
  if (!taskList || !taskListTitle) return;
  var allTasks = loadTasks();
  var filteredTasks = filterTasks(allTasks);

  if (allTasks.length === 0) {
    taskListTitle.textContent = 'Your Tasks';
    taskList.innerHTML = '<div class="empty-state">No tasks yet. Add your first task above.</div>';
    return;
  }

  var filterText = '';
  var filters = getActiveFilters();
  var hasFilters = filters.category || filters.priority || filters.status;
  if (hasFilters) {
    filterText = ' (' + filteredTasks.length + ' of ' + allTasks.length + ')';
  }
  taskListTitle.textContent = 'Your Tasks' + filterText;

  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<div class="empty-state">No tasks match the selected filters.</div>';
    return;
  }

  var html = '';
  filteredTasks.forEach(function (t) {
    var overdueClass = isOverdue(t.dueDate) && t.status !== 'Completed' ? ' overdue' : '';
    var completedClass = t.status === 'Completed' ? ' completed' : '';
    var priorityClass = priorityToClass(t.priority);

    var milestoneHtml = '';
    if (t.milestoneId) {
      var milestoneTitle = getMilestoneTitleById(t.milestoneId);
      if (milestoneTitle) {
        milestoneHtml = '<span class="task-milestone-link">Milestone: ' + escapeHtml(milestoneTitle) + '</span>';
      }
    }

    var completeBtn = t.status !== 'Completed'
      ? '<button class="btn btn-complete" data-action="complete-task" data-id="' + t.id + '">Mark Complete</button>'
      : '';

    html +=
      '<div class="task-card ' + priorityClass + completedClass + '" data-id="' + t.id + '">' +
        '<div class="task-card-header">' +
          '<div class="task-title">' + escapeHtml(t.title) + '</div>' +
          '<span class="priority-badge ' + priorityClass + '">' + escapeHtml(t.priority) + '</span>' +
        '</div>' +
        (t.description ? '<div class="task-description">' + escapeHtml(t.description) + '</div>' : '') +
        '<div class="task-meta">' +
          '<span class="status-badge ' + taskStatusToClass(t.status) + '">' + escapeHtml(t.status) + '</span>' +
          '<span class="task-date-badge' + overdueClass + '">Due: ' + formatDeadline(t.dueDate) + '</span>' +
          milestoneHtml +
        '</div>' +
        '<div class="task-actions">' +
          completeBtn +
          '<button class="btn btn-edit" data-action="edit-task" data-id="' + t.id + '">Edit</button>' +
          '<button class="btn btn-delete" data-action="delete-task" data-id="' + t.id + '">Delete</button>' +
        '</div>' +
      '</div>';
  });

  taskList.innerHTML = html;

  var completeButtons = taskList.querySelectorAll('[data-action="complete-task"]');
  completeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      completeTask(btn.getAttribute('data-id') || '');
    });
  });

  var editButtons = taskList.querySelectorAll('[data-action="edit-task"]');
  editButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startTaskEdit(btn.getAttribute('data-id') || '');
    });
  });

  var deleteButtons = taskList.querySelectorAll('[data-action="delete-task"]');
  deleteButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      deleteTask(btn.getAttribute('data-id') || '');
    });
  });
}

function handleTaskSubmit(event) {
  event.preventDefault();

  if (!validateTask()) {
    showTaskMessage('Please fix the errors below.', 'error');
    return;
  }

  var tasks = loadTasks();
  var formData = getTaskFromForm();
  var editId = document.getElementById('taskEditId').value;

  if (editId) {
    tasks.forEach(function (t) {
      if (t.id === editId) {
        t.title = formData.title;
        t.category = formData.category;
        t.description = formData.description;
        t.dueDate = formData.dueDate;
        t.priority = formData.priority;
        t.status = formData.status;
        t.milestoneId = formData.milestoneId;
      }
    });
    saveTasksToStorage(tasks);
    showTaskMessage('Task updated successfully!', 'success');
  } else {
    var newTask = {
      id: 'task_' + Date.now(),
      title: formData.title,
      category: formData.category,
      description: formData.description,
      dueDate: formData.dueDate,
      priority: formData.priority,
      status: formData.status,
      milestoneId: formData.milestoneId
    };
    tasks.push(newTask);
    saveTasksToStorage(tasks);
    showTaskMessage('Task added successfully!', 'success');
  }

  resetTaskForm();
  renderTasks();
  refreshDashboard();
  renderSkillProgress();
}

function startTaskEdit(taskId) {
  var tasks = loadTasks();
  var task = null;
  tasks.forEach(function (t) {
    if (t.id === taskId) task = t;
  });

  if (!task) return;

  fillTaskForm(task);
  document.getElementById('taskEditId').value = taskId;
  if (taskFormTitle) taskFormTitle.textContent = 'Edit Task';
  if (taskSubmitBtn) taskSubmitBtn.textContent = 'Update Task';
  if (taskCancelBtn) taskCancelBtn.style.display = 'inline-block';
  if (taskFormTitle) taskFormTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function completeTask(taskId) {
  var tasks = loadTasks();
  tasks.forEach(function (t) {
    if (t.id === taskId) {
      t.status = 'Completed';
    }
  });
  saveTasksToStorage(tasks);

  saveActivityDate(getLocalDateString(new Date()));
  renderAchievementsConsistency();

  renderTasks();
  refreshDashboard();
  renderSkillProgress();
  showTaskMessage('Task marked as completed!', 'success');
}

function deleteTask(taskId) {
  var confirmed = confirm('Are you sure you want to delete this task? This cannot be undone.');
  if (!confirmed) return;

  var tasks = loadTasks();
  var updatedTasks = tasks.filter(function (t) {
    return t.id !== taskId;
  });
  saveTasksToStorage(updatedTasks);

  if (document.getElementById('taskEditId').value === taskId) {
    resetTaskForm();
  }

  renderTasks();
  refreshDashboard();
  renderSkillProgress();
  showTaskMessage('Task deleted.', 'success');
}

function handleTaskCancel() {
  resetTaskForm();
  if (taskMessage) taskMessage.className = 'form-message';
}

function clearFilters() {
  document.getElementById('filterCategory').value = '';
  document.getElementById('filterPriority').value = '';
  document.getElementById('filterStatus').value = '';
   document.getElementById('taskSearch').value = '';
  renderTasks();
}

function setupTasks() {
  if (taskForm) {
    taskForm.addEventListener('submit', handleTaskSubmit);
  }
  if (taskCancelBtn) {
    taskCancelBtn.addEventListener('click', handleTaskCancel);
  }

  var clearFiltersBtn = document.getElementById('clearFiltersBtn');
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', clearFilters);
  }

  var filterIds = ['filterCategory', 'filterPriority', 'filterStatus'];
  filterIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', renderTasks);
    }
  });

var taskSearch = document.getElementById('taskSearch');

if (taskSearch) {
  taskSearch.addEventListener('input', renderTasks);
}

var exportDataBtn = document.getElementById('exportDataBtn');

if (exportDataBtn) {
  exportDataBtn.addEventListener('click', exportProjectData);
}

  refreshMilestoneDropdown();
  renderTasks();
}

/* ============================================================
   SECTION 8: DASHBOARD CALCULATIONS & PROGRESS TRACKING
   ============================================================ */

function calculateTaskStats() {
  var tasks = loadTasks();
  var stats = {
    total: tasks.length,
    completed: 0,
    pending: 0,
    inProgress: 0
  };

  tasks.forEach(function (t) {
    if (t.status === 'Completed') {
      stats.completed++;
    } else if (t.status === 'In Progress') {
      stats.inProgress++;
    } else {
      stats.pending++;
    }
  });

  return stats;
}

function calculateMilestoneStats() {
  var milestones = loadMilestones();
  var stats = {
    total: milestones.length,
    completed: 0
  };

  milestones.forEach(function (m) {
    if (m.status === 'Completed') {
      stats.completed++;
    }
  });

  return stats;
}

function calculateOverallProgress() {
  var taskStats = calculateTaskStats();
  var milestoneStats = calculateMilestoneStats();

  var taskPct = null;
  if (taskStats.total > 0) {
    taskPct = (taskStats.completed / taskStats.total) * 100;
  }

  var milestonePct = null;
  if (milestoneStats.total > 0) {
    milestonePct = (milestoneStats.completed / milestoneStats.total) * 100;
  }

  if (taskPct === null && milestonePct === null) {
    return 0;
  }

  if (taskPct === null) {
    return Math.round(milestonePct);
  }

  if (milestonePct === null) {
    return Math.round(taskPct);
  }

  return Math.round((taskPct + milestonePct) / 2);
}

function updateDashboard() {
  var taskStats = calculateTaskStats();
  var overallPct = calculateOverallProgress();

  var totalEl = document.getElementById('totalTasksValue');
  if (totalEl) totalEl.textContent = String(taskStats.total);

  var completedEl = document.getElementById('completedTasksValue');
  if (completedEl) completedEl.textContent = String(taskStats.completed);

  var pendingEl = document.getElementById('pendingTasksValue');
  if (pendingEl) pendingEl.textContent = String(taskStats.pending);

  var inprogressEl = document.getElementById('inprogressTasksValue');
  if (inprogressEl) inprogressEl.textContent = String(taskStats.inProgress);

  var overallValueEl = document.getElementById('overallProgressValue');
  if (overallValueEl) overallValueEl.textContent = overallPct + '%';

  var overallBarEl = document.getElementById('overallProgressBar');
  if (overallBarEl) overallBarEl.style.width = overallPct + '%';

  renderDashboardSkillProgress();
  renderUpcomingMilestones();
  renderRecentActivities();
  renderRecommendedNextSteps();
  renderReadinessAssessment();
}

function refreshDashboard() {
  updateDashboard();
}

/* ============================================================
   SECTION 9: SKILL PROGRESS TRACKING (Part 5)
   ============================================================ */

/* The six task categories used throughout the application */
var SKILL_CATEGORIES = ['DSA', 'Web Development', 'Programming Languages', 'Core CS Subjects', 'Projects', 'Aptitude'];

/* Skill category icons for visual flair */
var SKILL_CATEGORY_ICONS = {
  'DSA': '&#9650;',
  'Web Development': '&#9656;',
  'Programming Languages': '&#9675;',
  'Core CS Subjects': '&#9733;',
  'Projects': '&#9632;',
  'Aptitude': '&#9678;'
};

/* Calculate per-category task statistics.
   Returns an array of objects, one per category, with:
   - name: category name
   - completed: number of completed tasks
   - total: total number of tasks
   - percentage: completion percentage (0-100, rounded) */
function calculateSkillStats() {
  var tasks = loadTasks();

  return SKILL_CATEGORIES.map(function (cat) {
    var catTasks = tasks.filter(function (t) {
      return t.category === cat;
    });
    var total = catTasks.length;
    var completed = catTasks.filter(function (t) {
      return t.status === 'Completed';
    }).length;
    var percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      name: cat,
      completed: completed,
      total: total,
      percentage: percentage
    };
  });
}

/* Render the full Skills & Progress page:
   - Summary cards (total categories, active categories, total completed)
   - Per-category progress bars with labels and counts */
function renderSkillProgress() {
  var skillProgressList = document.getElementById('skillProgressList');
  if (!skillProgressList) return;

  var stats = calculateSkillStats();

  /* Update the three summary cards */
  var totalCategories = stats.length;
  var activeCategories = stats.filter(function (s) {
    return s.total > 0;
  }).length;
  var totalCompleted = stats.reduce(function (sum, s) {
    return sum + s.completed;
  }, 0);

  var totalCategoriesEl = document.getElementById('skillTotalCategories');
  if (totalCategoriesEl) totalCategoriesEl.textContent = String(totalCategories);

  var activeCategoriesEl = document.getElementById('skillActiveCategories');
  if (activeCategoriesEl) activeCategoriesEl.textContent = String(activeCategories);

  var totalCompletedEl = document.getElementById('skillTotalCompleted');
  if (totalCompletedEl) totalCompletedEl.textContent = String(totalCompleted);

  /* Render per-category progress bars */
  var html = '';
  stats.forEach(function (stat) {
    var hasTasks = stat.total > 0;
    var barWidth = stat.percentage;
    var icon = SKILL_CATEGORY_ICONS[stat.name] || '&#9650;';
    var noteText = hasTasks
      ? stat.completed + ' of ' + stat.total + ' tasks completed'
      : 'No tasks yet';

    html +=
      '<div class="skill-progress-item" data-category="' + escapeHtml(stat.name) + '">' +
        '<div class="skill-progress-header">' +
          '<div class="skill-progress-name">' +
            '<span class="skill-progress-icon">' + icon + '</span>' +
            '<span>' + escapeHtml(stat.name) + '</span>' +
          '</div>' +
          '<span class="skill-progress-pct">' + stat.percentage + '%</span>' +
        '</div>' +
        '<div class="skill-bar" role="progressbar" aria-valuenow="' + stat.percentage + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(stat.name) + ' progress">' +
          '<div class="skill-bar-fill" style="width: ' + barWidth + '%"></div>' +
        '</div>' +
        '<div class="skill-progress-note">' + escapeHtml(noteText) + '</div>' +
      '</div>';
  });

  skillProgressList.innerHTML = html;

}


/* Stage 13: Readiness Score History */

function loadReadinessScoreHistory() {
  try {
    var saved = localStorage.getItem('placementTrackerReadinessHistory');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveReadinessScore(score, level) {
  var history = loadReadinessScoreHistory();
  var lastEntry = history.length > 0
    ? history[history.length - 1]
    : null;

  // Avoid duplicate entries when the score has not changed.
  if (lastEntry && lastEntry.score === score) {
    return;
  }

  history.push({
    date: getLocalDateString(new Date()),
    timestamp: new Date().toISOString(),
    score: score,
    level: level
  });

  // Keep the latest 100 score changes.
  history = history.slice(-100);

  localStorage.setItem(
    'placementTrackerReadinessHistory',
    JSON.stringify(history)
  );
}

/* Part 7: Placement Readiness Assessment */
function renderReadinessAssessment() {
  var stats = calculateSkillStats();

  var tasks = loadTasks();
  var totalTasks = tasks.length;
  var completedTasks = tasks.filter(function (task) {
    return task.status === 'Completed';
  }).length;

  var score = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  var level = 'Beginner';

  if (score >= 80) {
    level = 'Interview-Ready';
  } else if (score >= 60) {
    level = 'Advanced';
  } else if (score >= 40) {
    level = 'Intermediate';
  }
  saveReadinessScore(score, level);

  /* Update the readiness assessment page */
  var scoreEl = document.getElementById('assessmentReadinessScore');
  var levelEl = document.getElementById('assessmentReadinessLevel');

  if (scoreEl) scoreEl.textContent = score + '%';
  if (levelEl) levelEl.textContent = level;

  /* Update the dashboard readiness card */
  var dashboardScore = document.getElementById('readinessScoreValue');
  var dashboardBar = document.getElementById('readinessScoreBar');

  if (dashboardScore) dashboardScore.textContent = score + '%';
  if (dashboardBar) dashboardBar.style.width = score + '%';

  /* Show progress for each preparation category */
  var breakdown = document.getElementById('readinessCategoryBreakdown');

  if (breakdown) {
    var html = '';

    stats.forEach(function (stat) {
      html +=
        '<div class="skill-progress-item">' +
          '<div class="skill-progress-header">' +
            '<span class="skill-progress-name">' +
              escapeHtml(stat.name) +
            '</span>' +
            '<span class="skill-progress-pct">' +
              stat.percentage + '% (' +
              stat.completed + '/' + stat.total + ')' +
            '</span>' +
          '</div>' +
          '<div class="skill-bar" role="progressbar" ' +
            'aria-valuenow="' + stat.percentage + '" ' +
            'aria-valuemin="0" aria-valuemax="100">' +
            '<div class="skill-bar-fill" style="width:' +
              stat.percentage + '%"></div>' +
          '</div>' +
        '</div>';
    });

    breakdown.innerHTML = html;
  }

  /* Recommend the next areas to work on */
  var recommendationsEl = document.getElementById(
    'readinessRecommendations'
  );

  if (recommendationsEl) {
    var recommendations = [];

    stats.forEach(function (stat) {
      if (stat.total === 0) {
        recommendations.push(
          'Add preparation tasks for ' + stat.name + ' to start tracking it.'
        );
      } else if (stat.percentage < 100) {
        recommendations.push(
          'Continue ' + stat.name + ': ' +
          stat.completed + ' of ' + stat.total +
          ' tasks completed.'
        );
      }
    });

    if (recommendations.length === 0) {
      recommendations.push(
        'All tracked tasks are complete! Add new goals to continue improving.'
      );
    }

    recommendationsEl.innerHTML =
      '<ul class="recommendation-list">' +
      recommendations.slice(0, 5).map(function (item) {
        return '<li><span class="rec-text">' +
          escapeHtml(item) +
          '</span></li>';
      }).join('') +
      '</ul>';
  }
}


/* Stage 12: Historical Progress Tracking */

function loadProgressHistory() {
  try {
    var saved = localStorage.getItem('placementTrackerProgressHistory');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveDailyProgressSnapshot() {
  var tasks = loadTasks();
  var milestones = loadMilestones();

  var completedTasks = tasks.filter(function (task) {
    return task.status === 'Completed';
  }).length;

  var completedMilestones = milestones.filter(function (milestone) {
    return milestone.status === 'Completed';
  }).length;

  var completionRate = tasks.length > 0
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  var today = getLocalDateString(new Date());
  var history = loadProgressHistory();

  var snapshot = {
    date: today,
    totalTasks: tasks.length,
    completedTasks: completedTasks,
    completionRate: completionRate,
    totalMilestones: milestones.length,
    completedMilestones: completedMilestones,
    readinessScore: completionRate
  };

  var existingIndex = history.findIndex(function (item) {
    return item.date === today;
  });

  if (existingIndex >= 0) {
    history[existingIndex] = snapshot;
  } else {
    history.push(snapshot);
  }

  history.sort(function (a, b) {
    return a.date.localeCompare(b.date);
  });

  // Keep the most recent 90 daily snapshots.
  history = history.slice(-90);

  localStorage.setItem(
    'placementTrackerProgressHistory',
    JSON.stringify(history)
  );
}


/* Part 8: Analytics and History */
function renderAnalyticsHistory() {
  saveDailyProgressSnapshot();
  var tasks = loadTasks();
  var milestones = loadMilestones();
  var stats = calculateSkillStats();

  var completedTasks = tasks.filter(function (task) {
    return task.status === 'Completed';
  });

  var completedMilestones = milestones.filter(function (milestone) {
    return milestone.status === 'Completed';
  });

  var completionRate = tasks.length > 0
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;

  /* Update summary cards */
  var totalEl = document.getElementById('analyticsTotalTasks');
  var completedEl = document.getElementById('analyticsCompletedTasks');
  var rateEl = document.getElementById('analyticsCompletionRate');
  var milestoneEl = document.getElementById('analyticsCompletedMilestones');

  if (totalEl) totalEl.textContent = tasks.length;
  if (completedEl) completedEl.textContent = completedTasks.length;
  if (rateEl) rateEl.textContent = completionRate + '%';
  if (milestoneEl) {
    milestoneEl.textContent = completedMilestones.length;
  }

  /* Display progress by category */
  var categoryEl = document.getElementById('analyticsCategoryProgress');

  if (categoryEl) {
    var categoryHtml = '';

    stats.forEach(function (stat) {
      categoryHtml +=
        '<div class="skill-progress-item">' +
          '<div class="skill-progress-header">' +
            '<span class="skill-progress-name">' +
              escapeHtml(stat.name) +
            '</span>' +
            '<span class="skill-progress-pct">' +
              stat.percentage + '% (' +
              stat.completed + '/' + stat.total + ')' +
            '</span>' +
          '</div>' +
          '<div class="skill-bar" role="progressbar" ' +
            'aria-valuenow="' + stat.percentage + '" ' +
            'aria-valuemin="0" aria-valuemax="100">' +
            '<div class="skill-bar-fill" style="width:' +
              stat.percentage + '%"></div>' +
          '</div>' +
        '</div>';
    });

    categoryEl.innerHTML = categoryHtml;
  }

  /* Show completed tasks as available activity records */
  var historyEl = document.getElementById('analyticsActivityHistory');

  if (historyEl) {
    if (completedTasks.length === 0) {
      historyEl.innerHTML =
        '<p>No completed tasks yet. Complete a task to see it here.</p>';
    } else {
      var historyHtml = '<ul class="activity-list">';

      completedTasks.slice(-10).reverse().forEach(function (task) {
        historyHtml +=
          '<li>' +
            '<span class="activity-dot"></span>' +
            '<span class="activity-text">Completed: ' +
              escapeHtml(task.title) +
            '</span>' +
          '</li>';
      });

      historyHtml += '</ul>';
      historyEl.innerHTML = historyHtml;
    }
  }

  /* Show useful insights from current data */
  var insightsEl = document.getElementById('analyticsInsights');

  if (insightsEl) {
    var insights = [];

    insights.push(
      'You have completed ' + completedTasks.length +
      ' out of ' + tasks.length + ' tasks.'
    );

    var activeCategories = stats.filter(function (stat) {
      return stat.total > 0;
    });

    var weakestCategory = activeCategories.slice().sort(function (a, b) {
      return a.percentage - b.percentage;
    })[0];

    if (weakestCategory) {
      insights.push(
        'Consider focusing on ' + weakestCategory.name +
        ', currently at ' + weakestCategory.percentage + '% completion.'
      );
    } else {
      insights.push(
        'Add preparation tasks to begin tracking your progress.'
      );
    }

    insightsEl.innerHTML =
      '<ul class="recommendation-list">' +
      insights.map(function (insight) {
        return '<li><span class="rec-text">' +
          escapeHtml(insight) +
          '</span></li>';
      }).join('') +
      '</ul>';
  }
  
  /* Display saved historical progress */
  var progressHistoryEl = document.getElementById('progressHistoryList');

  if (progressHistoryEl) {
    var progressHistory = loadProgressHistory().slice().reverse();

    if (progressHistory.length === 0) {
      progressHistoryEl.innerHTML =
        '<p>No historical snapshots recorded yet.</p>';
    } else {
      progressHistoryEl.innerHTML =
        '<ul class="activity-list">' +
        progressHistory.map(function (item) {
          return '<li>' +
            '<span class="activity-dot"></span>' +
            '<span class="activity-text">' +
              '<strong>' + escapeHtml(item.date) + '</strong>' +
              ' — Tasks completed: ' + item.completedTasks +
              '/' + item.totalTasks +
              ' (' + item.completionRate + '%)' +
              '; Milestones completed: ' +
              item.completedMilestones + '/' + item.totalMilestones +
              '; Readiness score: ' + item.readinessScore + '%' +
            '</span>' +
          '</li>';
        }).join('') +
        '</ul>';
    }
  }

  var scoreHistoryEl = document.getElementById(
    'readinessScoreHistoryList'
  );

  if (scoreHistoryEl) {
    var scoreHistory = loadReadinessScoreHistory().slice().reverse();

    if (scoreHistory.length === 0) {
      scoreHistoryEl.innerHTML =
        '<p>No readiness score changes recorded yet.</p>';
    } else {
      scoreHistoryEl.innerHTML =
        '<ul class="activity-list">' +
        scoreHistory.map(function (item) {
          return '<li>' +
            '<span class="activity-dot"></span>' +
            '<span class="activity-text">' +
              '<strong>' + escapeHtml(item.date) + '</strong>' +
              ' — ' + item.score + '% (' +
              escapeHtml(item.level) + ')' +
            '</span>' +
          '</li>';
        }).join('') +
        '</ul>';
    }
  }

}


/* Part 10: Skill Gap Analysis */

function renderSkillGaps() {
  var skillStats = calculateSkillStats();
  var gapsEl = document.getElementById('skillGapsContent');

  if (!gapsEl) return;

  var gaps = skillStats.filter(function (skill) {
    return skill.total > 0 && skill.percentage < 100;
  });

  var emptyCategories = skillStats.filter(function (skill) {
    return skill.total === 0;
  });

  var html = '';

  if (gaps.length === 0 && emptyCategories.length === 0) {
    gapsEl.innerHTML =
      '<p>Excellent! All tracked skill categories are complete.</p>';
    return;
  }

  if (gaps.length > 0) {
    html += '<h4>Areas needing attention</h4>';
    html += '<ul class="recommendation-list">';

    html += gaps.map(function (skill) {
      return '<li><strong>' +
        escapeHtml(skill.name) +
        '</strong>: ' + skill.percentage +
        '% completed. Review your pending tasks in this area.</li>';
    }).join('');

    html += '</ul>';
  }

  if (emptyCategories.length > 0) {
    html += '<h4>Categories without tasks</h4>';
    html += '<ul class="recommendation-list">';

    html += emptyCategories.map(function (skill) {
      return '<li><strong>' +
        escapeHtml(skill.name) +
        '</strong>: No preparation tasks added yet.</li>';
    }).join('');

    html += '</ul>';
  }

  gapsEl.innerHTML = html;
}


/* Part 10: Personalized Recommendations */
function renderRecommendations() {
  var tasks = loadTasks();
  var milestones = loadMilestones();
  var recommendationsEl =
    document.getElementById('recommendationsContent');

  if (!recommendationsEl) return;

  var pendingTasks = tasks.filter(function (task) {
    return task.status !== 'Completed';
  });

  var pendingMilestones = milestones.filter(function (milestone) {
    return milestone.status !== 'Completed';
  });

  var recommendations = [];

  // Tailor the guidance to the student's saved career goal and deadline.
  var goals = loadGoals();
  var activeGoal = goals.length ? goals[goals.length - 1] : null;
  if (activeGoal && activeGoal.role) {
    var roleText = activeGoal.role.toLowerCase();
    var roleFocus = 'DSA, Core CS Subjects, Projects and Aptitude';
    if (roleText.indexOf('web') !== -1 || roleText.indexOf('frontend') !== -1 || roleText.indexOf('front-end') !== -1 || roleText.indexOf('full stack') !== -1) {
      roleFocus = 'Web Development, Programming Languages, Projects and DSA';
    } else if (roleText.indexOf('data') !== -1 || roleText.indexOf('analyst') !== -1 || roleText.indexOf('machine learning') !== -1) {
      roleFocus = 'Programming Languages, Projects, Core CS Subjects and Aptitude';
    } else if (roleText.indexOf('backend') !== -1 || roleText.indexOf('back-end') !== -1 || roleText.indexOf('software') !== -1 || roleText.indexOf('developer') !== -1) {
      roleFocus = 'DSA, Programming Languages, Core CS Subjects and Projects';
    }
    recommendations.push(
      'Your current target is <strong>' + escapeHtml(activeGoal.role) +
      '</strong>. Suggested preparation areas for this target: ' + roleFocus + '. Adjust this focus to match the job description you are preparing for.'
    );
  }

  if (pendingTasks.length > 0) {
    var nextTask = pendingTasks.find(function (task) {
      return task.priority === 'High';
    }) || pendingTasks[0];

    recommendations.push(
      'Next task: <strong>' +
      escapeHtml(nextTask.title) +
      '</strong> (' + escapeHtml(nextTask.category) + ').'
    );
  } else {
    recommendations.push(
      'No incomplete tasks found. Add your next preparation goal.'
    );
  }

  if (pendingMilestones.length > 0) {
    recommendations.push(
      'You have <strong>' + pendingMilestones.length +
      '</strong> milestone(s) remaining. Review your roadmap.'
    );
  }

  var skillStats = calculateSkillStats();

  var weakestSkill = skillStats
    .filter(function (skill) {
      return skill.total > 0 && skill.percentage < 100;
    })
    .sort(function (a, b) {
      return a.percentage - b.percentage;
    })[0];

  if (weakestSkill) {
    recommendations.push(
      'Focus on <strong>' +
      escapeHtml(weakestSkill.name) +
      '</strong>, which has ' + weakestSkill.percentage +
      '% task completion.'
    );
  }

  recommendationsEl.innerHTML =
    '<ul class="recommendation-list">' +
    recommendations.map(function (item) {
      return '<li>' + item + '</li>';
    }).join('') +
    '</ul>';
}


function exportProjectData() {
  var exportData = {
    exportedAt: new Date().toISOString(),
    profile: loadProfile(),
    goals: loadGoals(),
    milestones: loadMilestones(),
    tasks: loadTasks(),
    activityDates: loadActivityDates()
  };

  var json = JSON.stringify(exportData, null, 2);
  var blob = new Blob([json], {
    type: 'application/json'
  });

  var url = URL.createObjectURL(blob);
  var link = document.createElement('a');

  link.href = url;
  link.download = 'careertrack-backup.json';
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}


/* Part 9: Achievements and Consistency Tracking */

function loadActivityDates() {
  try {
    var saved = localStorage.getItem('placementTrackerActivityDates');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveActivityDate(dateString) {
  var dates = loadActivityDates();

  if (!dates.includes(dateString)) {
    dates.push(dateString);
    localStorage.setItem(
      'placementTrackerActivityDates',
      JSON.stringify(dates)
    );
  }
}

function getLocalDateString(date) {
  var year = date.getFullYear();
  var month = String(date.getMonth() + 1).padStart(2, '0');
  var day = String(date.getDate()).padStart(2, '0');

  return year + '-' + month + '-' + day;
}

function renderAchievementsConsistency() {
  var tasks = loadTasks();
  var milestones = loadMilestones();
  var activityDates = loadActivityDates();

  var completedTasks = tasks.filter(function (task) {
    return task.status === 'Completed';
  });

  var completedMilestones = milestones.filter(function (milestone) {
    return milestone.status === 'Completed';
  });

  /* Define achievements earned from saved project data */
  var achievements = [];

  if (completedTasks.length >= 1) {
    achievements.push({
      title: 'First Step',
      description: 'Completed your first preparation task.'
    });
  }

  if (completedTasks.length >= 5) {
    achievements.push({
      title: 'Getting Started',
      description: 'Completed 5 preparation tasks.'
    });
  }

  if (completedTasks.length >= 10) {
    achievements.push({
      title: 'Task Champion',
      description: 'Completed 10 preparation tasks.'
    });
  }

  if (completedMilestones.length >= 1) {
    achievements.push({
      title: 'Milestone Achiever',
      description: 'Completed your first roadmap milestone.'
    });
  }

  var categoriesCompleted = calculateSkillStats().filter(function (stat) {
    return stat.total > 0 && stat.percentage === 100;
  });

  if (categoriesCompleted.length >= 1) {
    achievements.push({
      title: 'Skill Builder',
      description: 'Completed all tracked tasks in at least one category.'
    });
  }

  /* Calculate current and longest activity streak */
  var today = new Date();
  today.setHours(0, 0, 0, 0);

  var todayString = getLocalDateString(today);
  var yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  var yesterdayString = getLocalDateString(yesterday);

  var dateSet = new Set(activityDates);
  var currentStreak = 0;
  var streakDate = new Date(today);

  if (!dateSet.has(todayString)) {
    streakDate.setDate(streakDate.getDate() - 1);
  }

  while (dateSet.has(getLocalDateString(streakDate))) {
    currentStreak++;
    streakDate.setDate(streakDate.getDate() - 1);
  }

  var longestStreak = 0;
  var runningStreak = 0;
  var sortedDates = activityDates.slice().sort();

  var previousDate = null;

  sortedDates.forEach(function (dateString) {
    var currentDate = new Date(dateString + 'T12:00:00');

    if (previousDate) {
      var difference = Math.round(
        (currentDate.getTime() - previousDate.getTime()) /
        (24 * 60 * 60 * 1000)
      );

      runningStreak = difference === 1 ? runningStreak + 1 : 1;
    } else {
      runningStreak = 1;
    }

    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }

    previousDate = currentDate;
  });

  /* Count active days in the current Monday-to-Sunday week */
  var weekStart = new Date(today);
  var dayOfWeek = weekStart.getDay();
  weekStart.setDate(
    weekStart.getDate() + (dayOfWeek === 0 ? -6 : 1 - dayOfWeek)
  );

var weeklyActivity = activityDates.filter(function (dateString) {
  return dateString >= getLocalDateString(weekStart) &&
         dateString <= getLocalDateString(today);
}).length;

  /* Update summary values */
  var earnedEl = document.getElementById('achievementsEarnedCount');
  var currentEl = document.getElementById('currentStreakValue');
  var longestEl = document.getElementById('longestStreakValue');
  var weeklyEl = document.getElementById('weeklyActivityValue');

  if (earnedEl) earnedEl.textContent = achievements.length;
  if (currentEl) currentEl.textContent = currentStreak + ' days';
  if (longestEl) longestEl.textContent = longestStreak + ' days';
  if (weeklyEl) weeklyEl.textContent = weeklyActivity + ' days';

  /* Display earned achievements */
  var achievementsEl = document.getElementById('achievementsList');

  if (achievementsEl) {
    if (achievements.length === 0) {
      achievementsEl.innerHTML =
        '<p>Complete preparation tasks and milestones to earn achievements.</p>';
    } else {
      achievementsEl.innerHTML =
        '<ul class="activity-list">' +
        achievements.map(function (achievement) {
          return '<li>' +
            '<span class="activity-dot"></span>' +
            '<span class="activity-text"><strong>' +
            escapeHtml(achievement.title) + '</strong> — ' +
            escapeHtml(achievement.description) +
            '</span></li>';
        }).join('') +
        '</ul>';
    }
  }

  /* Display recent recorded activity dates */
  var calendarEl = document.getElementById('consistencyCalendar');

  if (calendarEl) {
    if (activityDates.length === 0) {
      calendarEl.innerHTML =
        '<p>No activity dates recorded yet. Complete a task to start your tracker.</p>';
    } else {
      var recentDates = activityDates.slice().sort().reverse().slice(0, 14);

      calendarEl.innerHTML =
        '<ul class="activity-list">' +
        recentDates.map(function (dateString) {
          return '<li><span class="activity-dot"></span>' +
            '<span class="activity-text">' +
            escapeHtml(dateString) +
            '</span></li>';
        }).join('') +
        '</ul>';
    }
  }
}

/* Render a compact version of skill progress for the dashboard panel */
function renderDashboardSkillProgress() {
  var container = document.getElementById('dashboardSkillProgress');
  if (!container) return;

  var stats = calculateSkillStats();
  var tasksExist = stats.some(function (s) {
    return s.total > 0;
  });

  if (!tasksExist) {
    container.innerHTML = '<div class="sample-data-note">Add tasks to see skill-level progress here.</div>';
    return;
  }

  var html = '';
  stats.forEach(function (stat) {
    if (stat.total === 0) return;
    var barWidth = stat.percentage;

    html +=
      '<div class="skill-item">' +
        '<div class="skill-header">' +
          '<span class="skill-name">' + escapeHtml(stat.name) + '</span>' +
          '<span class="skill-pct">' + stat.percentage + '% (' + stat.completed + '/' + stat.total + ')</span>' +
        '</div>' +
        '<div class="skill-bar" role="progressbar" aria-valuenow="' + stat.percentage + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(stat.name) + ' progress">' +
          '<div class="bar-fill" style="width: ' + barWidth + '%"></div>' +
        '</div>' +
      '</div>';
  });

  container.innerHTML = html;
}

/* ============================================================
   SECTION 10: DASHBOARD ENHANCEMENTS (upcoming milestones,
   recent activities, recommended next steps)
   ============================================================ */

function renderUpcomingMilestones() {
  var container = document.getElementById('upcomingMilestonesPanel');
  if (!container) return;

  var milestones = loadMilestones();
  if (milestones.length === 0) {
    container.innerHTML = '<div class="sample-data-note">No milestones added yet.</div>';
    return;
  }

  var today = new Date();
  today.setHours(0, 0, 0, 0);

  var upcoming = milestones
    .filter(function (m) {
      return m.status !== 'Completed';
    })
    .sort(function (a, b) {
      return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
    })
    .slice(0, 5);

  if (upcoming.length === 0) {
    container.innerHTML = '<div class="sample-data-note">All milestones completed!</div>';
    return;
  }

  var html = '<ul class="milestone-list">';
  upcoming.forEach(function (m) {
    var overdue = isOverdue(m.targetDate);
    var overdueClass = overdue ? ' overdue' : '';
    var statusLabel = overdue ? 'Overdue' : 'Upcoming';
    html +=
      '<li class="dashboard-milestone-item' + overdueClass + '">' +
        '<span class="milestone-date' + overdueClass + '">' + formatDeadline(m.targetDate) + '</span>' +
        '<span class="milestone-text">' + escapeHtml(m.title) + '</span>' +
        '<span class="milestone-status' + overdueClass + '">' + statusLabel + '</span>' +
      '</li>';
  });
  html += '</ul>';
  container.innerHTML = html;
}

function renderRecentActivities() {
  var container = document.getElementById('recentActivitiesPanel');
  if (!container) return;

  var tasks = loadTasks();
  if (tasks.length === 0) {
    container.innerHTML = '<div class="sample-data-note">No activity yet. Add tasks to get started.</div>';
    return;
  }

  var completed = tasks.filter(function (t) {
    return t.status === 'Completed';
  });

  if (completed.length === 0) {
    container.innerHTML = '<div class="sample-data-note">Complete tasks to see recent activity here.</div>';
    return;
  }

  var html = '<ul class="activity-list">';
  var recent = completed.slice(-5).reverse();
  recent.forEach(function (t) {
    html +=
      '<li>' +
        '<span class="activity-dot"></span>' +
        '<span class="activity-text">Completed: ' + escapeHtml(t.title) + '</span>' +
      '</li>';
  });
  html += '</ul>';
  container.innerHTML = html;
}

function renderRecommendedNextSteps() {
  var container = document.getElementById('recommendedNextStepsPanel');
  if (!container) return;

  var tasks = loadTasks();
  var milestones = loadMilestones();

  if (tasks.length === 0 && milestones.length === 0) {
    container.innerHTML = '<div class="sample-data-note">Start by adding career goals and tasks.</div>';
    return;
  }

  var recommendations = [];
  var stats = calculateSkillStats();

  /* Recommend focusing on categories with low completion */
  var lowProgress = stats
    .filter(function (s) {
      return s.total > 0 && s.percentage < 50;
    })
    .sort(function (a, b) {
      return a.percentage - b.percentage;
    });

  if (lowProgress.length > 0) {
    recommendations.push('Focus on ' + lowProgress[0].name + ' — only ' + lowProgress[0].percentage + '% complete.');
  }

  /* Recommend adding tasks to empty categories */
  var emptyCategories = stats.filter(function (s) {
    return s.total === 0;
  });
  if (emptyCategories.length > 0) {
    recommendations.push('Add tasks for ' + emptyCategories[0].name + ' to start tracking progress.');
  }

  /* Recommend completing overdue tasks */
  var overdueTasks = tasks.filter(function (t) {
    return t.status !== 'Completed' && isOverdue(t.dueDate);
  });
  if (overdueTasks.length > 0) {
    recommendations.push('You have ' + overdueTasks.length + ' overdue task' + (overdueTasks.length > 1 ? 's' : '') + ' — prioritise them.');
  }

  /* If everything is in good shape */
  if (recommendations.length === 0) {
    recommendations.push('Great progress! Keep completing tasks to maintain momentum.');
  }

  var html = '<ul class="recommendation-list">';
  recommendations.slice(0, 5).forEach(function (rec) {
    html +=
      '<li>' +
        '<span class="rec-icon">&#9656;</span>' +
        '<span class="rec-text">' + escapeHtml(rec) + '</span>' +
      '</li>';
  });
  html += '</ul>';
  container.innerHTML = html;
}

/* ============================================================
   SECTION 11: UTILITY FUNCTIONS
   ============================================================ */

function escapeHtml(text) {
  if (!text) return '';
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ============================================================
   SECTION 12: INITIALIZATION
   ============================================================ */

function init() {
  displayCurrentDate();
  setGreeting();
  setupNavigation();
  setupProfileShortcut();
  setupMenuToggle();

  setupProfile();
  setupGoals();

  setupRoadmap();
  setupTasks();

  updateDashboard();
  renderSkillProgress();

  renderAchievementsConsistency();
}

document.addEventListener('DOMContentLoaded', init);
