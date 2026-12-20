// 舊版回歸測試用：node -r ./nocard.js tXX.js  →  每個頁面載入前先把字卡開關設為「關」，讓舊測試走原本流程
const pw=require('playwright');
const SCRIPT=()=>{try{localStorage.setItem('bpmf-wordcards-v1',JSON.stringify({v:1,on:false,order:[],pos:0,last:null}))}catch(e){}};
const bt=pw.chromium, ol=bt.launch.bind(bt);
bt.launch=async function(...a){const b=await ol(...a);const np=b.newPage.bind(b);b.newPage=async function(...x){const p=await np(...x);await p.addInitScript(SCRIPT);return p};
  const nc=b.newContext.bind(b);b.newContext=async function(...x){const c=await nc(...x);await c.addInitScript(SCRIPT);return c};return b};
