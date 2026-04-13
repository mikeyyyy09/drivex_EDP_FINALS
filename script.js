/* ═══════════════════════════════════════════════════════
   DRIVEX ACADEMY — script.js
═══════════════════════════════════════════════════════ */


/* ─────────────────────────────────────
   STATE
───────────────────────────────────── */
var APP = {
  user:         null,
  calYear:      2025,
  calMonth:     2,       // March (0-indexed)
  selectedDate: null,
  selectedTime: null,
  selectedInst: 'Not selected',
  resizeCount:  0,
  vidPlaying:   false,
  vidTime:      0,
  vidDuration:  720,
  vidInterval:  null,
  quiz: {
    index:    0,
    score:    0,
    answered: 0,
    locked:   false
  }
};

// Video lesson data
const lessons = [
  {
    title: 'Road Signs & Markings',
    description: 'Learn to identify and respond to road signs, lane markings, and traffic signals as required by the LTO written examination.',
    videoUrl: 'videos/roadsigns.mp4'
  },
  {
    title: 'Traffic Signal Rules',
    description: 'Understand traffic signal meanings and proper responses at intersections.',
    videoUrl: 'videos/trafficsignal.mp4'
  },
  {
    title: 'Starting & Stopping Safely',
    description: 'Learn proper vehicle startup, parking, and stopping procedures.',
    videoUrl: 'videos/startandstop.mp4'
  },
  {
    title: 'Turns & Intersections',
    description: 'Navigate turns and intersections safely with proper signaling.',
    videoUrl: 'videos/turning.mp4'
  },
  {
    title: 'Parking Techniques',
    description: 'Master parallel parking, angle parking, and perpendicular parking.',
    videoUrl: 'videos/parking.mp4'
  },
];

// Play lesson video
function playLesson(index, el) {
  const video = document.getElementById('lessonVideo');
  const videoSource = document.getElementById('videoSource');
  const lessonTitle = document.getElementById('lesson-about-title');
  const lessonDesc = document.getElementById('lesson-about-desc');

  if (!video || !videoSource) return;

  const lesson = lessons[index];

  // Reset status
  APP.vidPlaying = false;
  APP.vidTime = 0;
  APP.vidDuration = 0;
  updateStatus();

  // Set video source
  videoSource.src = lesson.videoUrl;

  // Update text
  if (lessonTitle) lessonTitle.textContent = lesson.title;
  if (lessonDesc) lessonDesc.textContent = lesson.description;

  // Reload video
  video.load();

  // Add event listeners for status indicator
  video.addEventListener('loadedmetadata', () => {
    APP.vidDuration = video.duration || 0;
    updateStatus();
  });
  video.addEventListener('timeupdate', updateStatus);
  video.addEventListener('play', () => { APP.vidPlaying = true; updateStatus(); });
  video.addEventListener('pause', () => { APP.vidPlaying = false; updateStatus(); });
  video.addEventListener('ended', () => { 
    APP.vidPlaying = false; 
    updateStatus(); 
    showAlert('Lesson complete! Great work.', 'success');
  });

  // Try to autoplay
  video.play().catch(() => {
    console.log("Autoplay blocked — user interaction required.");
  });

  // Highlight active lesson
  document.querySelectorAll('.pl-item').forEach(item => item.classList.remove('active'));
  if (el) el.classList.add('active');
}

// Live status update function
function updateStatus() {
  const video = document.getElementById('lessonVideo');
  if (!video) return;

  APP.vidTime = video.currentTime;
  APP.vidDuration = video.duration || APP.vidDuration;
  APP.vidPlaying = !video.paused && !video.ended;

  // Update time display
  const timeLbl = document.getElementById('vs-time-lbl');
  if (timeLbl) {
    timeLbl.textContent = fmtTime(APP.vidTime) + ' / ' + fmtTime(APP.vidDuration);
  }

  // Update progress bar
  const progFill = document.getElementById('vs-prog-fill');
  if (progFill && APP.vidDuration > 0) {
    const pct = (APP.vidTime / APP.vidDuration) * 100;
    progFill.style.width = Math.min(100, pct) + '%';
  }

  // Update status icon and label
  const iconEl = document.getElementById('vs-icon');
  const statusLbl = document.getElementById('vs-status-lbl');
  if (iconEl && statusLbl) {
    if (video.ended) {
      iconEl.textContent = '⏹️';
      statusLbl.textContent = 'ENDED';
      statusLbl.style.color = 'var(--muted)';
    } else if (APP.vidPlaying) {
      iconEl.textContent = '⏸️';
      statusLbl.textContent = 'PLAYING';
      statusLbl.style.color = 'var(--green)';
    } else {
      iconEl.textContent = '▶️';
      statusLbl.textContent = 'PAUSED';
      statusLbl.style.color = 'var(--y)';
    }
  }
}


