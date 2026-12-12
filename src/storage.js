import { blank, normalize } from './engine.js';
const KEY='cluebound:v1';
export const load=()=>{try{return normalize(JSON.parse(localStorage.getItem(KEY)))}catch{return blank()}};
export const save=state=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}};
