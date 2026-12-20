// Runtime localization. Browser loading uses a relative URL, so GitHub Pages
// project paths and local Python servers work without a build step.
const languageLocales=Object.freeze({en:'en-GB',fi:'fi-FI'});
export const supportedLanguages=Object.freeze(Object.keys(languageLocales));
const fallbackLanguage='en';

// Carry the application revision through to both catalogues. Relative paths
// preserve GitHub Pages project URLs, and unversioned Node imports still work.
export function catalogueUrl(code,moduleUrl=import.meta.url){
  const module=new URL(moduleUrl);
  const url=new URL(`./locales/${code}.json`,module);
  const revision=module.searchParams.get('v');
  if(revision) url.searchParams.set('v',revision);
  return url;
}

async function loadCatalogue(code){
  const url=catalogueUrl(code);
  if(typeof process!=='undefined' && process.versions?.node){
    // Node's test runner cannot fetch file: URLs; this branch is test-only.
    const {readFile}=await import('node:fs/promises');
    return JSON.parse(await readFile(url,'utf8'));
  }
  const response=await fetch(url,{cache:'no-cache'});
  if(!response.ok) throw new Error(`Could not load locale ${code}: ${response.status}`);
  return response.json();
}

function lookup(catalogue,key){
  let value=catalogue;
  for(const part of key.split('.')){
    if(value===null || typeof value!=='object' || !Object.hasOwn(value,part)) return undefined;
    value=value[part];
  }
  return typeof value==='string' && value.trim() ? value : undefined;
}

// Catalogues contain plain text, not markup. Interpolation never evaluates code.
// A missing translated entry falls back to English; a missing English key is a bug.
export function createTranslator(catalogue,fallback=catalogue){
  return (key,values={})=>{
    const template=lookup(catalogue,key)??lookup(fallback,key);
    if(template===undefined) throw new Error(`Missing localization key: ${key}`);
    return template.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g,(_,name)=>{
      if(!Object.hasOwn(values,name) || values[name]===undefined) throw new Error(`Missing localization value ${name} for ${key}`);
      return String(values[name]);
    });
  };
}

const english=await loadCatalogue(fallbackLanguage);
let language=fallbackLanguage,translate=createTranslator(english);
let numberFormatter,currencyFormatter;
function updateFormatters(){
  numberFormatter=new Intl.NumberFormat(languageLocales[language]);
  currencyFormatter=new Intl.NumberFormat(languageLocales[language],{
    style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:0
  });
}
updateFormatters();

export const getLanguage=()=>language;
// Language selection is separate from the gameplay save.
// Unsupported or unavailable languages leave the current locale intact.
export async function setLanguage(code){
  if(!supportedLanguages.includes(code)) return false;
  if(code===language) return true;
  try{
    const catalogue=code===fallbackLanguage?english:await loadCatalogue(code);
    translate=createTranslator(catalogue,english);
    language=code;
    updateFormatters();
    return true;
  }catch{
    return false;
  }
}
export const t=(key,values)=>translate(key,values);
export const formatNumber=value=>numberFormatter.format(value);
export const formatMoney=value=>currencyFormatter.format(value);

const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
export const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>entities[char]);
// Use h() inside HTML/SVG templates and t() for textContent, alt properties,
// browser dialogs and other plain-text contexts. Escape after interpolation.
export const h=(key,values)=>escapeHtml(t(key,values));

export const LANGUAGE_KEY='gsa-helsinki-language';
export function preferredLanguage({search='',stored=null,languages=[]}={}){
  const requested=new URLSearchParams(search).get('lang');
  if(supportedLanguages.includes(requested)) return requested;
  if(supportedLanguages.includes(stored)) return stored;
  const first=languages.find(code=>typeof code==='string' && code.trim());
  return first?.toLowerCase().split('-')[0]==='fi'?'fi':'en';
}
export async function initializeLanguage(){
  let stored=null;
  try{stored=globalThis.localStorage?.getItem(LANGUAGE_KEY);}catch{}
  const languages=globalThis.navigator?.languages??[globalThis.navigator?.language];
  const code=preferredLanguage({search:globalThis.location?.search??'',stored,languages});
  if(!await setLanguage(code)) await setLanguage('en');
  return getLanguage();
}
export async function selectLanguage(code){
  if(!await setLanguage(code)) return false;
  try{globalThis.localStorage?.setItem(LANGUAGE_KEY,code);}catch{}
  // Update an explicit language URL so refreshing does not undo the selection.
  try{
    const url=new URL(globalThis.location.href);
    if(url.searchParams.has('lang')){
      url.searchParams.set('lang',code);
      globalThis.history.replaceState(globalThis.history.state,'',url);
    }
  }catch{}
  return true;
}

// Presentation preference; independent of language, scores and game state.
export const UNITS_KEY='gsa-helsinki-units';
const supportedUnits=['metric','imperial'];
let units='metric';
export const getUnits=()=>units;
export function preferredUnits({stored=null,languages=[]}={}){
  if(supportedUnits.includes(stored)) return stored;
  const first=languages.find(code=>typeof code==='string' && code.trim());
  try{
    return ['US','GB'].includes(new Intl.Locale(first).region)?'imperial':'metric';
  }catch{return 'metric';}
}
export function initializeUnits(){
  let stored=null;
  try{stored=globalThis.localStorage?.getItem(UNITS_KEY);}catch{}
  const languages=globalThis.navigator?.languages;
  units=preferredUnits({stored,languages:languages?.length?languages:[globalThis.navigator?.language]});
  return units;
}
export function selectUnits(code){
  if(!supportedUnits.includes(code)) return false;
  units=code;
  try{globalThis.localStorage?.setItem(UNITS_KEY,code);}catch{}
  return true;
}
// Unit-sensitive catalogue entries are paired with a metric default.
export const measurementText=(key,values)=>t(key+(units==='imperial'?'_imperial':''),values);
export const measurementHtml=(key,values)=>escapeHtml(measurementText(key,values));
