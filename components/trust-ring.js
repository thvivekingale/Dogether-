// ============================================
// Trust Ring — SVG Trust Score Ring Component
// ============================================

export function createTrustRing(score, size = 44, strokeWidth = 3) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  
  let color;
  if (score >= 80) color = '#5B9A6F';
  else if (score >= 60) color = '#C49A5A';
  else color = '#6B5F56';
  
  return `
    <svg width="${size}" height="${size}" class="trust-ring" style="position:absolute;top:-${strokeWidth/2}px;left:-${strokeWidth/2}px;transform:rotate(-90deg)">
      <circle cx="${size/2}" cy="${size/2}" r="${radius}" fill="none" 
        stroke="rgba(107,95,86,0.15)" stroke-width="${strokeWidth}" />
      <circle cx="${size/2}" cy="${size/2}" r="${radius}" fill="none" 
        stroke="${color}" stroke-width="${strokeWidth}" 
        stroke-dasharray="${circumference}" 
        stroke-dashoffset="${circumference - progress}" 
        stroke-linecap="round" 
        style="transition: stroke-dashoffset 800ms cubic-bezier(0.16, 1, 0.3, 1)" />
    </svg>
  `;
}

export function createAvatarWithRing(user, size = 40) {
  const ringSize = size + 6;
  return `
    <div class="plan-card-host-avatar" style="position:relative;width:${ringSize}px;height:${ringSize}px;flex-shrink:0">
      ${createTrustRing(user.trustScore, ringSize)}
      <img src="${user.avatar}" alt="${user.name}" 
        class="avatar" style="width:${size}px;height:${size}px;position:absolute;top:3px;left:3px" 
        onerror="this.style.background='var(--surface-elevated)';this.alt='${user.firstName?.[0] || '?'}'" />
    </div>
  `;
}