// Initialize first video on page load + status listeners
document.addEventListener('DOMContentLoaded', function () {
  const video = document.getElementById('lessonVideo');
  const videoSource = document.getElementById('videoSource');

  if (video && videoSource) {
    videoSource.src = lessons[0].videoUrl;
    video.load();
    
    // Always attach status listeners
    video.addEventListener('loadedmetadata', updateStatus);
    video.addEventListener('timeupdate', updateStatus);
    video.addEventListener('play', () => { APP.vidPlaying = true; updateStatus(); });
    video.addEventListener('pause', () => { APP.vidPlaying = false; updateStatus(); });
    video.addEventListener('seeked', updateStatus);
    video.addEventListener('ended', () => { APP.vidPlaying = false; updateStatus(); });
  }
  
  // Initial status
  updateStatus();
});

var QUIZ_QUESTIONS = [
  { q: 'What does a solid white line on the road mean?',              opts: ['You may pass','Do not cross','End of road','Speed limit zone'],                         ans: 1 },
  { q: 'What is the speed limit in a residential area in the Philippines?', opts: ['60 kph','80 kph','40 kph','30 kph'],                                              ans: 2 },
  { q: 'When should you use your hazard lights?',                     opts: ['When parking anywhere','Driving slowly in heavy traffic','Vehicle breakdown or emergency','When overtaking'], ans: 2 },
  { q: 'A red traffic light means:',                                  opts: ['Slow down','Stop completely','Proceed with caution','Stop only if pedestrians are crossing'], ans: 1 },
  { q: 'A YIELD sign requires you to:',                               opts: ['Stop completely','Give right-of-way to others','Speed up to merge','None of the above'], ans: 1 },
  { q: 'What is the recommended following distance at highway speed?', opts: ['1 second','2 seconds','3 seconds','4 seconds'],                                        ans: 2 },
  { q: 'When is it legal to use a mobile phone while driving?',       opts: ['At red lights','Driving slowly','Never while the vehicle is moving','With a hands-free device only'], ans: 3 },
  { q: 'What should you do first before reversing your vehicle?',     opts: ['Check rear-view mirror only','Check all mirrors and blind spots','Sound the horn','Turn on hazard lights'], ans: 1 }
];

var MONTHS      = ['January','February','March','April','May','June','July','August','September','October','November','December'];
var LESSON_DAYS = [2, 6, 10, 15, 20, 22, 28];
var TAKEN_SLOTS = ['9:00 AM', '1:00 PM'];
var ALL_SLOTS   = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM','1:00 PM','2:00 PM','3:00 PM','4:00 PM'];


/* ─────────────────────────────────────
   CURSOR  (mousemove event)
───────────────────────────────────── */
var ring = document.getElementById('cursor-ring');
var dot  = document.getElementById('cursor-dot');
var mx = 0, my = 0, cx = 0, cy = 0;

document.addEventListener('mousemove', function (e) {
  mx = e.clientX;
  my = e.clientY;
  dot.style.left = mx + 'px';
  dot.style.top  = my + 'px';
});

(function animRing() {
  cx += (mx - cx) * 0.13;
  cy += (my - cy) * 0.13;
  ring.style.left = cx + 'px';
  ring.style.top  = cy + 'px';
  requestAnimationFrame(animRing);
})();

