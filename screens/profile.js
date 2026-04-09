// ============================================
// Profile Screen
// ============================================

import { CURRENT_USER, MEMORIES, USERS } from '../data.js';
import { createAvatarWithRing } from '../components/trust-ring.js';
import { renderBadges } from '../components/badge.js';
import { navigateTo } from '../main.js';

export function renderProfile(container) {
  const user = CURRENT_USER;
  
  container.innerHTML = `
    <!-- Header -->
    <div class="screen-header screen-header-blur">
      <div style="width:44px"></div>
      <span class="header-title">Profile</span>
      <button class="btn-icon" id="profile-settings">
        <span class="material-symbols-rounded">settings</span>
      </button>
    </div>
    
    <!-- Profile Header -->
    <div class="profile-header">
      <div class="profile-avatar-wrapper">
        ${createAvatarWithRing(user, 80)}
      </div>
      <h2 class="profile-name">${user.name === 'You' ? 'Your Profile' : user.name}</h2>
      <div class="flex items-center gap-2" style="margin-top:4px">
        <span class="text-caption">Trust Score: ${user.trustScore}</span>
        <span class="material-symbols-rounded filled" style="font-size:16px;color:${user.trustScore >= 80 ? 'var(--semantic-success)' : user.trustScore >= 60 ? 'var(--semantic-caution)' : 'var(--semantic-neutral)'}">shield</span>
      </div>
      
      <p class="profile-bio">${user.bio}</p>
      
      <div class="profile-badges">
        ${renderBadges(user.badges)}
        ${user.badges.length === 0 ? '<span class="text-caption">Complete meetups to earn badges</span>' : ''}
      </div>
      
      <div class="profile-stats">
        <div class="profile-stat">
          <div class="profile-stat-value">${user.meetupsCompleted}</div>
          <div class="profile-stat-label">Meetups</div>
        </div>
        <div class="profile-stat">
          <div class="profile-stat-value">${user.meetupsHosted}</div>
          <div class="profile-stat-label">Hosted</div>
        </div>
        <div class="profile-stat">
          <div class="profile-stat-value">${user.rating || '—'}</div>
          <div class="profile-stat-label">Rating</div>
        </div>
      </div>
    </div>
    
    <div class="divider" style="margin:0 20px"></div>
    
    <!-- Interests -->
    <div style="padding:16px 20px">
      <h3 class="text-label mb-3">Interests</h3>
      <div class="profile-interests" style="padding:0">
        ${user.interests.map(interest => `
          <span class="tag">${interest}</span>
        `).join('')}
      </div>
    </div>
    
    <div class="divider" style="margin:0 20px"></div>
    
    <!-- Explorer Mode Toggle -->
    <div style="padding:16px 20px">
      <div class="flex items-center justify-between" style="padding:14px 16px;background:var(--surface-card);border-radius:var(--radius-md);border:1px solid rgba(107,95,86,0.15)">
        <div class="flex items-center gap-3">
          <span class="material-symbols-rounded filled" style="color:var(--semantic-info)">flight_takeoff</span>
          <div>
            <span class="text-body" style="font-weight:600">Explorer Mode</span>
            <span class="text-caption" style="display:block">Show me plans from local guides</span>
          </div>
        </div>
        <div class="toggle-switch" id="explorer-toggle">
          <div class="toggle-track" style="width:44px;height:24px;border-radius:12px;background:var(--surface-elevated);position:relative;cursor:pointer;transition:background 200ms">
            <div class="toggle-thumb" style="width:20px;height:20px;border-radius:50%;background:var(--text-tertiary);position:absolute;top:2px;left:2px;transition:all 200ms;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="divider" style="margin:0 20px"></div>
    
    <!-- Memory Wall -->
    <div style="padding:16px 20px 8px">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-label">Memory Wall</h3>
        <span class="text-caption">${MEMORIES.length} memories</span>
      </div>
    </div>
    
    <div class="memory-grid" id="memory-grid">
      ${MEMORIES.map(mem => `
        <div class="memory-grid-item" data-memory-id="${mem.id}">
          <img src="${mem.photo}" alt="${mem.caption}" onerror="this.parentElement.style.background='var(--surface-elevated)'" />
        </div>
      `).join('')}
    </div>
    
    <!-- Emergency Contact / Settings Section -->
    <div style="padding:24px 20px">
      <div class="flex flex-col gap-2">
        <button class="btn btn-secondary btn-full" id="emergency-contact-btn">
          <span class="material-symbols-rounded filled" style="font-size:18px;color:var(--semantic-danger)">emergency_share</span>
          Emergency Contact
        </button>
        <button class="btn btn-ghost btn-full" style="color:var(--semantic-danger);font-size:13px">
          <span class="material-symbols-rounded" style="font-size:18px;color:var(--semantic-danger)">logout</span>
          Sign Out
        </button>
      </div>
    </div>
    
    <div style="height:80px"></div>
  `;
  
  // Toggle Explorer Mode
  const toggle = container.querySelector('#explorer-toggle');
  let explorerActive = false;
  toggle?.addEventListener('click', () => {
    explorerActive = !explorerActive;
    const track = toggle.querySelector('.toggle-track');
    const thumb = toggle.querySelector('.toggle-thumb');
    if (explorerActive) {
      track.style.background = 'var(--accent-primary)';
      thumb.style.left = '22px';
      thumb.style.background = 'white';
    } else {
      track.style.background = 'var(--surface-elevated)';
      thumb.style.left = '2px';
      thumb.style.background = 'var(--text-tertiary)';
    }
  });
  
  // Memory tap
  container.querySelectorAll('.memory-grid-item').forEach(item => {
    item.addEventListener('click', () => {
      const memId = item.dataset.memoryId;
      const mem = MEMORIES.find(m => m.id === memId);
      if (mem) showMemoryOverlay(container, mem);
    });
  });
}

