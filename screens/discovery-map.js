// ============================================
// Discovery Map Screen
// With dark warm tiles, heat layer, plan pins,
// gallery pins, pulsing upcoming pin, filters
// ============================================

import { PLANS, USERS, INTENTS, GALLERY_PINS, HEAT_ZONES, MEMORIES } from '../data.js';
import { navigateTo, joinPlan, state } from '../main.js';
import { createAvatarWithRing } from '../components/trust-ring.js';

let map = null;
let markers = [];
let heatElements = [];
let galleryMarkers = [];
let activeLayer = 'combined'; // plans, gallery, combined
let activeIntent = 'all';

export function renderDiscoveryMap(container) {
  container.innerHTML = `
    <div class="map-container" id="map-wrapper">
      <div id="leaflet-map" style="width:100%;height:100%;z-index:1"></div>
      
      <!-- Map Controls Overlay -->
      <div class="map-controls">
        <!-- Intent Filters -->
        <div class="h-scroll" style="padding:12px 20px" id="map-intent-filters">
          <button class="intent-chip active" data-filter="all" style="backdrop-filter:blur(12px);background:rgba(26,21,18,0.8)">
            <span class="material-symbols-rounded" style="font-size:16px">apps</span>
            All
          </button>
          ${Object.entries(INTENTS).map(([key, intent]) => `
            <button class="intent-chip" data-filter="${key}" style="backdrop-filter:blur(12px);background:rgba(26,21,18,0.8)">
              <span class="material-symbols-rounded" style="font-size:16px">${intent.icon}</span>
              ${intent.label}
            </button>
          `).join('')}
        </div>
      </div>
      
      <!-- Right Controls -->
      <div class="map-controls-right" style="top:80px">
        <button class="map-btn" id="map-layer-toggle" title="Toggle layers">
          <span class="material-symbols-rounded" style="font-variation-settings:'FILL' 0">layers</span>
        </button>
        <button class="map-btn" id="map-center-me" title="Center on me">
          <span class="material-symbols-rounded">my_location</span>
        </button>
      </div>
      
      <!-- Compact Plan Card (hidden by default) -->
      <div class="map-plan-card hidden" id="map-plan-card"></div>
    </div>
  `;
  
  // Initialize map after DOM is ready
  requestAnimationFrame(() => {
    setTimeout(() => initMap(container), 100);
  });
}

function initMap(container) {
  const mapEl = container.querySelector('#leaflet-map');
  if (!mapEl || !window.L) return;
  
  // Center on Koramangala, Bengaluru
  map = L.map(mapEl, {
    center: [12.9352, 77.6245],
    zoom: 14,
    zoomControl: false,
    attributionControl: false,
  });
  
  // Dark tile layer (CartoDB Dark Matter)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
  }).addTo(map);
  
  state.mapInstance = map;
  
  // Add heat layer
  addHeatLayer();
  
  // Add plan pins
  addPlanPins();
  
  // Add gallery pins
  addGalleryPins();
  
  // Intent filter
  container.querySelectorAll('#map-intent-filters .intent-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      container.querySelectorAll('#map-intent-filters .intent-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeIntent = chip.dataset.filter;
      updatePins();
    });
  });
  
  // Layer toggle
  const layerBtn = container.querySelector('#map-layer-toggle');
  layerBtn?.addEventListener('click', () => {
    const layers = ['combined', 'plans', 'gallery'];
    const idx = layers.indexOf(activeLayer);
    activeLayer = layers[(idx + 1) % layers.length];
    
    const icon = layerBtn.querySelector('.material-symbols-rounded');
    icon.textContent = activeLayer === 'plans' ? 'pin_drop' : activeLayer === 'gallery' ? 'photo_library' : 'layers';
    
    updatePins();
  });
  
  // Center on me
  container.querySelector('#map-center-me')?.addEventListener('click', () => {
    map.flyTo([12.9352, 77.6245], 15, { duration: 0.8 });
  });
}

