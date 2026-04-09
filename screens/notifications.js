// ============================================
// Notifications Screen
// ============================================

import { NOTIFICATIONS } from '../data.js';
import { navigateTo } from '../main.js';

export function renderNotifications(container) {
  container.innerHTML = `
    <div class="screen-header screen-header-blur">
      <div style="width:44px"></div>
      <span class="header-title">Notifications</span>
      <button class="btn-ghost" style="font-size:13px" id="mark-read-btn">Mark all read</button>
    </div>
    
    <div id="notifications-list">
      ${NOTIFICATIONS.map(notif => `
        <div class="notification-item ${notif.unread ? 'unread' : ''}" data-notif-id="${notif.id}">
          <div class="notification-icon" style="background:${notif.iconBg}">
            <span class="material-symbols-rounded filled" style="font-size:20px;color:${notif.iconColor}">${notif.icon}</span>
          </div>
          <div class="notification-content">
            <div class="notification-title">${notif.title}</div>
            <div class="notification-body">${notif.body}</div>
            <div class="notification-time">${notif.time}</div>
          </div>
          ${notif.unread ? '<div class="notification-dot"></div>' : ''}
        </div>
      `).join('')}
    </div>
    
    <div style="height:80px"></div>
  `;
  
  // Mark all read
  container.querySelector('#mark-read-btn')?.addEventListener('click', () => {
    container.querySelectorAll('.notification-item.unread').forEach(item => {
      item.classList.remove('unread');
      const dot = item.querySelector('.notification-dot');
      if (dot) dot.remove();
    });
    
    // Update badge count
    const badge = document.getElementById('notification-count');
    if (badge) badge.style.display = 'none';
  });
  
  // Click notification
  container.querySelectorAll('.notification-item').forEach(item => {
    item.addEventListener('click', () => {
      item.classList.remove('unread');
      const dot = item.querySelector('.notification-dot');
      if (dot) dot.remove();
      
      const notif = NOTIFICATIONS.find(n => n.id === item.dataset.notifId);
      if (notif?.actionPlanId) {
        navigateTo('plan-detail', { planId: notif.actionPlanId });
      }
    });
  });
}
