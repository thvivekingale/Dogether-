// ============================================
// Meetup Confirmed Screen
// ============================================

import { PLANS, USERS, INTENTS } from '../data.js';
import { navigateTo, launchParticles } from '../main.js';

export function renderMeetupConfirmed(container, planId) {
  const plan = PLANS.find(p => p.id === planId) || PLANS[0];
  const host = USERS[plan.hostId];
  const intent = INTENTS[plan.intent];
  
  container.classList.add('secondary');
  
  container.innerHTML = `
    <div class="confirmed-screen">
      <!-- Checkmark -->
      <div class="confirmed-check" id="confirmed-check">
        <span class="material-symbols-rounded">check</span>
      </div>
      
      <h1 class="confirmed-title">Meetup Confirmed</h1>
      <p class="confirmed-subtitle">You're joining ${host.firstName}'s ${intent.label.toLowerCase()} plan. The group chat is ready.</p>
      
      <!-- Plan Summary -->
      <div class="card" style="width:100%;max-width:320px;margin-bottom:32px;text-align:left">
        <div class="flex items-center gap-3 mb-3">
          <span class="material-symbols-rounded filled" style="font-size:24px;color:${intent.color}">${intent.icon}</span>
          <span class="text-subheading">${intent.label}</span>
        </div>
        <div class="flex items-center gap-2 mb-2">
          <span class="material-symbols-rounded sm" style="color:var(--text-tertiary)">schedule</span>
          <span class="text-caption">${plan.time}</span>
        </div>
        <div class="flex items-center gap-2 mb-2">
          <span class="material-symbols-rounded sm" style="color:var(--text-tertiary)">near_me</span>
          <span class="text-caption">${plan.venue}, ${plan.neighborhood}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="material-symbols-rounded sm" style="color:var(--text-tertiary)">person</span>
          <span class="text-caption">Hosted by ${host.firstName}</span>
        </div>
      </div>
      
      <!-- Action Buttons -->
      <button class="btn btn-primary btn-full" style="max-width:320px;margin-bottom:12px" id="go-to-chat">
        <span class="material-symbols-rounded" style="font-size:18px;color:white;font-variation-settings:'FILL' 1">chat</span>
        Open Group Chat
      </button>
      
      <button class="btn btn-secondary btn-full" style="max-width:320px" id="back-to-feed">
        Back to Feed
      </button>
      
      <!-- SOS Section -->
      <div class="flex flex-col items-center" style="margin-top:40px">
        <div class="sos-button" id="sos-btn">
          <span class="material-symbols-rounded" style="font-size:28px">emergency_share</span>
          <svg class="sos-progress" viewBox="0 0 72 72" id="sos-ring">
            <circle cx="36" cy="36" r="33" fill="none" stroke="rgba(184,84,80,0.2)" stroke-width="3" />
            <circle cx="36" cy="36" r="33" fill="none" stroke="var(--semantic-danger)" stroke-width="3" 
              stroke-dasharray="${2 * Math.PI * 33}" stroke-dashoffset="${2 * Math.PI * 33}"
              stroke-linecap="round" style="transform:rotate(-90deg);transform-origin:center;transition:stroke-dashoffset 50ms linear" id="sos-progress-ring" />
          </svg>
        </div>
        <span class="sos-label">Hold for 2s for SOS</span>
      </div>
      
      <!-- Safety check-in note -->
      <p class="text-caption" style="margin-top:16px;max-width:280px;text-align:center">
        We'll check in with you 90 minutes after the meetup starts. Stay safe.
      </p>
    </div>
  `;
  
  // Launch celebration particles
  setTimeout(() => launchParticles(), 400);
  
  // Go to chat
  container.querySelector('#go-to-chat')?.addEventListener('click', () => {
    navigateTo('chat', { planId });
  });
  
  // Back to feed
  container.querySelector('#back-to-feed')?.addEventListener('click', () => {
    navigateTo('home');
  });
  
  // SOS hold behavior
  const sosBtn = container.querySelector('#sos-btn');
  const sosRing = container.querySelector('#sos-progress-ring');
  const circumference = 2 * Math.PI * 33;
  let sosTimer = null;
  let sosStart = 0;
  
  function updateSOS() {
    const elapsed = Date.now() - sosStart;
    const progress = Math.min(elapsed / 2000, 1);
    sosRing.setAttribute('stroke-dashoffset', circumference * (1 - progress));
    
    if (progress >= 1) {
      // SOS activated
      import('../components/toast.js').then(({ showToast }) => {
        showToast('SOS sent to your emergency contact', 'error', 5000);
      });
      cancelSOS();
      return;
    }
    
    sosTimer = requestAnimationFrame(updateSOS);
  }
  
  function cancelSOS() {
    if (sosTimer) cancelAnimationFrame(sosTimer);
    sosRing.setAttribute('stroke-dashoffset', circumference);
    sosTimer = null;
  }
  
  sosBtn?.addEventListener('mousedown', () => { sosStart = Date.now(); updateSOS(); });
  sosBtn?.addEventListener('mouseup', cancelSOS);
  sosBtn?.addEventListener('mouseleave', cancelSOS);
  sosBtn?.addEventListener('touchstart', (e) => { e.preventDefault(); sosStart = Date.now(); updateSOS(); });
  sosBtn?.addEventListener('touchend', cancelSOS);
  sosBtn?.addEventListener('touchcancel', cancelSOS);
}