function addHeatLayer() {
  if (!map) return;
  
  HEAT_ZONES.forEach(zone => {
    const circle = L.circle(zone.center, {
      radius: zone.radius,
      fillColor: '#C49A5A',
      fillOpacity: zone.intensity * 0.12,
      stroke: false,
      interactive: false,
    }).addTo(map);
    
    heatElements.push(circle);
    
    // Add a slightly larger, more transparent circle for glow effect
    const glow = L.circle(zone.center, {
      radius: zone.radius * 1.5,
      fillColor: '#C4603A',
      fillOpacity: zone.intensity * 0.04,
      stroke: false,
      interactive: false,
    }).addTo(map);
    
    heatElements.push(glow);
  });
}

function addPlanPins() {
  if (!map) return;
  
  PLANS.forEach((plan, index) => {
    const intent = INTENTS[plan.intent];
    const host = USERS[plan.hostId];
    const participants = plan.participants.map(id => USERS[id]).filter(Boolean);
    const isUpcoming = index === 2; // Make Rohan's Cubbon Park plan the pulsing one
    
    // Create custom icon
    const iconHtml = `
      <div class="map-pin ${isUpcoming ? 'map-pin-pulse' : ''}" style="position:relative">
        <div class="map-pin-body" style="background:${intent.color};${isUpcoming ? 'box-shadow:0 0 16px ' + intent.color + '60' : ''}">
          <span class="material-symbols-rounded" style="font-size:18px;color:white;font-variation-settings:'FILL' 1">${intent.icon}</span>
          ${isUpcoming ? `<div style="position:absolute;inset:-6px;border-radius:50%;border:2px solid ${intent.color}40;animation:pin-pulse-ring 2s ease-in-out infinite"></div>` : ''}
        </div>
        <div class="map-pin-count" style="border-color:${intent.color}">${participants.length + 1}</div>
        <div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${intent.color}"></div>
      </div>
    `;
    
    const icon = L.divIcon({
      html: iconHtml,
      className: 'custom-map-pin',
      iconSize: [40, 54],
      iconAnchor: [20, 54],
    });
    
    const marker = L.marker(plan.coordinates, { icon }).addTo(map);
    marker.planData = plan;
    marker.intentKey = plan.intent;
    marker.layerType = 'plan';
    
    marker.on('click', () => {
      showMapPlanCard(plan);
    });
    
    markers.push(marker);
  });
}

