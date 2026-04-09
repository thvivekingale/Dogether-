// ============================================
// Group Chat Screen
// ============================================

import { PLANS, USERS, CHAT_MESSAGES, INTENTS } from '../data.js';
import { navigateTo } from '../main.js';

export function renderGroupChat(container, planId) {
  const plan = PLANS.find(p => p.id === planId) || PLANS[0];
  const host = USERS[plan.hostId];
  const intent = INTENTS[plan.intent];
  const participants = plan.participants.map(id => USERS[id]).filter(Boolean);
  const allMembers = [host, ...participants];
  
  container.classList.add('secondary');
  
  container.innerHTML = `
    <!-- Chat Header -->
    <div class="chat-header">
      <div class="chat-header-info">
        <button class="btn-icon" id="chat-back" style="width:36px;height:36px;min-height:36px">
          <span class="material-symbols-rounded" style="font-size:22px;color:var(--text-primary)">arrow_back</span>
        </button>
        <div>
          <div class="flex items-center gap-2">
            <span class="material-symbols-rounded" style="font-size:18px;color:${intent.color};font-variation-settings:'FILL' 1">${intent.icon}</span>
            <span class="text-subheading" style="font-size:15px">${intent.label} · ${allMembers.length + 1} people</span>
          </div>
          <span class="chat-countdown" id="chat-countdown">Meetup in 2h 15m</span>
        </div>
      </div>
      <div class="chat-venue-pill" id="chat-venue">
        <span class="material-symbols-rounded">near_me</span>
        ${plan.venue}
      </div>
    </div>
    
    <!-- Safety Banner -->
    <div class="chat-safety-banner" id="safety-banner">
      <span class="material-symbols-rounded filled" style="font-size:18px;color:var(--semantic-info)">shield</span>
      <span style="flex:1">Meet in a public place. Do not share personal contact information before meeting.</span>
      <button class="btn-icon" style="width:24px;height:24px;min-height:24px" id="dismiss-safety">
        <span class="material-symbols-rounded" style="font-size:16px">close</span>
      </button>
    </div>
    
    <!-- Messages -->
    <div class="chat-messages" id="chat-messages">
      ${renderMessages()}
    </div>
    
    <!-- Input -->
    <div class="chat-input-container">
      <button class="btn-icon" style="width:36px;height:36px;min-height:36px">
        <span class="material-symbols-rounded">mood</span>
      </button>
      <input type="text" class="chat-input" id="chat-text-input" placeholder="Type a message..." />
      <button class="btn-icon" id="chat-send-btn" style="width:36px;height:36px;min-height:36px">
        <span class="material-symbols-rounded" id="send-icon">mic</span>
      </button>
    </div>
  `;
  
  // Back navigation
  container.querySelector('#chat-back')?.addEventListener('click', () => {
    navigateTo('home');
  });
  
  // Dismiss safety banner
  container.querySelector('#dismiss-safety')?.addEventListener('click', () => {
    const banner = container.querySelector('#safety-banner');
    banner.style.height = banner.offsetHeight + 'px';
    requestAnimationFrame(() => {
      banner.style.transition = 'all 300ms var(--ease-out)';
      banner.style.height = '0';
      banner.style.opacity = '0';
      banner.style.margin = '0';
      banner.style.padding = '0';
      banner.style.overflow = 'hidden';
    });
  });
  
  // Toggle mic/send icon
  const input = container.querySelector('#chat-text-input');
  const sendIcon = container.querySelector('#send-icon');
  
  input?.addEventListener('input', () => {
    sendIcon.textContent = input.value.trim() ? 'send' : 'mic';
    if (input.value.trim()) {
      sendIcon.style.color = 'var(--accent-primary)';
      sendIcon.style.fontVariationSettings = "'FILL' 1";
    } else {
      sendIcon.style.color = '';
      sendIcon.style.fontVariationSettings = '';
    }
  });
  
  // Send message
  container.querySelector('#chat-send-btn')?.addEventListener('click', () => {
    if (!input.value.trim()) return;
    
    const messagesEl = container.querySelector('#chat-messages');
    const msgEl = document.createElement('div');
    msgEl.className = 'chat-message chat-message-own';
    msgEl.innerHTML = `
      <div>
        <div class="chat-bubble chat-bubble-own">${input.value.trim()}</div>
        <div class="chat-message-time">Just now</div>
      </div>
    `;
    messagesEl.appendChild(msgEl);
    
    input.value = '';
    sendIcon.textContent = 'mic';
    sendIcon.style.color = '';
    sendIcon.style.fontVariationSettings = '';
    
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });
  
  // Enter to send
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      container.querySelector('#chat-send-btn').click();
    }
  });
  
  // Countdown timer
  let totalSeconds = 2 * 3600 + 15 * 60;
  const countdownEl = container.querySelector('#chat-countdown');
  setInterval(() => {
    totalSeconds = Math.max(0, totalSeconds - 1);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    countdownEl.textContent = `Meetup in ${h}h ${m}m`;
  }, 1000);
  
  // Scroll to bottom
  setTimeout(() => {
    const messagesEl = container.querySelector('#chat-messages');
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
  }, 100);
}

function renderMessages() {
  return CHAT_MESSAGES.map(msg => {
    if (msg.type === 'system') {
      return `<div class="chat-system-message">${msg.text}</div>`;
    }
    
    if (msg.type === 'icebreaker') {
      return `
        <div class="icebreaker-card" style="margin:8px 0 16px">
          <span class="icebreaker-label">Icebreaker</span>
          <p class="icebreaker-question" style="margin-bottom:16px">${msg.question}</p>
          <div class="flex flex-col gap-2">
            ${msg.responses.map(r => {
              const user = USERS[r.userId];
              return `
                <div class="flex items-center gap-2" style="padding:8px 12px;background:var(--surface-base);border-radius:var(--radius-md)">
                  <img src="${user.avatar}" alt="${user.firstName}" class="avatar avatar-sm" onerror="this.style.background='var(--surface-elevated)'" />
                  <div style="flex:1;min-width:0">
                    <span class="text-caption" style="font-weight:600;color:var(--text-primary)">${user.firstName}</span>
                    <p class="text-caption" style="color:var(--text-secondary)">${r.text}</p>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
    
    if (msg.type === 'message') {
      const user = USERS[msg.userId];
      const isOwn = msg.userId === 'you';
      
      return `
        <div class="chat-message ${isOwn ? 'chat-message-own' : ''}">
          ${!isOwn ? `<img src="${user.avatar}" alt="${user.firstName}" class="avatar avatar-sm" style="margin-top:4px" onerror="this.style.background='var(--surface-elevated)'" />` : ''}
          <div>
            ${!isOwn ? `<span class="text-micro" style="display:block;margin-bottom:2px;padding-left:4px">${user.firstName}</span>` : ''}
            <div class="chat-bubble ${isOwn ? 'chat-bubble-own' : 'chat-bubble-other'}">${msg.text}</div>
            <div class="chat-message-time">${msg.time}</div>
          </div>
        </div>
      `;
    }
    
    return '';
  }).join('');
}