function enableHoverCursor() {
  document.querySelectorAll('a, button, .course-card, .feature-card, .inst-card, .pc-card, .stat-card, .qa-btn, .pl-item, .quiz-opt, .cal-cell, .time-slot, .fc-chip, .sched-row').forEach(function (el) {
    el.addEventListener('mouseenter', function () { ring.classList.add('big'); });
    el.addEventListener('mouseleave', function () { ring.classList.remove('big'); });
  });
}
enableHoverCursor();


/* ─────────────────────────────────────
   ALERT / NOTIFICATION
───────────────────────────────────── */
var alertTimer;

function showAlert(msg, type) {
  var box = document.getElementById('alert-box');
  var msgEl = document.getElementById('alert-msg');
  var icon  = document.getElementById('alert-icon');
  type = type || 'success';
  box.className = type === 'success' ? '' : type;
  icon.textContent  = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  msgEl.textContent = msg;
  box.classList.add('show');
  clearTimeout(alertTimer);
  alertTimer = setTimeout(function () { box.classList.remove('show'); }, 3500);
}

function closeAlert() {
  document.getElementById('alert-box').classList.remove('show');
}


/* ─────────────────────────────────────
   APP NAVIGATION
───────────────────────────────────── */
function showPublic() {
  document.getElementById('app-public').classList.remove('hidden');
  document.getElementById('app-login').classList.add('hidden');
  document.getElementById('app-portal').classList.add('hidden');
  window.scrollTo(0, 0);
  updateWindowState();
}

function showLogin() {
  document.getElementById('app-public').classList.add('hidden');
  document.getElementById('app-login').classList.remove('hidden');
  document.getElementById('app-portal').classList.add('hidden');
}

function enterPortal(fullName) {
  document.getElementById('app-public').classList.add('hidden');
  document.getElementById('app-login').classList.add('hidden');
  document.getElementById('app-portal').classList.remove('hidden');
  APP.user = fullName;
  var initials = fullName.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  document.getElementById('psb-av').textContent        = initials;
  document.getElementById('psb-name').textContent      = fullName;
  document.getElementById('p-firstname').textContent   = fullName.split(' ')[0];
  document.getElementById('profile-av').textContent    = initials;
  document.getElementById('profile-fullname').textContent = fullName;
  updateWindowState();
  renderCalendar();
  initQuiz();
  enableHoverCursor();
  showAlert('Welcome back, ' + fullName.split(' ')[0] + '! You\'re logged in.', 'success');
}


/* ─────────────────────────────────────
   SIDEBAR  (click events)
───────────────────────────────────── */
function toggleSidebar() {
  var open = document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sb-backdrop').classList.toggle('show', open);
  document.getElementById('hamburger').classList.toggle('open', open);
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sb-backdrop').classList.remove('show');
  document.getElementById('hamburger').classList.remove('open');
}


/* ─────────────────────────────────────
   PUBLIC COURSE BUTTONS  (click events)
───────────────────────────────────── */
function handleEnroll(courseName) {
  document.getElementById('ef-course').value = courseName;
  document.getElementById('pub-enroll').scrollIntoView({ behavior: 'smooth' });
}

function cardHover(card, entering) {
  card.style.background = entering ? 'var(--bg3)' : '';
}

function instHover(card, entering) {
  card.querySelector('.inst-av').style.borderColor = entering ? 'var(--y)' : '';
  card.style.background = entering ? 'var(--bg2)' : '';
}


/* ─────────────────────────────────────
   ENROLLMENT FORM  (input / change / submit events)
───────────────────────────────────── */
function clearFormStatus() {
  document.getElementById('ef-feedback').textContent = '';
}

function submitEnroll() {
  var fname  = document.getElementById('ef-fname').value.trim();
  var lname  = document.getElementById('ef-lname').value.trim();
  var email  = document.getElementById('ef-email').value.trim();
  var phone  = document.getElementById('ef-phone').value.trim();
  var course = document.getElementById('ef-course').value;
  var fb = document.getElementById('ef-feedback');

  if (!fname || !lname || !email || !phone || !course) {
    fb.textContent = '⚠ Please fill in all required fields.';
    fb.style.color = 'var(--red)';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fb.textContent = '⚠ Please enter a valid email address.';
    fb.style.color = 'var(--red)';
    return;
  }
  fb.textContent = '✓ Thank you, ' + fname + '! We\'ll contact you within 24 hours to confirm your enrollment.';
  fb.style.color = 'var(--green)';
}

