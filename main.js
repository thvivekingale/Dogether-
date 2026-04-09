// ============================================
// DOGETHER — Main App Shell
// Routing, tab nav, time-of-day, global state
// ============================================

import { PLANS, USERS, CURRENT_USER, INTENTS, NOTIFICATIONS } from './data.js';
import { renderHomeFeed } from './screens/home-feed.js';
import { renderPlanDetail } from './screens/plan-detail.js';
import { renderCreatePlan } from './screens/create-plan.js';
import { renderGroupChat } from './screens/group-chat.js';
import { renderDiscoveryMap } from './screens/discovery-map.js';
import { renderProfile } from './screens/profile.js';
import { renderNotifications } from './screens/notifications.js';
import { renderMeetupConfirmed } from './screens/meetup-confirmed.js';
import { renderJoinConfirmation } from './screens/join-confirmation.js';
import { renderMemoryWall } from './screens/memory-wall.js';
import { showToast } from './components/toast.js';

// ---- Global State ----
export const state = {
  currentScreen: 'home',
  previousScreen: null,
  activeFilter: 'all',
  joinedPlans: new Set(),
  selectedPlanId: null,
  mapInstance: null,
};

// ---- Time-of-Day Ambient System ----
function setTimeAmbient() {
  const hour = new Date().getHours();
  const app = document.getElementById('app');
  
  // Remove all time classes
  app.classList.remove('time-morning', 'time-afternoon', 'time-evening', 'time-night', 'time-deep-night');
  
  if (hour >= 6 && hour < 12) {
    app.classList.add('time-morning');
  } else if (hour >= 12 && hour < 17) {
    app.classList.add('time-afternoon');
  } else if (hour >= 17 && hour < 22) {
    app.classList.add('time-evening');
  } else if (hour >= 22 || hour < 2) {
    app.classList.add('time-night');
  } else {
    app.classList.add('time-deep-night');
  }
}

// ---- Screen Navigation ----
export function navigateTo(screen, data = {}) {
  state.previousScreen = state.currentScreen;
  state.currentScreen = screen;
  
  const container = document.getElementById('screen-container');
  const tabNav = document.getElementById('tab-nav');
  
  // Update tab states
  const primaryTabs = ['home', 'map', 'create', 'notifications', 'profile'];
  const isSecondary = !primaryTabs.includes(screen);
  
  // Show/hide tab nav
  if (['chat', 'plan-detail', 'meetup-confirmed', 'memory-wall'].includes(screen)) {
    tabNav.style.transform = 'translateY(100%)';
  } else {
    tabNav.style.transform = 'translateY(0)';
  }
  
  // Update active tab
  document.querySelectorAll('.tab-item').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === screen);
  });
  
  // Render screen
  renderScreen(screen, data);
}

function renderScreen(screen, data) {
  const container = document.getElementById('screen-container');
  
  // Fade out current
  const current = container.querySelector('.screen.active');
  if (current) {
    current.classList.remove('active');
    setTimeout(() => {
      if (!current.classList.contains('active')) {
        current.remove();
      }
    }, 300);
  }
  
  // Create new screen
  const screenEl = document.createElement('div');
  screenEl.className = 'screen';
  screenEl.id = `screen-${screen}`;
  
  switch (screen) {
    case 'home':
      renderHomeFeed(screenEl);
      break;
    case 'map':
      renderDiscoveryMap(screenEl);
      break;
    case 'create':
      renderCreatePlan(screenEl);
      break;
    case 'notifications':
      renderNotifications(screenEl);
      break;
    case 'profile':
      renderProfile(screenEl);
      break;
    case 'plan-detail':
      renderPlanDetail(screenEl, data.planId);
      break;
    case 'chat':
      renderGroupChat(screenEl, data.planId);
      break;
    case 'meetup-confirmed':
      renderMeetupConfirmed(screenEl, data.planId);
      break;
    case 'memory-wall':
      renderMemoryWall(screenEl);
      break;
    default:
      screenEl.innerHTML = `<div class="flex flex-col items-center justify-center" style="height:100%">
        <span class="material-symbols-rounded lg" style="font-size:48px;color:var(--text-tertiary)">construction</span>
        <p class="text-body" style="color:var(--text-tertiary);margin-top:16px">Coming soon</p>
      </div>`;
  }
  
  container.appendChild(screenEl);
  
  // Force reflow then activate
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      screenEl.classList.add('active');
    });
  });
}

