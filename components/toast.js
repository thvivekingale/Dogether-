// ============================================
// Toast Component
// ============================================

export function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const iconMap = {
    success: 'check_circle',
    error: 'error',
    info: 'info',
  };
  
  toast.innerHTML = `
    <span class="material-symbols-rounded filled" style="font-size:20px;color:var(--semantic-${type === 'error' ? 'danger' : type})">${iconMap[type] || 'info'}</span>
    <span class="text-body" style="font-size:14px;flex:1">${message}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'toast-out 300ms var(--ease-out) forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
