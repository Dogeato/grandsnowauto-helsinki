// Runtime localization. Browser loading uses a relative URL, so GitHub Pages
// project paths and local Python servers work without a build step.
const languageLocales=Object.freeze({en:'en-GB'});
export const supportedLanguages=Object.freeze(Object.keys(languageLocales));
const fallbackLanguage='en';

async function loadCatalogue(code){
  const url=new URL(`./locales/${code}.json`,import.meta.url);
  if(typeof process!=='undefined' && process.versions?.node){
    // Node's test runner cannot fetch file: URLs; this branch is test-only.
    const {readFile}=await import('node:fs/promises');
    return JSON.parse(await readFile(url,'utf8'));
  }
  const response=await fetch(url);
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
// WP6.3A enables English only. WP6.3B will register Finnish and persist selection.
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
