// ============================================
// Plan Detail Screen
// ============================================

import { PLANS, USERS, INTENTS, ICEBREAKERS, getInterestOverlap } from '../data.js';
import { createAvatarWithRing } from '../components/trust-ring.js';
import { renderBadges } from '../components/badge.js';
import { navigateTo, joinPlan, state } from '../main.js';

export function renderPlanDetail(container, planId) {
  const plan = PLANS.find(p => p.id === planId);
  if (!plan) return;
  
  const host = USERS[plan.hostId];
  const intent = INTENTS[plan.intent];
  const overlap = getInterestOverlap(plan.hostId);
  const participants = plan.participants.map(id => USERS[id]).filter(Boolean);
  const isJoined = state.joinedPlans.has(plan.id);
  const icebreaker = ICEBREAKERS[Math.floor(Math.random() * ICEBREAKERS.length)];
  
  container.classList.add('secondary');
  
  container.innerHTML = `
    <!-- Blurred Header -->
    <div class="plan-detail-header">
      <div class="plan-detail-header-bg" style="background-image:url('${host.avatar}');background-color:var(--surface-elevated)"></div>
      <div class="plan-detail-header-overlay"></div>
      <div class="plan-detail-header-content">
        <button class="btn-icon" id="detail-back" style="position:absolute;top:12px;left:4px">
          <span class="material-symbols-rounded" style="color:var(--text-primary)">arrow_back</span>
        </button>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
          <span class="material-symbols-rounded" style="font-size:36px;color:${intent.color};font-variation-settings:'FILL' 1">${intent.icon}</span>
          <span class="tag-intent" style="background:${intent.color}22;color:${intent.color}">${intent.label}</span>
        </div>
        <h1 class="plan-detail-title">${plan.title}</h1>
      </div>
    </div>
    
    <!-- Host Section -->
    <div class="plan-detail-section">
      <div class="plan-detail-host">
        ${createAvatarWithRing(host, 56)}
        <div class="plan-detail-host-info">
          <div class="flex items-center gap-2" style="margin-bottom:4px">
            <span class="text-subheading">${host.name}</span>
            ${host.verified ? '<span class="material-symbols-rounded filled" style="font-size:18px;color:var(--semantic-success)">verified</span>' : ''}
          </div>
          <div class="flex items-center gap-3" style="margin-bottom:8px">
            <span class="text-caption">${host.meetupsCompleted} meetups</span>
            <span style="color:var(--text-tertiary)">·</span>
            <span class="text-caption flex items-center gap-1">
              <span class="material-symbols-rounded filled" style="font-size:14px;color:var(--semantic-caution)">star</span>
              ${host.rating}
            </span>
          </div>
          <div class="plan-detail-badges">
            ${renderBadges(host.badges)}
          </div>
        </div>
      </div>
      
      <p class="text-body" style="color:var(--text-secondary);margin-top:16px;padding:12px 16px;background:var(--surface-elevated);border-radius:var(--radius-md)">${host.bio}</p>
    </div>
    
    <div class="divider" style="margin:0 20px"></div>
    
    <!-- Plan Info Grid -->
    <div class="plan-detail-section">
      <div class="plan-detail-info-grid">
        <div class="plan-detail-info-item">
          <span class="material-symbols-rounded">schedule</span>
          <div>
            <div class="plan-detail-info-label">When</div>
            <div class="plan-detail-info-value">${plan.time}</div>
          </div>
        </div>
        <div class="plan-detail-info-item">
          <span class="material-symbols-rounded">near_me</span>
          <div>
            <div class="plan-detail-info-label">Where</div>
            <div class="plan-detail-info-value">${plan.venue}</div>
          </div>
        </div>
        <div class="plan-detail-info-item">
          <span class="material-symbols-rounded">group</span>
          <div>
            <div class="plan-detail-info-label">Group Size</div>
            <div class="plan-detail-info-value">${participants.length + 1}/${plan.maxSize}</div>
          </div>
        </div>
        <div class="plan-detail-info-item">
          <span class="material-symbols-rounded">near_me</span>
          <div>
            <div class="plan-detail-info-label">Distance</div>
            <div class="plan-detail-info-value">${plan.distance}</div>
          </div>
        </div>
      </div>
    </div>
    
    ${plan.vibeNote ? `
    <div class="plan-detail-section" style="padding-top:0">
      <div style="padding:12px 16px;background:var(--surface-elevated);border-radius:var(--radius-md);border-left:3px solid ${intent.color}">
        <span class="text-label" style="color:${intent.color};margin-bottom:6px;display:block">Vibe Note</span>
        <p class="text-body" style="color:var(--text-secondary);font-style:italic">"${plan.vibeNote}"</p>
      </div>
    </div>
    ` : ''}
    
    <!-- Participants -->
    ${participants.length > 0 ? `
    <div class="plan-detail-section" style="padding-top:0">
      <h3 class="text-label mb-3">Who's In</h3>
      <div class="flex flex-col gap-3">
        ${participants.map(p => `
          <div class="flex items-center gap-3" style="padding:10px 14px;background:var(--surface-elevated);border-radius:var(--radius-md)">
            ${createAvatarWithRing(p, 36)}
            <div style="flex:1;min-width:0">
              <div class="flex items-center gap-1">
                <span class="text-body" style="font-weight:600">${p.firstName}</span>
                ${p.verified ? '<span class="material-symbols-rounded filled" style="font-size:14px;color:var(--semantic-success)">verified</span>' : ''}
              </div>
              <span class="text-caption">${p.interests.slice(0, 3).join(' · ')}</span>
            </div>
            <span class="text-micro" style="color:var(--text-tertiary)">Trust: ${p.trustScore}</span>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}
    
    <!-- Interest Overlap -->
    ${overlap.length > 0 ? `
    <div class="plan-detail-section" style="padding-top:0">
      <div class="interest-overlap">
        <span class="interest-overlap-label">You both like</span>
        <div class="interest-overlap-tags">
          ${overlap.map(tag => `<span class="tag" style="background:var(--accent-primary-muted);color:var(--accent-primary)">${tag}</span>`).join('')}
        </div>
      </div>
    </div>
    ` : ''}
    
    <!-- Icebreaker Preview -->
    <div class="plan-detail-section" style="padding-top:0">
      <div class="icebreaker-card">
        <span class="material-symbols-rounded icebreaker-icon">psychology</span>
        <span class="icebreaker-label">Icebreaker Preview</span>
        <p class="icebreaker-question">${icebreaker}</p>
      </div>
    </div>
    
    <div style="height:80px"></div>
    
    <!-- Sticky Bottom Bar -->
    <div class="plan-detail-bottom">
      ${isJoined 
        ? `<button class="btn btn-primary btn-full" id="detail-chat-btn">
            <span class="material-symbols-rounded" style="font-size:18px;color:white;font-variation-settings:'FILL' 1">chat</span>
            Open Group Chat
          </button>` 
        : `<button class="btn btn-primary btn-full" id="detail-join-btn">Join Plan</button>`
      }
      <button class="btn-icon" id="detail-share-btn">
        <span class="material-symbols-rounded">share</span>
      </button>
      <button class="btn-icon" id="detail-report-btn">
        <span class="material-symbols-rounded">flag</span>
      </button>
    </div>
  `;
  
  // Events
  container.querySelector('#detail-back')?.addEventListener('click', () => {
    navigateTo(state.previousScreen || 'home');
  });
  
  container.querySelector('#detail-join-btn')?.addEventListener('click', () => {
    joinPlan(plan.id);
  });
  
  container.querySelector('#detail-chat-btn')?.addEventListener('click', () => {
    navigateTo('chat', { planId: plan.id });
  });
}
