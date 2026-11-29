/* ============================================================
   Placement Readiness Tracker - Part 4
   Vanilla JavaScript only - no frameworks, no backend
   LocalStorage keys:
     placementTrackerProfile    - student profile object
     placementTrackerGoals      - array of career goal objects
     placementTrackerRoadmap    - array of milestone objects
     placementTrackerTasks      - array of task objects
   ============================================================ */

/* ============================================================
   SECTION 1: DOM REFERENCES (from Part 1, preserved)
   ============================================================ */

var navItems = document.querySelectorAll('.nav-item');
var pageSections = document.querySelectorAll('.page-section');
var dateElement = document.getElementById('currentDate');
var greetingElement = document.getElementById('greetingText');
var menuToggle = document.getElementById('menuToggle');
var sidebar = document.getElementById('sidebar');
var headerProfile = document.getElementById('headerProfile');

/* ============================================================
   SECTION 2: NAVIGATION (from Part 1, preserved)
   ============================================================ */

/* Display the current date dynamically */
function displayCurrentDate() {
  var today = new Date();
  var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateElement.textContent = today.toLocaleDateString('en-US', options);
}

/* Show a greeting based on the time of day */
function setGreeting() {
  var hour = new Date().getHours();
  var greeting = 'Welcome';

  // Use the student's name if we have it in LocalStorage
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

  // Update the header avatar initials
  updateHeaderAvatar(studentName);
}

/* Update the header profile circle with initials from the student name */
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

/* Switch to a section by its ID - no page reload */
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

  // Refresh dashboard calculations when returning to the dashboard
  if (sectionId === 'dashboard') {
    refreshDashboard();
  }

  closeSidebar();
}

/* Make every sidebar item clickable */
function setupNavigation() {
  navItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var sectionId = item.getAttribute('data-section');
      showSection(sectionId);
    });
  });
}

/* Header profile shortcut goes to the Profile page */
function setupProfileShortcut() {
  if (headerProfile) {
    headerProfile.addEventListener('click', function () {
      showSection('profile');
    });
  }
}

/* Mobile sidebar toggle */
function openSidebar() {
  sidebar.classList.add('open');
  showOverlay();
}

function closeSidebar() {
  sidebar.classList.remove('open');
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
      if (sidebar.classList.contains('open')) {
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

/* Load the student profile from LocalStorage.
   Returns the profile object or null if nothing is saved. */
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

/* Save the student profile to LocalStorage */
function saveProfileToStorage(profile) {
  localStorage.setItem('placementTrackerProfile', JSON.stringify(profile));
}

/* Load career goals from LocalStorage.
   Returns an array of goal objects (empty array if none). */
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

/* Save career goals to LocalStorage */
function saveGoalsToStorage(goals) {
  localStorage.setItem('placementTrackerGoals', JSON.stringify(goals));
}

/* Load roadmap milestones from LocalStorage.
   Returns an array of milestone objects (empty array if none). */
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

/* Save roadmap milestones to LocalStorage */
function saveMilestonesToStorage(milestones) {
  localStorage.setItem('placementTrackerRoadmap', JSON.stringify(milestones));
}

/* Load tasks from LocalStorage.
   Returns an array of task objects (empty array if none). */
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

/* Save tasks to LocalStorage */
function saveTasksToStorage(tasks) {
  localStorage.setItem('placementTrackerTasks', JSON.stringify(tasks));
}

/* ============================================================
   SECTION 4: PROFILE MANAGEMENT
   ============================================================ */

/* DOM references for profile section */
var profileForm = document.getElementById('profileForm');
var profileFormContainer = document.getElementById('profileFormContainer');
var profileDisplay = document.getElementById('profileDisplay');
var profileMessage = document.getElementById('profileMessage');
var profileSaveBtn = document.getElementById('profileSaveBtn');
var profileCancelBtn = document.getElementById('profileCancelBtn');

/* Show a message in the profile section (type = "success" or "error") */
function showProfileMessage(text, type) {
  profileMessage.textContent = text;
  profileMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      profileMessage.className = 'form-message';
    }, 4000);
  }
}

/* Clear all field-level error messages and red borders */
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

/* Show an error message on a specific field */
function setFieldError(inputId, errorId, message) {
  var input = document.getElementById(inputId);
  var error = document.getElementById(errorId);
  if (input) input.classList.add('input-error');
  if (error) error.textContent = message;
}

/* Validate the profile form fields.
   Returns true if valid, false otherwise. */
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

