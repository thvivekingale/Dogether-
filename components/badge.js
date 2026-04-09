// ============================================
// Badge Component
// ============================================

export function renderBadge(badge) {
  return `
    <span class="badge ${badge.class || ''}">
      <span class="material-symbols-rounded">${badge.icon}</span>
      ${badge.label}
    </span>
  `;
}

export function renderBadges(badges) {
  if (!badges || badges.length === 0) return '';
  return badges.map(renderBadge).join('');
}
