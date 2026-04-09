// ============================================
// Create Plan Screen
// ============================================

import { INTENTS } from '../data.js';
import { navigateTo } from '../main.js';
import { showToast } from '../components/toast.js';

export function renderCreatePlan(container) {
  const intentEntries = Object.entries(INTENTS);
  
  let selectedIntent = null;
  let selectedTime = null;
  let groupSize = 4;
  let vibeNote = '';
  
  container.innerHTML = `
    <div class="screen-header screen-header-blur">
      <button class="btn-icon" id="create-back">
        <span class="material-symbols-rounded">close</span>
      </button>
      <span class="header-title">Create Plan</span>
      <div style="width:44px"></div>
    </div>
    
    <div style="padding:0 20px 120px">
      <!-- Intent Selection -->
      <div class="create-section">
        <h3 class="create-section-title">What's the vibe?</h3>
        <div class="create-plan-grid" id="intent-grid">
          ${intentEntries.map(([key, intent]) => `
            <div class="create-intent-tile" data-intent="${key}">
              <span class="material-symbols-rounded" style="font-size:28px;color:${intent.color}">${intent.icon}</span>
              <span class="create-intent-tile-name">${intent.label}</span>
              <span class="create-intent-tile-desc">${intent.desc}</span>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Time -->
      <div class="create-section">
        <h3 class="create-section-title">When?</h3>
        <div class="create-time-options" id="time-options">
          <button class="create-time-btn" data-time="now">Now</button>
          <button class="create-time-btn" data-time="evening">This Evening</button>
          <button class="create-time-btn" data-time="tomorrow">Tomorrow</button>
          <button class="create-time-btn" data-time="custom">Custom</button>
        </div>
      </div>
      
      <!-- Location -->
      <div class="create-section">
        <h3 class="create-section-title">Where?</h3>
        <div style="padding:14px 16px;background:var(--surface-elevated);border-radius:var(--radius-md);display:flex;align-items:center;gap:12px;cursor:pointer;border:1px solid rgba(107,95,86,0.2)">
          <span class="material-symbols-rounded" style="color:var(--text-tertiary)">location_on</span>
          <div style="flex:1">
            <div class="text-body" style="font-weight:500">Let the group decide</div>
            <div class="text-caption">Algorithm suggests based on everyone's location</div>
          </div>
          <span class="material-symbols-rounded" style="font-size:18px;color:var(--text-tertiary)">chevron_right</span>
        </div>
      </div>
      
      <!-- Group Size -->
      <div class="create-section">
        <h3 class="create-section-title">Group Size</h3>
        <div style="padding:16px">
          <div style="display:flex;justify-content:space-between;margin-bottom:12px">
            ${[2,3,4,5].map(n => `
              <button class="create-time-btn size-btn ${n === groupSize ? 'selected' : ''}" data-size="${n}" style="width:56px;text-align:center;font-size:18px;font-weight:700">
                ${n}
              </button>
            `).join('')}
          </div>
          <div class="text-caption" id="size-note" style="text-align:center">
            ${groupSize >= 5 ? 'Smaller groups create stronger connections' : `Perfect size for a ${groupSize <= 3 ? 'intimate' : 'cozy'} meetup`}
          </div>
        </div>
      </div>
      
      <!-- Vibe Note -->
      <div class="create-section">
        <h3 class="create-section-title">Vibe Note <span style="font-weight:400;text-transform:none;letter-spacing:0;font-size:11px;color:var(--text-tertiary)">(optional)</span></h3>
        <textarea class="vibe-input" id="vibe-input" placeholder="E.g., First-years welcome, Looking for people who like silence while studying..." maxlength="100"></textarea>
        <div class="char-count"><span id="char-count">0</span>/100</div>
      </div>
      
      <!-- Live Preview -->
      <div class="live-preview" id="live-preview">
        <div class="live-preview-label">Live Preview</div>
        <div id="preview-content" style="color:var(--text-tertiary);font-size:13px">
          Select an intent to see your plan preview
        </div>
      </div>
    </div>
    
    <!-- Post Button -->
    <div style="position:sticky;bottom:64px;padding:12px 20px;background:rgba(12,10,9,0.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:1px solid rgba(107,95,86,0.1)">
      <button class="btn btn-primary btn-full" id="post-plan-btn" disabled style="opacity:0.5">Post Plan</button>
    </div>
  `;
  
  // Intent selection
  container.querySelectorAll('.create-intent-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      container.querySelectorAll('.create-intent-tile').forEach(t => t.classList.remove('selected'));
      tile.classList.add('selected');
      selectedIntent = tile.dataset.intent;
      updatePreview();
      checkReady();
    });
  });
  
  // Time selection
  container.querySelectorAll('.create-time-btn:not(.size-btn)').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('#time-options .create-time-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTime = btn.dataset.time;
      updatePreview();
      checkReady();
    });
  });
  
  // Group size
  container.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      groupSize = parseInt(btn.dataset.size);
      const note = container.querySelector('#size-note');
      note.textContent = groupSize >= 5 ? 'Smaller groups create stronger connections' : `Perfect size for a ${groupSize <= 3 ? 'intimate' : 'cozy'} meetup`;
      updatePreview();
    });
  });
  
  // Vibe note
  container.querySelector('#vibe-input')?.addEventListener('input', (e) => {
    vibeNote = e.target.value;
    container.querySelector('#char-count').textContent = vibeNote.length;
    updatePreview();
  });
  
  // Back
  container.querySelector('#create-back')?.addEventListener('click', () => {
    navigateTo('home');
  });
  
  // Post
  container.querySelector('#post-plan-btn')?.addEventListener('click', () => {
    showToast('Plan posted! Your people will find you.', 'success');
    navigateTo('home');
  });
  
  function checkReady() {
    const btn = container.querySelector('#post-plan-btn');
    if (selectedIntent && selectedTime) {
      btn.disabled = false;
      btn.style.opacity = '1';
    }
  }
  
  function updatePreview() {
    const preview = container.querySelector('#preview-content');
    if (!selectedIntent) return;
    
    const intent = INTENTS[selectedIntent];
    const timeLabels = { now: 'Now', evening: 'This Evening', tomorrow: 'Tomorrow', custom: 'Custom Time' };
    
    preview.innerHTML = `
      <div class="flex items-center gap-2 mb-2">
        <span class="material-symbols-rounded" style="font-size:20px;color:${intent.color};font-variation-settings:'FILL' 1">${intent.icon}</span>
        <span style="font-weight:600;color:var(--text-primary)">${intent.label}</span>
        ${selectedTime ? `<span class="tag" style="margin-left:auto">${timeLabels[selectedTime] || ''}</span>` : ''}
      </div>
      ${vibeNote ? `<p style="color:var(--text-secondary);font-style:italic;font-size:13px">"${vibeNote}"</p>` : ''}
      <div class="flex items-center gap-3 mt-4" style="margin-top:8px">
        <span class="text-caption flex items-center gap-1">
          <span class="material-symbols-rounded" style="font-size:14px">group</span>
          ${groupSize} people max
        </span>
        <span class="text-caption flex items-center gap-1">
          <span class="material-symbols-rounded" style="font-size:14px">location_on</span>
          Group decides
        </span>
      </div>
    `;
  }
}