// ---- Join Plan Flow ----
export function joinPlan(planId) {
  renderJoinConfirmation(planId);
}

export function confirmJoin(planId) {
  state.joinedPlans.add(planId);
  
  // Close bottom sheet
  closeBottomSheet();
  
  // Navigate to meetup confirmed
  setTimeout(() => {
    navigateTo('meetup-confirmed', { planId });
  }, 200);
}

// ---- Bottom Sheet System ----
export function openBottomSheet(contentFn) {
  // Remove existing
  closeBottomSheet();
  
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.id = 'sheet-backdrop';
  
  const sheet = document.createElement('div');
  sheet.className = 'bottom-sheet';
  sheet.id = 'active-sheet';
  
  sheet.innerHTML = `<div class="sheet-handle"></div><div class="sheet-content"></div>`;
  
  document.getElementById('app').appendChild(backdrop);
  document.getElementById('app').appendChild(sheet);
  
  // Render content
  const content = sheet.querySelector('.sheet-content');
  contentFn(content);
  
  // Animate in
  requestAnimationFrame(() => {
    backdrop.classList.add('visible');
    sheet.classList.add('open');
  });
  
  // Close on backdrop click
  backdrop.addEventListener('click', closeBottomSheet);
  
  // Swipe to dismiss on handle
  let startY = 0;
  const handle = sheet.querySelector('.sheet-handle');
  handle.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientY;
  });
  handle.addEventListener('touchmove', (e) => {
    const diff = e.touches[0].clientY - startY;
    if (diff > 0) {
      sheet.style.transform = `translateX(-50%) translateY(${diff}px)`;
    }
  });
  handle.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientY - startY;
    if (diff > 100) {
      closeBottomSheet();
    } else {
      sheet.style.transform = '';
    }
  });
}

export function closeBottomSheet() {
  const backdrop = document.getElementById('sheet-backdrop');
  const sheet = document.getElementById('active-sheet');
  
  if (backdrop) {
    backdrop.classList.remove('visible');
    setTimeout(() => backdrop.remove(), 300);
  }
  if (sheet) {
    sheet.classList.remove('open');
    setTimeout(() => sheet.remove(), 350);
  }
}

// ---- Celebration Particles ----
export function launchParticles() {
  const container = document.createElement('div');
  container.className = 'particle-container';
  document.getElementById('app').appendChild(container);
  
  const colors = ['#C4603A', '#D4714B', '#C49A5A', '#F2E8DF', '#5B9A6F'];
  
  for (let i = 0; i < 40; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${-20 + Math.random() * 30}%`;
    particle.style.background = colors[Math.floor(Math.random() * colors.length)];
    particle.style.width = `${4 + Math.random() * 8}px`;
    particle.style.height = `${4 + Math.random() * 8}px`;
    particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    particle.style.animationDelay = `${Math.random() * 0.5}s`;
    particle.style.animationDuration = `${1 + Math.random() * 1}s`;
    container.appendChild(particle);
  }
  
  setTimeout(() => container.remove(), 2500);
}

// ---- Initialize App ----
function init() {
  // Set ambient
  setTimeAmbient();
  setInterval(setTimeAmbient, 60000); // Check every minute
  
  // Tab navigation
  document.querySelectorAll('.tab-item').forEach(tab => {
    tab.addEventListener('click', () => {
      const screen = tab.dataset.tab;
      if (screen === 'create') {
        // Open create plan as screen
        navigateTo('create');
        return;
      }
      navigateTo(screen);
    });
  });
  
  // Add tab nav transition  
  const tabNav = document.getElementById('tab-nav');
  tabNav.style.transition = 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)';
  
  // Load initial screen
  navigateTo('home');
}

// Start
document.addEventListener('DOMContentLoaded', init);