function addGalleryPins() {
  if (!map) return;
  
  GALLERY_PINS.forEach(pin => {
    const iconHtml = `
      <div class="gallery-pin" style="width:40px;height:40px">
        <img src="${pin.photo}" alt="${pin.caption}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.style.background='var(--surface-elevated)'" />
      </div>
    `;
    
    const icon = L.divIcon({
      html: iconHtml,
      className: 'custom-gallery-pin',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
    
    const marker = L.marker(pin.coordinates, { icon }).addTo(map);
    marker.galleryData = pin;
    marker.layerType = 'gallery';
    
    marker.on('click', () => {
      showGalleryCard(pin);
    });
    
    galleryMarkers.push(marker);
  });
}

function updatePins() {
  if (!map) return;
  
  // Plan markers
  markers.forEach(m => {
    const show = (activeLayer === 'plans' || activeLayer === 'combined') &&
                 (activeIntent === 'all' || m.intentKey === activeIntent);
    if (show) {
      if (!map.hasLayer(m)) map.addLayer(m);
    } else {
      if (map.hasLayer(m)) map.removeLayer(m);
    }
  });
  
  // Gallery markers
  galleryMarkers.forEach(m => {
    const show = activeLayer === 'gallery' || activeLayer === 'combined';
    if (show) {
      if (!map.hasLayer(m)) map.addLayer(m);
    } else {
      if (map.hasLayer(m)) map.removeLayer(m);
    }
  });
}

function showMapPlanCard(plan) {
  const cardEl = document.querySelector('#map-plan-card');
  if (!cardEl) return;
  
  const host = USERS[plan.hostId];
  const intent = INTENTS[plan.intent];
  const participants = plan.participants.map(id => USERS[id]).filter(Boolean);
  const isJoined = state.joinedPlans.has(plan.id);
  
  cardEl.innerHTML = `
    <div class="card" style="margin:0">
      <div class="flex items-center gap-3 mb-3">
        <div style="width:42px;height:42px;border-radius:50%;background:${intent.color}20;display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <span class="material-symbols-rounded filled" style="font-size:22px;color:${intent.color}">${intent.icon}</span>
        </div>
        <div style="flex:1;min-width:0">
          <div class="flex items-center gap-2">
            <span class="text-subheading" style="font-size:15px">${intent.label}</span>
            <span class="tag" style="font-size:10px">${plan.timeRelative}</span>
          </div>
          <span class="text-caption">by ${host.firstName} ${host.verified ? '✓' : ''}</span>
        </div>
        <button class="btn-icon" id="close-map-card" style="width:32px;height:32px;min-height:32px">
          <span class="material-symbols-rounded" style="font-size:18px">close</span>
        </button>
      </div>
      
      <p class="text-body" style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${plan.description}</p>
      
      <div class="flex items-center gap-3 mb-3">
        <span class="text-caption flex items-center gap-1">
          <span class="material-symbols-rounded" style="font-size:14px">near_me</span>
          ${plan.venue}
        </span>
        <span class="text-caption flex items-center gap-1">
          <span class="material-symbols-rounded" style="font-size:14px">group</span>
          ${participants.length + 1}/${plan.maxSize}
        </span>
      </div>
      
      <div class="flex gap-2">
        <button class="btn btn-secondary btn-sm" style="flex:1" id="map-card-details">View Details</button>
        ${isJoined
          ? `<button class="btn btn-sm" style="flex:1;background:var(--semantic-success);color:white" disabled>Joined</button>`
          : `<button class="btn btn-primary btn-sm" style="flex:1" id="map-card-join">Join Plan</button>`
        }
      </div>
    </div>
  `;
  
  cardEl.classList.remove('hidden');
  
  cardEl.querySelector('#close-map-card')?.addEventListener('click', () => {
    cardEl.classList.add('hidden');
  });
  
  cardEl.querySelector('#map-card-details')?.addEventListener('click', () => {
    navigateTo('plan-detail', { planId: plan.id });
  });
  
  cardEl.querySelector('#map-card-join')?.addEventListener('click', () => {
    joinPlan(plan.id);
  });
}

function showGalleryCard(pin) {
  const cardEl = document.querySelector('#map-plan-card');
  if (!cardEl) return;
  
  cardEl.innerHTML = `
    <div class="card" style="margin:0">
      <div class="flex gap-3">
        <div style="width:80px;height:80px;border-radius:var(--radius-md);overflow:hidden;flex-shrink:0">
          <img src="${pin.photo}" alt="${pin.caption}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.style.background='var(--surface-elevated)'" />
        </div>
        <div style="flex:1">
          <div class="flex items-center justify-between mb-2">
            <span class="text-subheading" style="font-size:14px">${pin.caption}</span>
            <button class="btn-icon" id="close-map-card" style="width:28px;height:28px;min-height:28px">
              <span class="material-symbols-rounded" style="font-size:16px">close</span>
            </button>
          </div>
          <span class="text-caption" style="display:block;margin-bottom:4px">${pin.location} · ${pin.date}</span>
          <span class="text-caption">${pin.participants.join(', ')}</span>
        </div>
      </div>
    </div>
  `;
  
  cardEl.classList.remove('hidden');
  
  cardEl.querySelector('#close-map-card')?.addEventListener('click', () => {
    cardEl.classList.add('hidden');
  });
}
