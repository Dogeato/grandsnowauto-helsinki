import {t,formatNumber,formatMoney,getLanguage} from './localization.js';
import {equipmentArt} from './equipment_shop.js';

export const CARD_SIZE=1080;
export const GAME_URL='https://dogeato.github.io/grandsnowauto-helsinki/';
export const LOGO_ART='assets/logo/logo.webp';

// Snapshot the current run and language before asynchronous artwork loading.
export function achievementData(state){
  if(!state.finished) throw new Error('Achievement requires a completed run');
  const minutes=t('common.minutes',{minutes:formatNumber(state.clicks)});
  const cash=formatMoney(state.cash);
  const count=formatNumber(state.completed.length);
  const url=new URL(GAME_URL);
  url.searchParams.set('lang',getLanguage());
  const data={language:getLanguage(),title:t('victory.title'),unlocked:t('achievement.unlocked'),
    minutes,cash,timeLabel:t('victory.time_label'),cashLabel:t('victory.cash_label'),
    summary:t('achievement.summary',{count}),challenge:t('achievement.challenge'),
    tagline:t('header.tagline'),url:url.href,displayUrl:url.href.replace(/^https:\/\//,''),
    previewLabel:t('achievement.preview'),error:t('achievement.error'),
    message:t('achievement.message',{minutes,cash,count,url:url.href})};
  return Object.freeze(data);
}

// Fit every line to its allocated width, including Finnish compound words.
function centered(ctx,text,x,y,maxWidth,size,weight=700,color='#102e43'){
  ctx.fillStyle=color;
  ctx.textAlign='center';ctx.textBaseline='middle';
  const font=n=>`${weight} ${n}px system-ui, sans-serif`;
  ctx.font=font(size);
  const measured=ctx.measureText(text).width;
  if(measured>maxWidth) ctx.font=font(Math.max(1,Math.floor(size*maxWidth/measured)));
  ctx.fillText(text,x,y,maxWidth);
}
function panel(ctx,x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
}
function contain(ctx,image,x,y,w,h){
  const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
  if(!iw||!ih) throw new Error('Invalid achievement artwork');
  const scale=Math.min(w/iw,h/ih),dw=iw*scale,dh=ih*scale;
  ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}

// Pure drawing operation; caller supplies the approved decoded images.
export function drawAchievementCard(canvas,data,logo,plough){
  canvas.width=canvas.height=CARD_SIZE;
  const ctx=canvas.getContext('2d');
  if(!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle='#dcebf2';ctx.fillRect(0,0,CARD_SIZE,CARD_SIZE);
  panel(ctx,20,20,1040,1040,36,'#102e43');
  panel(ctx,27,27,1026,1026,30,'#dcebf2');
  // Subtle snowy details frame the artwork without obscuring it.
  ctx.fillStyle='#f7fbfd';
  for(const [x,y,r] of [[75,300,8],[1005,330,10],[110,445,5],[960,480,7],[66,560,5],[1010,570,6]]){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  contain(ctx,logo,100,35,880,230);
  centered(ctx,data.unlocked,540,286,930,28,750,'#365a70');
  centered(ctx,data.title,540,340,950,58,900);
  contain(ctx,plough,235,365,610,310);
  panel(ctx,62,685,466,142,24,'#ffffff');
  panel(ctx,552,685,466,142,24,'#ffffff');
  centered(ctx,data.minutes,295,734,420,65,900,'#267b9d');
  centered(ctx,data.cash,785,734,420,65,900,'#267b9d');
  centered(ctx,data.timeLabel,295,792,418,27,650,'#365a70');
  centered(ctx,data.cashLabel,785,792,418,27,650,'#365a70');
  centered(ctx,data.summary,540,856,950,29,700);
  panel(ctx,70,885,940,3,1,'#a6c5d5');
  centered(ctx,data.challenge,540,925,950,43,850);
  centered(ctx,data.displayUrl,540,974,950,28,650,'#365a70');
  centered(ctx,data.tagline,540,1020,950,24,500,'#526b7a');
  return canvas;
}

// Only requested on victory. Failures are handled by the preview, not the engine.
export function loadAchievementImage(path){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(new Error(`Could not load artwork: ${path}`));
    image.src=new URL(path,import.meta.url).href;
  });
}
export async function renderAchievementCard(canvas,data,{loadImage=loadAchievementImage}={}){
  const [logo,plough]=await Promise.all([loadImage(LOGO_ART),loadImage(equipmentArt('plough'))]);
  return drawAchievementCard(canvas,data,logo,plough);
}
export function achievementPng(canvas){
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG export failed')),'image/png');
  });
}

// Old previews may finish after a language switch or replay. They only draw to
// their own detached canvas, and never modify the new screen or saved state.
export async function showAchievementPreview(container,data){
  const canvas=container.querySelector('canvas');
  const status=container.querySelector('[data-achievement-status]');
  try{
    await renderAchievementCard(canvas,data);
    canvas.hidden=false;
    status.hidden=true;
    return canvas;
  }catch{
    canvas.hidden=true;
    status.textContent=data.error;
    status.hidden=false;
    return null;
  }
}