function submitContact() {
  var name  = document.getElementById('ct-name').value.trim();
  var email = document.getElementById('ct-email').value.trim();
  var msg   = document.getElementById('ct-msg').value.trim();
  var fb    = document.getElementById('ct-feedback');
  if (!name || !email || !msg) {
    fb.textContent = '⚠ Please fill in all fields.';
    fb.style.color = 'var(--red)';
    return;
  }
  fb.textContent = '✓ Message sent! We\'ll get back to you shortly.';
  fb.style.color = 'var(--green)';
}


/* ─────────────────────────────────────
   LOGIN / REGISTER  (click / keydown / input)
───────────────────────────────────── */
function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
  document.getElementById('tab-' + tab).classList.add('active');
  document.getElementById('form-login').classList.toggle('hidden',    tab !== 'login');
  document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
}

function onAuthKey(e) {
  if (e.key === 'Enter') doLogin();
}

function liveValidateEmail(input) {
  var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
  input.classList.toggle('valid',   input.value.length > 0 && valid);
  input.classList.toggle('invalid', input.value.length > 0 && !valid);
}

function checkPwStrength(input) {
  var v = input.value, strength = 0;
  if (v.length >= 8)            strength++;
  if (/[A-Z]/.test(v))         strength++;
  if (/[0-9]/.test(v))         strength++;
  if (/[^A-Za-z0-9]/.test(v))  strength++;
  var fill   = document.getElementById('pw-fill');
  var label  = document.getElementById('pw-label');
  var colors = ['', 'var(--red)', 'var(--amber)', '#FBBF24', 'var(--green)'];
  var labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  fill.style.width      = (strength * 25) + '%';
  fill.style.background = colors[strength];
  label.textContent     = v.length ? labels[strength] : '';
  label.style.color     = colors[strength];
}

function doLogin() {
  var email = document.getElementById('li-email').value.trim();
  var pass  = document.getElementById('li-pass').value;
  if (!email || !pass) {
    showAlert('Please enter your email and password.', 'error');
    return;
  }
  var name = email.split('@')[0].replace(/[._-]/g, ' ')
    .split(' ').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  enterPortal(name || 'Student');
}

function doRegister() {
  var fname  = document.getElementById('reg-fname').value.trim();
  var lname  = document.getElementById('reg-lname').value.trim();
  var email  = document.getElementById('reg-email').value.trim();
  var pass   = document.getElementById('reg-pass').value;
  if (!fname || !email || !pass) {
    showAlert('Please fill in all required fields.', 'error');
    return;
  }
  enterPortal(fname + (lname ? ' ' + lname : ''));
}

function doLogout() {
  APP.user = null;
  showPublic();
  showAlert('You have been signed out.', 'info');
}


/* ─────────────────────────────────────
   PORTAL NAVIGATION  (click events)
───────────────────────────────────── */
function gotoPage(pageId, navBtn) {
  document.querySelectorAll('.p-page').forEach(function (p) { p.classList.remove('active'); });
  document.querySelectorAll('.psb-item').forEach(function (i) { i.classList.remove('active'); });
  var page = document.getElementById('page-' + pageId);
  if (page) page.classList.add('active');
  if (navBtn) navBtn.classList.add('active');
  var titles = {
    dashboard: 'Dashboard',
    courses:   'My Courses',
    schedule:  'Book a Lesson',
    lessons:   'Video Lessons',
    quiz:      'Theory Quiz',
    profile:   'My Profile'
  };
  var titleEl = document.getElementById('pt-title');
  if (titleEl) titleEl.textContent = titles[pageId] || pageId;
  if (pageId === 'schedule') renderCalendar();
  if (pageId === 'quiz')     initQuiz();
  enableHoverCursor();
}


/* ─────────────────────────────────────
   COURSES PAGE  (click / keyup events)
───────────────────────────────────── */
function filterPortalCourses(cat, btn) {
  document.querySelectorAll('.fc-chip').forEach(function (c) { c.classList.remove('active'); });
  btn.classList.add('active');
  document.querySelectorAll('#portal-courses .pc-card').forEach(function (card) {
    card.style.display = (cat === 'all' || card.dataset.cat === cat) ? '' : 'none';
  });
}