/* Simple email format check */
function isValidEmail(email) {
  var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

/* Collect form values into a profile object */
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

/* Fill the form fields with existing profile data (for editing) */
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

/* Render the saved profile as a readable display card */
function renderProfileDisplay(profile) {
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

  // Attach edit button listener
  var editBtn = document.getElementById('editProfileBtn');
  if (editBtn) {
    editBtn.addEventListener('click', startProfileEdit);
  }
}

/* Show the form for editing and hide the display */
function startProfileEdit() {
  var profile = loadProfile();
  if (profile) {
    fillProfileForm(profile);
  }
  profileDisplay.classList.add('hidden');
  profileFormContainer.style.display = 'block';
  profileSaveBtn.textContent = 'Update Profile';
  profileCancelBtn.style.display = 'inline-block';
}

/* Hide the form and show the display (after save or cancel) */
function showProfileDisplay() {
  var profile = loadProfile();
  if (profile) {
    renderProfileDisplay(profile);
    profileFormContainer.style.display = 'none';
  } else {
    // No saved profile - show the form
    profileFormContainer.style.display = 'block';
    profileSaveBtn.textContent = 'Save Profile';
    profileCancelBtn.style.display = 'none';
  }
}

/* Handle the profile form submission */
function handleProfileSubmit(event) {
  event.preventDefault();

  if (!validateProfile()) {
    showProfileMessage('Please fix the errors below before saving.', 'error');
    return;
  }

  var profile = getProfileFromForm();
  saveProfileToStorage(profile);

  // Update the header greeting and avatar with the new name
  setGreeting();

  // Show the saved profile
  showProfileDisplay();
  showProfileMessage('Profile saved successfully!', 'success');
}

/* Handle the cancel button during edit mode */
function handleProfileCancel() {
  clearProfileErrors();
  showProfileDisplay();
  profileMessage.className = 'form-message';
}

/* Set up all profile event listeners */
function setupProfile() {
  if (profileForm) {
    profileForm.addEventListener('submit', handleProfileSubmit);
  }
  if (profileCancelBtn) {
    profileCancelBtn.addEventListener('click', handleProfileCancel);
  }
  // On load, show saved profile or empty form
  showProfileDisplay();
}

/* ============================================================
   SECTION 5: CAREER GOALS MANAGEMENT
   ============================================================ */

/* DOM references for goals section */
var goalForm = document.getElementById('goalForm');
var goalSubmitBtn = document.getElementById('goalSubmitBtn');
var goalCancelBtn = document.getElementById('goalCancelBtn');
var goalFormTitle = document.getElementById('goalFormTitle');
var goalsList = document.getElementById('goalsList');
var goalsMessage = document.getElementById('goalsMessage');

/* Show a message in the goals section */
function showGoalsMessage(text, type) {
  goalsMessage.textContent = text;
  goalsMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      goalsMessage.className = 'form-message';
    }, 4000);
  }
}

/* Clear goal form field errors */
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

/* Validate the goal form fields */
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
    // Prevent dates in the past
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

/* Format a date string (YYYY-MM-DD) into a readable format */
function formatDeadline(dateStr) {
  var date = new Date(dateStr);
  var options = { day: 'numeric', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

/* Check if a deadline is overdue */
function isOverdue(dateStr) {
  var deadline = new Date(dateStr);
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  return deadline < today;
}

/* Collect goal form values into an object */
function getGoalFromForm() {
  return {
    role: document.getElementById('goalRole').value.trim(),
    company: document.getElementById('goalCompany').value.trim(),
    objectives: document.getElementById('goalObjectives').value.trim(),
    deadline: document.getElementById('goalDeadline').value
  };
}

/* Fill the goal form with existing values (for editing) */
function fillGoalForm(goal) {
  document.getElementById('goalRole').value = goal.role || '';
  document.getElementById('goalCompany').value = goal.company || '';
  document.getElementById('goalObjectives').value = goal.objectives || '';
  document.getElementById('goalDeadline').value = goal.deadline || '';
}

/* Reset the goal form to its default "add new" state */
function resetGoalForm() {
  goalForm.reset();
  document.getElementById('goalEditId').value = '';
  goalFormTitle.textContent = 'Add New Career Goal';
  goalSubmitBtn.textContent = 'Add Goal';
  goalCancelBtn.style.display = 'none';
  clearGoalErrors();
}

/* Render the full list of career goals */
function renderGoals() {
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

  // Attach listeners to edit and delete buttons
  var editButtons = goalsList.querySelectorAll('[data-action="edit"]');
  editButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startGoalEdit(btn.getAttribute('data-id'));
    });
  });

  var deleteButtons = goalsList.querySelectorAll('[data-action="delete"]');
  deleteButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      deleteGoal(btn.getAttribute('data-id'));
    });
  });
}

