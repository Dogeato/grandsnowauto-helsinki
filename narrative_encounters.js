import {t,h,escapeHtml,measurementHtml} from './localization.js';
import {punavuoriLivestream} from './livestream.js';

// Narrative presentation only: rewards and progression remain in the engine.
export const kallioCertificateCopy = Object.freeze({
  get authority(){return t('narrative.kallio.authority');},
  get department(){return t('narrative.kallio.department');},
  get title(){return t('narrative.kallio.title');},
  get subtitle(){return t('narrative.kallio.subtitle');},
  get body(){return t('narrative.kallio.body');},
  get closing(){return t('narrative.kallio.closing');},
  get signatory(){return t('narrative.kallio.signatory');},
  get disclaimer(){return t('narrative.kallio.disclaimer');}
});
const assetRoot = 'assets/narrative/kallio/';

export function kallioCertificate(){
  const c = kallioCertificateCopy;
  return `<section class="certificate kallio-certificate" aria-labelledby="kallio-certificate-title">
    <img class="certificate-crest" src="${assetRoot}coat_of_arms.webp" alt="${h('narrative.kallio.crest_alt')}">
    <div class="certificate-authority">${escapeHtml(c.authority)}<br>${escapeHtml(c.department)}</div>
    <h3 id="kallio-certificate-title">${escapeHtml(c.title)}</h3>
    <p class="certificate-subtitle">${escapeHtml(c.subtitle)}</p>
    <p>${escapeHtml(c.body)}</p>
    <p>${escapeHtml(c.closing)}</p>
    <div class="certificate-endorsement">
      <div class="certificate-signatory">
        <svg class="certificate-signature" viewBox="0 0 180 42" aria-hidden="true" focusable="false"><path d="M8 31Q25 4 35 13T25 31Q49 8 55 23T73 20Q89 4 83 29Q111 10 119 23T168 14M15 37L162 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>${escapeHtml(c.signatory)}</span>
      </div>
      <svg class="certificate-stamp" viewBox="0 0 220 220" role="img" aria-label="${h('narrative.kallio.stamp_alt')}">
      <g transform="rotate(-10 110 110)" stroke="#b5473c" fill="none">
        <circle cx="110" cy="110" r="97" stroke-width="8"/><circle cx="110" cy="110" r="85" stroke-width="3"/>
        <g fill="#b5473c" stroke="none" font-family="system-ui,sans-serif" font-weight="800" text-anchor="middle">
          <text x="110" y="69" font-size="23">${h('narrative.kallio.stamp_city')}</text>
          <text x="110" y="164" font-size="18">${h('narrative.kallio.stamp_approval')}</text>
        </g>
        <path d="M77 106L100 130L148 83" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>
    </div>
    <p class="certificate-disclaimer">${escapeHtml(c.disclaimer)}</p>
  </section>`;
}

export function pasilaGetaway(){
  return `<section class="narrative-scene" aria-labelledby="pasila-encounter-title">
    <h3 id="pasila-encounter-title">${h('narrative.pasila.title')}</h3>
    <img class="narrative-scene-image" src="assets/narrative/pasila/pasila_getaway_scene.webp" alt="${h('narrative.pasila.image_alt')}">
    <p>${h('targets.pasila.event')}</p>
  </section>`;
}

export function tooloApprehended(){
  return `<section class="narrative-scene" aria-labelledby="toolo-encounter-title">
    <h3 id="toolo-encounter-title">${h('narrative.toolo.title')}</h3>
    <img class="narrative-scene-image" src="assets/narrative/toolo/toolo_apprehended_scene.webp" alt="${h('narrative.toolo.image_alt')}">
    <p class="narrative-dialogue">${h('common.quote',{text:t('targets.toolo.event')})}</p>
  </section>`;
}

export function eiraRangeAnxiety(){
  return `<section class="narrative-scene" aria-labelledby="eira-encounter-title">
    <h3 id="eira-encounter-title">${h('narrative.eira.title')}</h3>
    <div class="eira-dashboard">
      <img src="assets/narrative/eira/eira_range_anxiety.webp" alt="${h('narrative.eira.image_alt')}">
      <svg class="eira-instruments" viewBox="0 0 730 180" role="img" aria-label="${measurementHtml('narrative.eira.dashboard_aria')}">
        <g fill="#d6e8ef" font-size="25" font-weight="600">
          <text x="20" y="32">${measurementHtml('narrative.eira.speed')}</text>
          <text x="710" y="32" text-anchor="end">${measurementHtml('narrative.eira.temperature')}</text>
        </g>
        <g class="eira-low-battery" stroke="#ff7773" stroke-width="5" fill="none">
          <rect x="22" y="65" width="125" height="58" rx="8"/>
          <path d="M148 81h10v26h-10" fill="#ff7773"/>
          <rect x="30" y="73" width="10" height="42" rx="2" fill="#ff7773" stroke="none"/>
        </g>
        <text x="365" y="115" text-anchor="middle" fill="#ff7773" font-size="92" font-weight="800">${measurementHtml('narrative.eira.range')}</text>
        <text x="365" y="153" text-anchor="middle" fill="#d6e8ef" font-size="28">${h('narrative.eira.range_label')}</text>
        <g fill="#ff7773" font-size="23" font-weight="700" text-anchor="middle">
          <text x="630" y="81">${h('narrative.eira.battery_line_1')}</text><text x="630" y="110">${h('narrative.eira.battery_line_2')}</text><text x="630" y="139">${h('narrative.eira.battery_line_3')}</text>
        </g>
      </svg>
    </div>
    <p class="eira-mobile-range">${measurementHtml('narrative.eira.mobile_summary')}</p>
  </section>`;
}

export function narrativeEncounter(target){
  if(target.id === 'kallio') return kallioCertificate();
  if(target.id === 'pasila') return pasilaGetaway();
  if(target.id === 'toolo') return tooloApprehended();
  if(target.id === 'punavuori') return punavuoriLivestream();
  if(target.id === 'eira') return eiraRangeAnxiety();
  return `<p>${escapeHtml(target.event??'')}</p>`;
}
