import {punavuoriLivestream} from './livestream.js';

// Narrative presentation only: rewards and progression remain in the engine.
export const kallioCertificateCopy = Object.freeze({
  authority: 'CITY OF HELSINKI',
  department: 'DEPARTMENT OF WINTER MAINTENANCE',
  title: 'Certificate of Commendation',
  subtitle: 'For exceptional contributions to municipal winter maintenance',
  body: 'The City of Helsinki hereby expresses its gratitude for the voluntary removal of an unsightly vehicle obstructing winter road maintenance operations in Kallio.',
  closing: 'Your initiative has been noted with appreciation.',
  signatory: 'Acting Head of Winter Maintenance',
  disclaimer: 'Fictional commendation · GrandSnowAuto Helsinki · Not an official municipal document'
});
const assetRoot = 'assets/narrative/kallio/';

export function kallioCertificate(){
  const c = kallioCertificateCopy;
  return `<section class="certificate kallio-certificate" aria-labelledby="kallio-certificate-title">
    <img class="certificate-crest" src="${assetRoot}coat_of_arms.png" alt="Fictional snowplough coat of arms">
    <div class="certificate-authority">${c.authority}<br>${c.department}</div>
    <h3 id="kallio-certificate-title">${c.title}</h3>
    <p class="certificate-subtitle">${c.subtitle}</p>
    <p>${c.body}</p>
    <p>${c.closing}</p>
    <div class="certificate-endorsement">
      <div class="certificate-signatory">
        <svg class="certificate-signature" viewBox="0 0 180 42" aria-hidden="true" focusable="false"><path d="M8 31Q25 4 35 13T25 31Q49 8 55 23T73 20Q89 4 83 29Q111 10 119 23T168 14M15 37L162 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>${c.signatory}</span>
      </div>
      <img class="certificate-stamp" src="${assetRoot}approval_stamp.png" alt="Helsinki approved">
    </div>
    <p class="certificate-disclaimer">${c.disclaimer}</p>
  </section>`;
}

export function pasilaGetaway(target){
  return `<section class="narrative-scene" aria-labelledby="pasila-encounter-title">
    <h3 id="pasila-encounter-title">The Perfect Getaway</h3>
    <img class="narrative-scene-image" src="assets/narrative/pasila/pasila_getaway_scene.png" alt="Two lanes of stationary outbound traffic in snowy Pasila, with empty oncoming lanes and pedestrians crossing above.">
    <p>${target.event}</p>
  </section>`;
}

export function tooloApprehended(target){
  return `<section class="narrative-scene" aria-labelledby="toolo-encounter-title">
    <h3 id="toolo-encounter-title">Apprehended in the Act</h3>
    <img class="narrative-scene-image" src="assets/narrative/toolo/toolo_apprehended_scene.png" alt="An elderly resident reprimands a young man beside a snowbank obstructing the pavement in Töölö.">
    <p class="narrative-dialogue">“${target.event}”</p>
  </section>`;
}

export function eiraRangeAnxiety(){
  return `<section class="narrative-scene" aria-labelledby="eira-encounter-title">
    <h3 id="eira-encounter-title">Range Anxiety</h3>
    <div class="eira-dashboard">
      <img src="assets/narrative/eira/eira_range_anxiety.png" alt="Inside a luxury electric car overlooking a snowy Eira street.">
      <svg class="eira-instruments" viewBox="0 0 730 180" role="img" aria-label="Parked, zero kilometres per hour, minus 18 degrees Celsius. Battery critically low: 3 km remaining range.">
        <g fill="#d6e8ef" font-size="25" font-weight="600">
          <text x="20" y="32">P · 0 km/h</text>
          <text x="710" y="32" text-anchor="end">−18°C</text>
        </g>
        <g class="eira-low-battery" stroke="#ff7773" stroke-width="5" fill="none">
          <rect x="22" y="65" width="125" height="58" rx="8"/>
          <path d="M148 81h10v26h-10" fill="#ff7773"/>
          <rect x="30" y="73" width="10" height="42" rx="2" fill="#ff7773" stroke="none"/>
        </g>
        <text x="365" y="115" text-anchor="middle" fill="#ff7773" font-size="92" font-weight="800">3 km</text>
        <text x="365" y="153" text-anchor="middle" fill="#d6e8ef" font-size="28">Remaining range</text>
        <g fill="#ff7773" font-size="23" font-weight="700" text-anchor="middle">
          <text x="630" y="81">BATTERY</text><text x="630" y="110">CRITICALLY</text><text x="630" y="139">LOW</text>
        </g>
      </svg>
    </div>
    <p class="eira-mobile-range">3 km remaining range · Battery critically low · −18°C</p>
  </section>`;
}

export function narrativeEncounter(target){
  if(target.id === 'kallio') return kallioCertificate();
  if(target.id === 'pasila') return pasilaGetaway(target);
  if(target.id === 'toolo') return tooloApprehended(target);
  if(target.id === 'punavuori') return punavuoriLivestream();
  if(target.id === 'eira') return eiraRangeAnxiety();
  return `<p>${target.event}</p>`;
}
