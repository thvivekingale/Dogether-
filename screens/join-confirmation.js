// ============================================
// Join Confirmation — Bottom Sheet
// ============================================

import { PLANS, USERS, INTENTS } from '../data.js';
import { openBottomSheet, confirmJoin } from '../main.js';

export function renderJoinConfirmation(planId) {
  const plan = PLANS.find(p => p.id === planId) || PLANS[0];
  const host = USERS[plan.hostId];
  const intent = INTENTS[plan.intent];
  
  openBottomSheet((content) => {
    content.innerHTML = `
      <div style="padding-top:8px">
        <p class="join-confirm-text">You're joining ${host.firstName}'s <span style="color:${intent.color}">${intent.label}</span> plan</p>
        
        <div class="join-confirm-summary">
          <span class="material-symbols-rounded filled" style="font-size:32px;color:${intent.color}">${intent.icon}</span>
          <div style="flex:1">
            <p class="text-subheading" style="margin-bottom:4px">${plan.title}</p>
            <div class="flex items-center gap-3">
              <span class="text-caption flex items-center gap-1">
                <span class="material-symbols-rounded" style="font-size:14px">schedule</span>
                ${plan.timeRelative}
              </span>
              <span class="text-caption flex items-center gap-1">
                <span class="material-symbols-rounded" style="font-size:14px">near_me</span>
                ${plan.neighborhood}
              </span>
            </div>
          </div>
        </div>
        
        <div style="padding:12px 16px;background:var(--surface-elevated);border-radius:var(--radius-md);margin-bottom:24px">
          <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-rounded filled" style="font-size:16px;color:var(--semantic-info)">info</span>
            <span class="text-caption" style="color:var(--semantic-info);font-weight:600">What happens next</span>
          </div>
          <ul style="list-style:none;padding:0;margin:0">
            <li class="text-caption" style="padding:4px 0;display:flex;align-items:flex-start;gap:8px">
              <span class="material-symbols-rounded" style="font-size:14px;color:var(--text-tertiary);margin-top:1px">check</span>
              You'll be added to the group chat
            </li>
            <li class="text-caption" style="padding:4px 0;display:flex;align-items:flex-start;gap:8px">
              <span class="material-symbols-rounded" style="font-size:14px;color:var(--text-tertiary);margin-top:1px">check</span>
              An icebreaker question will get the conversation started
            </li>
            <li class="text-caption" style="padding:4px 0;display:flex;align-items:flex-start;gap:8px">
              <span class="material-symbols-rounded" style="font-size:14px;color:var(--text-tertiary);margin-top:1px">check</span>
              You can leave anytime before the meetup
            </li>
          </ul>
        </div>
        
        <button class="btn btn-primary btn-full" id="confirm-join-btn" style="margin-bottom:12px">
          <span class="material-symbols-rounded filled" style="font-size:18px;color:white">check_circle</span>
          Confirm Join
        </button>
        <button class="btn btn-ghost btn-full" id="cancel-join-btn">Cancel</button>
      </div>
    `;
    
    content.querySelector('#confirm-join-btn')?.addEventListener('click', () => {
      confirmJoin(planId);
    });
    
    content.querySelector('#cancel-join-btn')?.addEventListener('click', () => {
      import('../main.js').then(({ closeBottomSheet }) => closeBottomSheet());
    });
  });
}