function searchPortalCourses(query) {
  document.querySelectorAll('#portal-courses .pc-card').forEach(function (card) {
    card.style.display = card.textContent.toLowerCase().includes(query.toLowerCase()) ? '' : 'none';
  });
}


/* ─────────────────────────────────────
   BOOKING CALENDAR  (click events)
───────────────────────────────────── */
function renderCalendar() {
  var monthLbl = document.getElementById('cal-month-lbl');
  if (!monthLbl) return;
  monthLbl.textContent = MONTHS[APP.calMonth] + ' ' + APP.calYear;

  var labelsGrid = document.getElementById('cal-day-labels');
  labelsGrid.innerHTML = '';
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function (d) {
    labelsGrid.innerHTML += '<div class="cal-day-lbl">' + d + '</div>';
  });

  var daysGrid  = document.getElementById('cal-days-grid');
  daysGrid.innerHTML = '';
  var firstDay  = new Date(APP.calYear, APP.calMonth, 1).getDay();
  var daysTotal = new Date(APP.calYear, APP.calMonth + 1, 0).getDate();
  var today     = new Date();
  var isNow     = today.getFullYear() === APP.calYear && today.getMonth() === APP.calMonth;

  for (var i = 0; i < firstDay; i++) daysGrid.innerHTML += '<div></div>';
  for (var d = 1; d <= daysTotal; d++) {
    var cls  = 'cal-cell';
    if (isNow && d === today.getDate()) cls += ' today';
    if (LESSON_DAYS.indexOf(d) !== -1)  cls += ' has-lesson';
    if (d < (isNow ? today.getDate() : 0)) cls += ' disabled';
    var dayStr = d, mName = MONTHS[APP.calMonth];
    daysGrid.innerHTML += '<div class="' + cls + '" onclick="selectCalDay(' + d + ',this,\'' + mName + '\')">' + d + '</div>';
  }

  document.getElementById('time-slots-section').style.display = 'none';
}

function selectCalDay(d, el, monthName) {
  document.querySelectorAll('.cal-cell').forEach(function (c) { c.classList.remove('selected'); });
  el.classList.add('selected');
  APP.selectedDate = monthName + ' ' + d + ', ' + APP.calYear;
  APP.selectedTime = null;
  document.getElementById('bs-date').textContent     = APP.selectedDate;
  document.getElementById('bs-time').textContent     = 'Not selected';
  document.getElementById('sel-date-txt').textContent = APP.selectedDate;
  buildTimeSlots();
  document.getElementById('time-slots-section').style.display = 'block';
  updateBookBtn();
}

function buildTimeSlots() {
  var grid = document.getElementById('time-grid');
  grid.innerHTML = '';
  ALL_SLOTS.forEach(function (t) {
    var taken = TAKEN_SLOTS.indexOf(t) !== -1;
    var cls   = 'time-slot' + (taken ? ' taken' : '');
    var label = taken ? t + ' — Taken' : t;
    grid.innerHTML += '<div class="' + cls + '"' + (taken ? '' : ' onclick="selectTimeSlot(\'' + t + '\',this)"') + '>' + label + '</div>';
  });
}

function selectTimeSlot(time, el) {
  document.querySelectorAll('.time-slot').forEach(function (s) { s.classList.remove('selected'); });
  el.classList.add('selected');
  APP.selectedTime = time;
  document.getElementById('bs-time').textContent = time;
  updateBookBtn();
}

function setInstructor(val) {
  APP.selectedInst = val;
  document.getElementById('bs-inst').textContent = val;
}

function changeMonth(dir) {
  APP.calMonth += dir;
  if (APP.calMonth < 0)  { APP.calMonth = 11; APP.calYear--; }
  if (APP.calMonth > 11) { APP.calMonth = 0;  APP.calYear++; }
  APP.selectedDate = null;
  APP.selectedTime = null;
  renderCalendar();
  updateBookBtn();
}

function updateBookBtn() {
  var btn   = document.getElementById('book-btn');
  var ready = APP.selectedDate && APP.selectedTime;
  btn.disabled    = !ready;
  btn.textContent = ready ? 'Confirm This Lesson →' : 'Select Date & Time First';
}