function showMemoryOverlay(container, mem) {
  const participants = mem.participants.map(id => USERS[id]).filter(Boolean);
  
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:500;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;animation:fade-in 200ms ease';
  
  overlay.innerHTML = `
    <button class="btn-icon" style="position:absolute;top:16px;right:16px" id="close-memory-overlay">
      <span class="material-symbols-rounded" style="color:var(--text-primary)">close</span>
    </button>
    
    <div style="max-width:360px;width:100%">
      <div style="aspect-ratio:1;border-radius:var(--radius-lg);overflow:hidden;margin-bottom:16px">
        <img src="${mem.photo}" alt="${mem.caption}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.style.background='var(--surface-elevated)'" />
      </div>
      
      <p class="text-body" style="font-weight:600;margin-bottom:4px">${mem.caption}</p>
      <p class="text-caption" style="margin-bottom:12px">${mem.location} · ${mem.date}</p>
      
      <div class="flex items-center gap-2 mb-3">
        <span class="material-symbols-rounded filled" style="font-size:18px;color:var(--semantic-caution)">star</span>
        <span class="text-body" style="font-weight:600">${mem.rating}</span>
      </div>
      
      <div class="flex gap-2 mb-3">
        ${mem.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
      </div>
      
      <div class="flex items-center gap-2">
        <span class="text-caption">With:</span>
        ${participants.map(p => `
          <img src="${p.avatar}" alt="${p.firstName}" class="avatar avatar-sm" onerror="this.style.background='var(--surface-elevated)'" />
        `).join('')}
        <span class="text-caption">${participants.map(p => p.firstName).join(', ')}</span>
      </div>
    </div>
  `;
  
  document.getElementById('app').appendChild(overlay);
  
  overlay.querySelector('#close-memory-overlay').addEventListener('click', () => {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 200ms';
    setTimeout(() => overlay.remove(), 200);
  });
  
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.querySelector('#close-memory-overlay').click();
    }
  });
}