/* Handle the goal form submission (add or update) */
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
    // Update existing goal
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
    // Add new goal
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

/* Start editing an existing goal */
function startGoalEdit(goalId) {
  var goals = loadGoals();
  var goal = null;
  goals.forEach(function (g) {
    if (g.id === goalId) goal = g;
  });

  if (!goal) return;

  fillGoalForm(goal);
  document.getElementById('goalEditId').value = goalId;
  goalFormTitle.textContent = 'Edit Career Goal';
  goalSubmitBtn.textContent = 'Update Goal';
  goalCancelBtn.style.display = 'inline-block';

  // Scroll to the form
  goalFormTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Delete a goal with confirmation */
function deleteGoal(goalId) {
  var confirmed = confirm('Are you sure you want to delete this career goal? This cannot be undone.');
  if (!confirmed) return;

  var goals = loadGoals();
  var updatedGoals = goals.filter(function (g) {
    return g.id !== goalId;
  });
  saveGoalsToStorage(updatedGoals);

  // If we were editing this goal, reset the form
  if (document.getElementById('goalEditId').value === goalId) {
    resetGoalForm();
  }

  renderGoals();
  showGoalsMessage('Goal deleted.', 'success');
}

/* Handle the goal cancel button */
function handleGoalCancel() {
  resetGoalForm();
  clearGoalErrors();
  goalsMessage.className = 'form-message';
}

/* Set up all goal event listeners */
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

/* DOM references for roadmap section */
var milestoneForm = document.getElementById('milestoneForm');
var milestoneSubmitBtn = document.getElementById('milestoneSubmitBtn');
var milestoneCancelBtn = document.getElementById('milestoneCancelBtn');
var milestoneFormTitle = document.getElementById('milestoneFormTitle');
var milestoneList = document.getElementById('milestoneList');
var roadmapMessage = document.getElementById('roadmapMessage');

/* Show a message in the roadmap section */
function showRoadmapMessage(text, type) {
  roadmapMessage.textContent = text;
  roadmapMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      roadmapMessage.className = 'form-message';
    }, 4000);
  }
}

/* Clear milestone form field errors */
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

/* Validate milestone form fields */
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

/* Convert a status string to a CSS class for styling */
function statusToClass(status) {
  if (status === 'In Progress') return 'status-in-progress';
  if (status === 'Completed') return 'status-completed';
  return 'status-not-started';
}

/* Render milestones grouped by category */
function renderMilestones() {
  var milestones = loadMilestones();

  if (milestones.length === 0) {
    milestoneList.innerHTML = '<div class="empty-state">No milestones yet. Add your first milestone above.</div>';
    return;
  }

  // Group milestones by category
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

  // Attach button listeners
  var editButtons = milestoneList.querySelectorAll('[data-action="edit-milestone"]');
  editButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startMilestoneEdit(btn.getAttribute('data-id'));
    });
  });

  var deleteButtons = milestoneList.querySelectorAll('[data-action="delete-milestone"]');
  deleteButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      deleteMilestone(btn.getAttribute('data-id'));
    });
  });
}

/* Collect milestone form values */
function getMilestoneFromForm() {
  return {
    title: document.getElementById('milestoneTitle').value.trim(),
    category: document.getElementById('milestoneCategory').value,
    description: document.getElementById('milestoneDescription').value.trim(),
    targetDate: document.getElementById('milestoneTargetDate').value,
    status: document.getElementById('milestoneStatus').value
  };
}

/* Fill the milestone form with existing values for editing */
function fillMilestoneForm(m) {
  document.getElementById('milestoneTitle').value = m.title || '';
  document.getElementById('milestoneCategory').value = m.category || '';
  document.getElementById('milestoneDescription').value = m.description || '';
  document.getElementById('milestoneTargetDate').value = m.targetDate || '';
  document.getElementById('milestoneStatus').value = m.status || 'Not Started';
}

/* Reset the milestone form to "add new" state */
function resetMilestoneForm() {
  milestoneForm.reset();
  document.getElementById('milestoneEditId').value = '';
  document.getElementById('milestoneStatus').value = 'Not Started';
  milestoneFormTitle.textContent = 'Add New Milestone';
  milestoneSubmitBtn.textContent = 'Add Milestone';
  milestoneCancelBtn.style.display = 'none';
  clearMilestoneErrors();
}

/* Handle milestone form submission */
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

