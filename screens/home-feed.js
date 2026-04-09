// ============================================
// Home Feed Screen
// ============================================

import { PLANS, INTENTS, CURRENT_USER } from '../data.js';
import { renderPlanCard } from '../components/plan-card.js';
import { navigateTo, state } from '../main.js';

export function renderHomeFeed(container) {
  const intentEntries = Object.entries(INTENTS);
  
  container.innerHTML = `
    <!-- Header -->
    <div class="screen-header screen-header-blur">
      <div class="header-left">
        <span class="material-symbols-rounded" style="color:var(--accent-primary);font-variation-settings:'FILL' 1;font-size:20px">near_me</span>
        <span class="header-title">Koramangala</span>
        <span class="material-symbols-rounded" style="font-size:18px;color:var(--text-tertiary)">expand_more</span>
      </div>
      <div class="header-right">
        <button class="btn-icon" id="home-notif-btn">
          <span class="material-symbols-rounded">notifications</span>
          <span class="notification-badge" style="position:absolute;top:4px;right:4px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--accent-primary);color:white;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center">3</span>
        </button>
        <div style="width:34px;height:34px;border-radius:50%;background:var(--surface-elevated);overflow:hidden;cursor:pointer" id="home-avatar-btn">
          <img src="${CURRENT_USER.avatar}" alt="You" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='<span class=\\'material-symbols-rounded\\' style=\\'font-size:20px;color:var(--text-tertiary);display:flex;align-items:center;justify-content:center;height:100%\\'>person</span>'" />
        </div>
      </div>
    </div>
    
    <!-- Intent Filter Bar -->
    <div class="intent-filter-bar">
      <div class="h-scroll" id="intent-filters">
        <button class="intent-chip ${state.activeFilter === 'all' ? 'active' : ''}" data-filter="all">
          <span class="material-symbols-rounded" style="font-size:16px">apps</span>
          All
        </button>
        ${intentEntries.map(([key, intent]) => `
          <button class="intent-chip ${state.activeFilter === key ? 'active' : ''}" data-filter="${key}">
            <span class="material-symbols-rounded" style="font-size:16px;color:${state.activeFilter === key ? intent.color : ''}">${intent.icon}</span>
            ${intent.label}
          </button>
        `).join('')}
      </div>
    </div>
    
    <!-- FOMO Banner -->
    <div class="fomo-banner" id="fomo-banner">
      <span class="material-symbols-rounded filled" style="font-size:20px;color:var(--accent-primary)">local_fire_department</span>
      <span class="fomo-banner-text">3 people near you are going for chai this evening</span>
      <button class="btn-icon fomo-banner-dismiss" style="width:28px;height:28px;min-height:28px" id="fomo-dismiss">
        <span class="material-symbols-rounded" style="font-size:16px">close</span>
      </button>
    </div>
    
    <!-- Plan Cards List -->
    <div id="plan-cards-list" style="padding-bottom:100px"></div>
  `;
  
  // Render plan cards
  renderFilteredPlans(container);
  
  // Event: Intent filters
  container.querySelectorAll('.intent-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      state.activeFilter = chip.dataset.filter;
      container.querySelectorAll('.intent-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderFilteredPlans(container);
    });
  });
  
  // Event: Dismiss FOMO
  container.querySelector('#fomo-dismiss')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const banner = container.querySelector('#fomo-banner');
    banner.style.transform = 'translateX(-100%)';
    banner.style.opacity = '0';
    banner.style.transition = 'all 300ms var(--ease-out)';
    setTimeout(() => banner.style.display = 'none', 300);
  });
  
  // Event: Notification bell
  container.querySelector('#home-notif-btn')?.addEventListener('click', () => {
    navigateTo('notifications');
  });
  
  // Event: Profile avatar
  container.querySelector('#home-avatar-btn')?.addEventListener('click', () => {
    navigateTo('profile');
  });
}

function renderFilteredPlans(container) {
  const list = container.querySelector('#plan-cards-list');
  list.innerHTML = '';
  
  const filtered = state.activeFilter === 'all' 
    ? PLANS 
    : PLANS.filter(p => p.intent === state.activeFilter);
  
  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="flex flex-col items-center justify-center" style="padding:60px 20px;text-align:center">
        <span class="material-symbols-rounded" style="font-size:56px;color:var(--text-tertiary);margin-bottom:16px">search_off</span>
        <p class="text-subheading" style="color:var(--text-secondary);margin-bottom:8px">No plans for this vibe yet</p>
        <p class="text-caption">Be the first to create one. Your people are waiting.</p>
      </div>
    `;
    return;
  }
  
  filtered.forEach((plan, i) => {
    const card = renderPlanCard(plan);
    card.style.animationDelay = `${i * 80}ms`;
    list.appendChild(card);
  });
}
