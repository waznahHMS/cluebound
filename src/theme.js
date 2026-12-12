// UI-only preference. Fails safely when storage is blocked.
const KEY='cluebound:theme';
export function initTheme(){
  const toggle=document.querySelector('#theme-toggle');
  if(!toggle)return;
  let dark=false;
  try{dark=localStorage.getItem(KEY)==='dark'}catch{}
  function apply(){
    document.documentElement.dataset.theme=dark?'dark':'light';
    toggle.setAttribute('aria-pressed',String(dark));
    toggle.textContent=dark?'Light mode':'Dark mode';
    const logo=document.querySelector('.logo');
    if(logo)logo.src=dark?'./assets/logo-light.png':'./assets/logo.png';
  }
  toggle.addEventListener('click',()=>{dark=!dark;try{localStorage.setItem(KEY,dark?'dark':'light')}catch{}apply()});
  apply();
}
