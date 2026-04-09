// ============================================
// Memory Wall Creation Screen
// ============================================

import { navigateTo } from '../main.js';
import { showToast } from '../components/toast.js';

export function renderMemoryWall(container) {
  container.classList.add('secondary');
  
  let rating = 0;
  const selectedTags = new Set();
  
  container.innerHTML = `
    <div class="screen-header screen-header-blur">
      <button class="btn-icon" id="memory-back">
        <span class="material-symbols-rounded">arrow_back</span>
      </button>
      <span class="header-title">Share Memory</span>
      <div style="width:44px"></div>
    </div>
    
    <div style="padding:16px 20px 120px">
      <!-- Rating -->
      <div class="create-section">
        <h3 class="create-section-title">How was it?</h3>
        <div class="star-rating" id="star-rating">
          ${[1,2,3,4,5].map(n => `
            <span class="material-symbols-rounded" data-star="${n}" style="cursor:pointer">star</span>
          `).join('')}
        </div>
      </div>
      
      <!-- Quick Tags -->
      <div class="create-section">
        <h3 class="create-section-title">Tell us more</h3>
        <div class="quick-tags" id="quick-tags">
          ${['Good Time', 'Awkward Start But Worth It', 'Would Meet Again', 'Safe and Comfortable', 'Would Not Recommend'].map(tag => `
            <button class="quick-tag" data-tag="${tag}">${tag}</button>
          `).join('')}
        </div>
      </div>
      
      <!-- Photo Upload -->
      <div class="create-section">
        <h3 class="create-section-title">Add a Photo <span style="font-weight:400;text-transform:none;letter-spacing:0;font-size:11px;color:var(--text-tertiary)">(optional)</span></h3>
        <div id="photo-upload-area" style="aspect-ratio:1;max-width:200px;border-radius:var(--radius-lg);background:var(--surface-elevated);border:2px dashed rgba(107,95,86,0.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;transition:all 200ms">
          <span class="material-symbols-rounded" style="font-size:36px;color:var(--text-tertiary)">add_a_photo</span>
          <span class="text-caption">Tap to upload</span>
        </div>
      </div>
      
      <!-- Caption -->
      <div class="create-section">
        <h3 class="create-section-title">Caption <span style="font-weight:400;text-transform:none;letter-spacing:0;font-size:11px;color:var(--text-tertiary)">(optional)</span></h3>
        <textarea class="vibe-input" id="memory-caption" placeholder="A few words about this memory..." maxlength="100" style="min-height:48px"></textarea>
        <div class="char-count"><span id="mem-char-count">0</span>/100</div>
      </div>
    </div>
    
    <!-- Bottom Actions -->
    <div style="position:sticky;bottom:0;padding:12px 20px 24px;background:rgba(12,10,9,0.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:1px solid rgba(107,95,86,0.1)">
      <button class="btn btn-primary btn-full mb-2" id="share-memory-btn">
        <span class="material-symbols-rounded filled" style="font-size:18px;color:white">photo_library</span>
        Share Memory
      </button>
      <button class="btn btn-ghost btn-full" id="skip-memory-btn" style="font-size:13px">
        Skip — your trust score won't update
      </button>
    </div>
  `;
  
  // Star rating
  container.querySelectorAll('#star-rating .material-symbols-rounded').forEach(star => {
    star.addEventListener('click', () => {
      rating = parseInt(star.dataset.star);
      container.querySelectorAll('#star-rating .material-symbols-rounded').forEach(s => {
        const val = parseInt(s.dataset.star);
        if (val <= rating) {
          s.classList.add('active');
        } else {
          s.classList.remove('active');
        }
      });
    });
  });
  
  // Quick tags
  container.querySelectorAll('.quick-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      if (selectedTags.has(tag.dataset.tag)) {
        selectedTags.delete(tag.dataset.tag);
        tag.classList.remove('selected');
      } else {
        selectedTags.add(tag.dataset.tag);
        tag.classList.add('selected');
      }
    });
  });
  
  // Caption char count
  container.querySelector('#memory-caption')?.addEventListener('input', (e) => {
    container.querySelector('#mem-char-count').textContent = e.target.value.length;
  });
  
  // Photo upload mock
  container.querySelector('#photo-upload-area')?.addEventListener('click', () => {
    const area = container.querySelector('#photo-upload-area');
    area.innerHTML = `
      <img src="/assets/memory_chai.webp" alt="Uploaded photo" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius-lg)" onerror="this.parentElement.innerHTML='<span class=\\'material-symbols-rounded\\' style=\\'font-size:36px;color:var(--semantic-success)\\'>check_circle</span><span class=\\'text-caption\\' style=\\'color:var(--semantic-success)\\'>Photo added</span>'" />
    `;
    area.style.border = 'none';
  });
  
  // Share memory
  container.querySelector('#share-memory-btn')?.addEventListener('click', () => {
    showToast('Memory shared! Trust scores updated.', 'success');
    navigateTo('profile');
  });
  
  // Skip
  container.querySelector('#skip-memory-btn')?.addEventListener('click', () => {
    navigateTo('profile');
  });
  
  // Back
  container.querySelector('#memory-back')?.addEventListener('click', () => {
    navigateTo('profile');
  });
}
