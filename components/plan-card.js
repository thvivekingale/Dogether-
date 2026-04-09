// ============================================
// Plan Card Component
// ============================================

import { USERS, INTENTS, getInterestOverlap } from '../data.js';
import { createAvatarWithRing } from './trust-ring.js';
import { navigateTo, joinPlan, state } from '../main.js';

export function renderPlanCard(plan) {
  const host = USERS[plan.hostId];
  const intent = INTENTS[plan.intent];
  const overlap = getInterestOverlap(plan.hostId);
  const isJoined = state.joinedPlans.has(plan.id);
  
  // Participant avatars
  const maxShow = 3;
  const participants = plan.participants.map(id => USERS[id]).filter(Boolean);
  const avatarStack = participants.slice(0, maxShow).map(p => 
    `<img src="${p.avatar}" alt="${p.firstName}" class="avatar avatar-sm" onerror="this.style.background='var(--surface-elevated)'" />`
  ).join('');
  const remaining = participants.length - maxShow;
  
  const card = document.createElement('div');
  card.className = 'plan-card';
  card.style.animation = 'slide-up 400ms var(--ease-out) forwards';
  card.style.opacity = '0';
  
  card.innerHTML = `
    <div class="plan-card-header">
      ${createAvatarWithRing(host)}
      <div class="plan-card-host-info">
        <div class="plan-card-host-name">
          ${host.firstName}
          ${host.verified ? '<span class="material-symbols-rounded" style="font-size:16px;color:var(--semantic-success);font-variation-settings:\'FILL\' 1">verified</span>' : ''}
        </div>
        <div class="plan-card-intent" style="color:${intent.color}">
          <span class="material-symbols-rounded" style="font-size:16px;color:${intent.color}">${intent.icon}</span>
          <span class="plan-card-intent-label">${intent.label}</span>
        </div>
      </div>
      ${plan.timeUrgent ? `<span class="tag" style="background:var(--accent-primary-muted);color:var(--accent-primary);font-size:11px;font-weight:600">
        <span class="material-symbols-rounded" style="font-size:12px;color:var(--accent-primary)">schedule</span>
        Soon
      </span>` : ''}
    </div>
    
    <p class="plan-card-description">${plan.description}</p>
    
    <div class="plan-card-meta">
      <span class="plan-card-meta-item">
        <span class="material-symbols-rounded">schedule</span>
        ${plan.timeRelative}
      </span>
      <span class="plan-card-meta-item">
        <span class="material-symbols-rounded">near_me</span>
        ${plan.neighborhood}
      </span>
      <span class="plan-card-distance">${plan.distance}</span>
    </div>
    
    ${overlap.length > 0 ? `
    <div class="plan-card-tags">
      ${overlap.map(tag => `<span class="tag"><span class="material-symbols-rounded" style="font-size:12px;color:var(--accent-primary)">favorite</span>${tag}</span>`).join('')}
    </div>
    ` : ''}
    
    <div class="plan-card-footer">
      <div class="plan-card-participants">
        <div class="avatar-stack">
          ${avatarStack}
          ${remaining > 0 ? `<span class="avatar-stack-count">+${remaining}</span>` : ''}
        </div>
        <span class="text-caption">${participants.length}/${plan.maxSize}</span>
      </div>
      <div class="plan-card-actions">
        <button class="btn btn-secondary btn-sm view-detail-btn" data-plan-id="${plan.id}">Details</button>
        ${isJoined 
          ? `<button class="btn btn-sm" style="background:var(--semantic-success);color:white" disabled>
              <span class="material-symbols-rounded" style="font-size:14px;color:white;font-variation-settings:'FILL' 1">check_circle</span>
              Joined
            </button>` 
          : `<button class="btn btn-primary btn-sm join-btn" data-plan-id="${plan.id}">Join Plan</button>`
        }
      </div>
    </div>
  `;
  
  // Event listeners
  card.querySelector('.view-detail-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    navigateTo('plan-detail', { planId: plan.id });
  });
  
  card.querySelector('.join-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    joinPlan(plan.id);
  });
  
  card.addEventListener('click', () => {
    navigateTo('plan-detail', { planId: plan.id });
  });
  
  return card;
}