/* Start editing a milestone */
function startMilestoneEdit(milestoneId) {
  var milestones = loadMilestones();
  var milestone = null;
  milestones.forEach(function (m) {
    if (m.id === milestoneId) milestone = m;
  });

  if (!milestone) return;

  fillMilestoneForm(milestone);
  document.getElementById('milestoneEditId').value = milestoneId;
  milestoneFormTitle.textContent = 'Edit Milestone';
  milestoneSubmitBtn.textContent = 'Update Milestone';
  milestoneCancelBtn.style.display = 'inline-block';
  milestoneFormTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Delete a milestone with confirmation */
function deleteMilestone(milestoneId) {
  var confirmed = confirm('Are you sure you want to delete this milestone? This cannot be undone.');
  if (!confirmed) return;

  var milestones = loadMilestones();
  var updatedMilestones = milestones.filter(function (m) {
    return m.id !== milestoneId;
  });
  saveMilestonesToStorage(updatedMilestones);

  // Remove this milestone from any tasks that reference it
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

/* Handle milestone cancel */
function handleMilestoneCancel() {
  resetMilestoneForm();
  roadmapMessage.className = 'form-message';
}

/* Refresh the milestone dropdown in the task form */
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

  // Preserve the current selection if still valid
  if (currentSelection) {
    dropdown.value = currentSelection;
  }
}

/* Set up roadmap event listeners */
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

/* DOM references for tasks section */
var taskForm = document.getElementById('taskForm');
var taskSubmitBtn = document.getElementById('taskSubmitBtn');
var taskCancelBtn = document.getElementById('taskCancelBtn');
var taskFormTitle = document.getElementById('taskFormTitle');
var taskList = document.getElementById('taskList');
var taskMessage = document.getElementById('taskMessage');
var taskListTitle = document.getElementById('taskListTitle');

/* Show a message in the tasks section */
function showTaskMessage(text, type) {
  taskMessage.textContent = text;
  taskMessage.className = 'form-message ' + type;
  if (type === 'success') {
    setTimeout(function () {
      taskMessage.className = 'form-message';
    }, 4000);
  }
}

/* Clear task form field errors */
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

/* Validate task form fields */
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

/* Convert a priority string to a CSS class */
function priorityToClass(priority) {
  if (priority === 'High') return 'priority-high';
  if (priority === 'Medium') return 'priority-medium';
  return 'priority-low';
}

/* Convert a task status string to a CSS class for the status badge */
function taskStatusToClass(status) {
  if (status === 'In Progress') return 'status-in-progress';
  if (status === 'Completed') return 'status-completed';
  return 'status-pending';
}

/* Collect task form values */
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

/* Fill the task form with existing values for editing */
function fillTaskForm(t) {
  document.getElementById('taskTitle').value = t.title || '';
  document.getElementById('taskCategory').value = t.category || '';
  document.getElementById('taskDescription').value = t.description || '';
  document.getElementById('taskDueDate').value = t.dueDate || '';
  document.getElementById('taskPriority').value = t.priority || 'Low';
  document.getElementById('taskStatus').value = t.status || 'Pending';
  document.getElementById('taskMilestone').value = t.milestoneId || '';
}

/* Reset the task form to "add new" state */
function resetTaskForm() {
  taskForm.reset();
  document.getElementById('taskEditId').value = '';
  document.getElementById('taskPriority').value = 'Low';
  document.getElementById('taskStatus').value = 'Pending';
  document.getElementById('taskMilestone').value = '';
  taskFormTitle.textContent = 'Add New Task';
  taskSubmitBtn.textContent = 'Add Task';
  taskCancelBtn.style.display = 'none';
  clearTaskErrors();
}

/* Get the active filter values from the filter dropdowns */
function getActiveFilters() {
  return {
    category: document.getElementById('filterCategory').value,
    priority: document.getElementById('filterPriority').value,
    status: document.getElementById('filterStatus').value
  };
}

/* Apply filters to the task list and return only matching tasks */
function filterTasks(tasks) {
  var filters = getActiveFilters();
  return tasks.filter(function (t) {
    if (filters.category && t.category !== filters.category) return false;
    if (filters.priority && t.priority !== filters.priority) return false;
    if (filters.status && t.status !== filters.status) return false;
    return true;
  });
}

/* Find a milestone title by its ID */
function getMilestoneTitleById(milestoneId) {
  if (!milestoneId) return '';
  var milestones = loadMilestones();
  var title = '';
  milestones.forEach(function (m) {
    if (m.id === milestoneId) title = m.title;
  });
  return title;
}

/* Render the task list with filters applied */
function renderTasks() {
  var allTasks = loadTasks();
  var filteredTasks = filterTasks(allTasks);

  // Show count next to the title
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

    // Show "Mark Complete" button unless already completed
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

  // Attach button listeners
  var completeButtons = taskList.querySelectorAll('[data-action="complete-task"]');
  completeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      completeTask(btn.getAttribute('data-id'));
    });
  });

  var editButtons = taskList.querySelectorAll('[data-action="edit-task"]');
  editButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startTaskEdit(btn.getAttribute('data-id'));
    });
  });

  var deleteButtons = taskList.querySelectorAll('[data-action="delete-task"]');
  deleteButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      deleteTask(btn.getAttribute('data-id'));
    });
  });
}

