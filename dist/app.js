'use strict';
const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const paused = false;

const videoVisibility = new Map();
const detail = $('#detail-video');
function playSafely(v) { v.muted = true; if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; const p = v.play(); if (p) p.catch(() => { v.dataset.blocked = 'true'; }); }
function syncVideo(v) { const collection=v.closest('.collection'); const previewAllowed=!collection || !document.querySelector('.orbit-collections') || collection.classList.contains('is-open') || [...collection.querySelectorAll('video')].indexOf(v)<3; if (previewAllowed && !paused && !document.hidden && videoVisibility.get(v) && !v.closest('[hidden]') && !$('#film-dialog').open) playSafely(v); else v.pause(); }
const observer = new IntersectionObserver(entries => entries.forEach(e => { videoVisibility.set(e.target,e.isIntersecting); syncVideo(e.target); }), {rootMargin:'100px',threshold:0.01});

document.addEventListener('visibilitychange',()=>{videoVisibility.forEach((_,v)=>syncVideo(v));if(document.hidden)detail.pause();});
for (const card of document.querySelectorAll('.film-card')) {
  const video = card.querySelector('video');
  const title = card.querySelector('button').getAttribute('aria-label').replace(/^Open /, '');
  const original = card.dataset.original;
  video.addEventListener('error', () => {
    const label = document.createElement('span');
    label.className = 'media-error';
    label.textContent = 'Open original on Drive';
    card.querySelector('button').append(label);
  }, {once:true});
  card.querySelector('button').addEventListener('click', () => {
    if (video.error) {
      window.open(original, '_blank', 'noopener,noreferrer');
      return;
    }
    openFilm({title, original, category: card.closest('[data-genre]').dataset.genre,
      src: video.dataset.src, poster: video.getAttribute('poster') || ''});
  });
  observer.observe(video);
}
const filters = document.querySelectorAll('[data-filter]');
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const item of filters) {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    }
    for (const section of document.querySelectorAll('[data-genre]')) {
      section.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== section.dataset.genre;
    }
    videoVisibility.forEach((_, video) => syncVideo(video));
  });
}
function openFilm(f){$('#film-title').textContent=f.title;$('#film-category').textContent=f.category;$('#original-link').href=f.original;detail.src=f.src;if(f.poster)detail.poster=f.poster;else detail.removeAttribute('poster');detail.muted=true;$('#film-dialog').showModal();document.body.style.overflow='hidden';videoVisibility.forEach((_,v)=>v.pause());if(!paused)playSafely(detail);}
document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{document.body.style.overflow='';detail.pause();videoVisibility.forEach((_,v)=>syncVideo(v));});});
$('#resume-open').addEventListener('click',()=>{$('#resume-dialog').showModal();document.body.style.overflow='hidden';});
$('#copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('Soumyasingh2922@gmail.com');$('#copy-status').textContent='Email copied';}catch{$('#copy-status').textContent='Soumyasingh2922@gmail.com';}});
$('#year').textContent=new Date().getFullYear();



document.addEventListener('collectionschange',()=>videoVisibility.forEach((_,v)=>syncVideo(v)));
const spotlightVideo=document.querySelector('.spotlight-film');if(spotlightVideo)observer.observe(spotlightVideo);