/* ─────────────────────────────────────
   BOOKING MODAL  (click event)
───────────────────────────────────── */
function openBookModal() {
  document.getElementById('modal-details').innerHTML =
    '<div class="modal-row"><span>Date</span><span>'        + APP.selectedDate + '</span></div>' +
    '<div class="modal-row"><span>Time</span><span>'        + APP.selectedTime + '</span></div>' +
    '<div class="modal-row"><span>Instructor</span><span>'  + APP.selectedInst + '</span></div>' +
    '<div class="modal-row"><span>Duration</span><span>2 Hours</span></div>' +
    '<div class="modal-row"><span>Session Fee</span><span style="color:var(--y);">₱850</span></div>';
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function confirmBooking() {
  closeModal();
  showAlert('Lesson booked successfully! Check your upcoming schedule.', 'success');
  APP.selectedDate = null;
  APP.selectedTime = null;
  renderCalendar();
  updateBookBtn();
  document.getElementById('bs-date').textContent = 'Not selected';
  document.getElementById('bs-time').textContent = 'Not selected';
  document.getElementById('bs-inst').textContent = 'Not selected';
}


/* ─────────────────────────────────────
   VIDEO PLAYER  (play / pause / seeked / ended / timeupdate)
───────────────────────────────────── */
function fmtTime(s) {
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}

function updateVideoUI() {
  var pct  = (APP.vidTime / APP.vidDuration) * 100;
  var fill = document.getElementById('vid-prog-fill');
  var time = document.getElementById('vid-time-lbl');
  if (fill) fill.style.width = pct + '%';
  if (time) time.textContent = fmtTime(APP.vidTime) + ' / ' + fmtTime(APP.vidDuration);
}

function toggleVideo() {
  var icon   = document.getElementById('play-icon');
  var status = document.getElementById('vid-status-lbl');
  var hint   = document.querySelector('.vs-hint');

  if (!APP.vidPlaying) {
    if (APP.vidTime >= APP.vidDuration) APP.vidTime = 0;
    APP.vidPlaying = true;
    if (icon)   icon.style.cssText = 'width:4px;height:20px;border:none;background:var(--y);box-shadow:8px 0 0 var(--y);margin-left:0;';
    if (status) { status.textContent = 'PLAYING'; status.style.color = 'var(--green)'; }
    if (hint)   hint.textContent = 'Hover for controls';
    APP.vidInterval = setInterval(function () {
      APP.vidTime++;
      updateVideoUI();
      if (APP.vidTime >= APP.vidDuration) {
        clearInterval(APP.vidInterval);
        APP.vidPlaying = false;
        if (icon)   icon.style.cssText = '';
        if (status) { status.textContent = 'ENDED'; status.style.color = 'var(--muted)'; }
        if (hint)   hint.textContent = 'Click to replay';
        showAlert('Lesson complete! Great work.', 'success');
      }
    }, 100);
  } else {
    clearInterval(APP.vidInterval);
    APP.vidPlaying = false;
    if (icon)   icon.style.cssText = '';
    if (status) { status.textContent = 'PAUSED'; status.style.color = 'var(--y)'; }
  }
}

function seekVideo(e) {
  var bar  = document.getElementById('vid-prog-bar');
  var rect = bar.getBoundingClientRect();
  APP.vidTime = Math.floor(((e.clientX - rect.left) / rect.width) * APP.vidDuration);
  updateVideoUI();
}

function skipVideo(s) {
  APP.vidTime = Math.max(0, Math.min(APP.vidDuration, APP.vidTime + s));
  updateVideoUI();
}

function switchLesson(el, idx) {
  if (APP.vidPlaying) toggleVideo();
  APP.vidTime     = 0;
  APP.vidDuration = LESSON_DATA[idx].duration;
  document.querySelectorAll('.pl-item').forEach(function (i) { i.classList.remove('active'); });
  el.classList.add('active');
  var titleEl  = document.getElementById('vs-title');
  var aboutT   = document.getElementById('lesson-about-title');
  var aboutD   = document.getElementById('lesson-about-desc');
  if (titleEl) titleEl.textContent = 'Lesson ' + (idx + 1) + ': ' + LESSON_DATA[idx].title;
  if (aboutT)  aboutT.textContent  = LESSON_DATA[idx].title;
  if (aboutD)  aboutD.textContent  = LESSON_DATA[idx].about;
  var statusEl = document.getElementById('vid-status-lbl');
  if (statusEl) { statusEl.textContent = 'STOPPED'; statusEl.style.color = 'var(--muted)'; }
  updateVideoUI();
}


/* ─────────────────────────────────────
   THEORY QUIZ  (keydown / keypress / keyup)
───────────────────────────────────── */
function initQuiz() {
  APP.quiz = { index: 0, score: 0, answered: 0, locked: false };
  renderQuizQuestion();
}

function renderQuizQuestion() {
  if (APP.quiz.index >= QUIZ_QUESTIONS.length) {
    showQuizResult();
    return;
  }
  var q = QUIZ_QUESTIONS[APP.quiz.index];
  document.getElementById('quiz-question').textContent   = q.q;
  document.getElementById('q-counter').textContent       = 'Question ' + (APP.quiz.index + 1) + ' of ' + QUIZ_QUESTIONS.length;
  document.getElementById('q-score-lbl').textContent     = 'Score: ' + APP.quiz.score + ' / ' + APP.quiz.answered;
  document.getElementById('quiz-prog-fill').style.width  = ((APP.quiz.index + 1) / QUIZ_QUESTIONS.length * 100) + '%';
  document.getElementById('quiz-next-btn').disabled      = true;
  document.getElementById('quiz-feedback').textContent   = '';
  APP.quiz.locked = false;

  var container = document.getElementById('quiz-options');
  container.innerHTML = '';
  ['A','B','C','D'].forEach(function (k, i) {
    var el = document.createElement('div');
    el.className = 'quiz-opt';
    el.innerHTML = '<div class="opt-key">' + k + '</div>' + q.opts[i];
    el.onclick   = function () { submitAnswer(i); };
    container.appendChild(el);
  });
}

function submitAnswer(i) {
  if (APP.quiz.locked) return;
  APP.quiz.locked = true;
  APP.quiz.answered++;
  var q    = QUIZ_QUESTIONS[APP.quiz.index];
  var opts = document.querySelectorAll('.quiz-opt');
  opts.forEach(function (o, idx) {
    o.onclick = null;
    if (idx === q.ans)  o.classList.add('correct');
    else if (idx === i) o.classList.add('wrong');
  });
  var fb = document.getElementById('quiz-feedback');
  if (i === q.ans) {
    APP.quiz.score++;
    fb.textContent = '✓ Correct!';
    fb.style.color = 'var(--green)';
  } else {
    fb.textContent = '✗ Incorrect. The correct answer is ' + ['A','B','C','D'][q.ans] + '.';
    fb.style.color = 'var(--red)';
  }
  document.getElementById('q-score-lbl').textContent = 'Score: ' + APP.quiz.score + ' / ' + APP.quiz.answered;
  document.getElementById('quiz-next-btn').disabled   = false;
}

function nextQuizQuestion() {
  APP.quiz.index++;
  renderQuizQuestion();
}

function showQuizResult() {
  var pct  = Math.round(APP.quiz.score / QUIZ_QUESTIONS.length * 100);
  var pass = pct >= 75;
  document.getElementById('quiz-options').innerHTML = '';
  document.getElementById('quiz-question').innerHTML =
    '<div style="text-align:center;padding:24px 0;">' +
    '<div style="font-size:52px;margin-bottom:14px;">' + (pass ? '🏆' : '📚') + '</div>' +
    '<div style="font-family:var(--display);font-size:60px;letter-spacing:.06em;color:var(--y);">' + pct + '%</div>' +
    '<div style="font-size:16px;margin:8px 0;">' + APP.quiz.score + ' out of ' + QUIZ_QUESTIONS.length + ' correct</div>' +
    '<div style="font-size:13px;color:var(--muted);margin-bottom:20px;">' + (pass ? 'Excellent! You\'re ready for the LTO exam.' : 'Keep practicing — aim for 75% or higher.') + '</div>' +
    '<button class="btn btn-yellow" onclick="initQuiz()">Retake Quiz</button>' +
    '</div>';
  document.getElementById('q-counter').textContent = 'Quiz Complete';
  document.getElementById('quiz-next-btn').disabled = true;
  if (pass) showAlert('Great score — ' + pct + '%! You\'re on track for the LTO exam.', 'success');
}

/* Keyboard navigation for quiz (keydown / keyup) */
document.addEventListener('keydown', function (e) {
  var quizPage = document.getElementById('page-quiz');
  if (!quizPage || !quizPage.classList.contains('active')) return;
  var map = { a: 0, b: 1, c: 2, d: 3 };
  var key = e.key.toLowerCase();
  if (!APP.quiz.locked && map[key] !== undefined) submitAnswer(map[key]);
  if (e.key === 'Enter' && !document.getElementById('quiz-next-btn').disabled) nextQuizQuestion();
});


/* ─────────────────────────────────────
   PROFILE — SAVE  (submit event)
───────────────────────────────────── */
function saveProfile() {
  var fname = document.getElementById('pf-fname').value.trim();
  var lname = document.getElementById('pf-lname').value.trim();
  if (!fname) { showAlert('First name cannot be empty.', 'error'); return; }
  var fullName = fname + (lname ? ' ' + lname : '');
  var initials = fullName.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  document.getElementById('psb-av').textContent      = initials;
  document.getElementById('psb-name').textContent    = fullName;
  document.getElementById('p-firstname').textContent = fname;
  document.getElementById('profile-av').textContent  = initials;
  document.getElementById('profile-fullname').textContent = fullName;
  showAlert('Profile updated successfully.', 'success');
}


/* ─────────────────────────────────────
   WINDOW EVENTS — scroll / resize / load
───────────────────────────────────── */
function updateWindowState() {
  var st   = window.scrollY || 0;
  var maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  var pct  = Math.round(st / maxS * 100);

  /* scroll progress bar */
  document.getElementById('scroll-bar').style.width = pct + '%';

  /* navbar shadow */
  var hdr = document.getElementById('pub-header');
  if (hdr) hdr.classList.toggle('scrolled', st > 20);

  /* window size in portal topbar */
  var wl = document.getElementById('win-size-lbl');
  if (wl) wl.textContent = window.innerWidth + '×' + window.innerHeight;

  /* hero parallax layers */
  var hg = document.getElementById('heroGrid');
  var hi = document.getElementById('heroInner');
  if (hg) hg.style.transform = 'translateY(' + (st * 0.18) + 'px)';
  if (hi) hi.style.transform = 'translateY(' + (st * 0.28) + 'px)';

  /* parallax banner — 3 layers at different speeds */
  var banner = document.getElementById('parallax-banner');
  if (banner) {
    var off = -banner.getBoundingClientRect().top;
    var pb  = document.getElementById('pBg');
    var pg  = document.getElementById('pGrid');
    var pr  = document.getElementById('pRoad');
    var pc  = document.getElementById('pContent');
    if (pb) pb.style.transform = 'translateY(' + (off * 0.12) + 'px)';
    if (pg) pg.style.transform = 'translateY(' + (off * 0.20) + 'px)';
    if (pr) pr.style.transform = 'translateY(' + (off * 0.32) + 'px)';
    if (pc) pc.style.transform = 'translateY(' + (off * -0.10) + 'px)';
  }

  /* scroll-reveal */
  document.querySelectorAll('.rev:not(.in)').forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight - 70) el.classList.add('in');
  });
}

window.addEventListener('scroll', updateWindowState, { passive: true });

window.addEventListener('resize', function () {
  APP.resizeCount++;
  updateWindowState();
});

window.addEventListener('load', function () {
  updateWindowState();
  setTimeout(updateWindowState, 120);
});

/* Sidebar keyboard shortcuts */
document.addEventListener('keydown', function(e) {
  const key = e.key.toLowerCase();
  if (key === 'c') {
    e.preventDefault();
    closeSidebar();
  } else if (key === 'o') {
    e.preventDefault();
    toggleSidebar();
  }
});

/* initial run */
updateWindowState();