/* Handle task form submission */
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
}

/* Start editing a task */
function startTaskEdit(taskId) {
  var tasks = loadTasks();
  var task = null;
  tasks.forEach(function (t) {
    if (t.id === taskId) task = t;
  });

  if (!task) return;

  fillTaskForm(task);
  document.getElementById('taskEditId').value = taskId;
  taskFormTitle.textContent = 'Edit Task';
  taskSubmitBtn.textContent = 'Update Task';
  taskCancelBtn.style.display = 'inline-block';
  taskFormTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Mark a task as completed */
function completeTask(taskId) {
  var tasks = loadTasks();
  tasks.forEach(function (t) {
    if (t.id === taskId) {
      t.status = 'Completed';
    }
  });
  saveTasksToStorage(tasks);
  renderTasks();
  refreshDashboard();
  showTaskMessage('Task marked as completed!', 'success');
}

/* Delete a task with confirmation */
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
  showTaskMessage('Task deleted.', 'success');
}

/* Handle task cancel button */
function handleTaskCancel() {
  resetTaskForm();
  taskMessage.className = 'form-message';
}

/* Clear all filters */
function clearFilters() {
  document.getElementById('filterCategory').value = '';
  document.getElementById('filterPriority').value = '';
  document.getElementById('filterStatus').value = '';
  renderTasks();
}

/* Set up task event listeners */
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

  // Listen for filter changes
  var filterIds = ['filterCategory', 'filterPriority', 'filterStatus'];
  filterIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', renderTasks);
    }
  });

  // Populate milestone dropdown and render tasks
  refreshMilestoneDropdown();
  renderTasks();
}

/* ============================================================
   SECTION 8: DASHBOARD CALCULATIONS & PROGRESS TRACKING
   ============================================================ */

/* Calculate task statistics from saved tasks.
   Returns an object with total, completed, pending, and inProgress counts. */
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

/* Calculate milestone statistics from saved milestones.
   Returns an object with total and completed counts. */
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

/* Calculate overall preparation progress percentage.
   Formula:
     - Task completion % = completed tasks / total tasks * 100
     - Milestone completion % = completed milestones / total milestones * 100
     - Overall = average of the two, ignoring a category with zero items
     - If neither tasks nor milestones exist, returns 0
   Result is rounded to a whole number. */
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

/* Update all dashboard values and progress bars with current data */
function updateDashboard() {
  var taskStats = calculateTaskStats();
  var overallPct = calculateOverallProgress();

  // Update task count cards
  var totalEl = document.getElementById('totalTasksValue');
  if (totalEl) totalEl.textContent = taskStats.total;

  var completedEl = document.getElementById('completedTasksValue');
  if (completedEl) completedEl.textContent = taskStats.completed;

  var pendingEl = document.getElementById('pendingTasksValue');
  if (pendingEl) pendingEl.textContent = taskStats.pending;

  var inprogressEl = document.getElementById('inprogressTasksValue');
  if (inprogressEl) inprogressEl.textContent = taskStats.inProgress;

  // Update overall preparation progress
  var overallValueEl = document.getElementById('overallProgressValue');
  if (overallValueEl) overallValueEl.textContent = overallPct + '%';

  var overallBarEl = document.getElementById('overallProgressBar');
  if (overallBarEl) overallBarEl.style.width = overallPct + '%';
}

/* Refresh the dashboard — called after every task/milestone CRUD operation
   and when navigating to the dashboard section */
function refreshDashboard() {
  updateDashboard();
}

/* ============================================================
   SECTION 9: UTILITY FUNCTIONS
   ============================================================ */

/* Escape HTML special characters to prevent XSS from user input */
function escapeHtml(text) {
  if (!text) return '';
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ============================================================
   SECTION 10: INITIALIZATION
   ============================================================ */

function init() {
  // Part 1 functions (preserved)
  displayCurrentDate();
  setGreeting();
  setupNavigation();
  setupProfileShortcut();
  setupMenuToggle();

  // Part 2 functions (preserved)
  setupProfile();
  setupGoals();

  // Part 3 functions (preserved)
  setupRoadmap();
  setupTasks();

  // Part 4 functions (new)
  updateDashboard();
}

// Run init after the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
