const label=document.getElementById('loadingText');
function showFailure(){if(document.querySelector('main').dataset.phase==='loading')label.innerHTML='加载未完成　<a href="./index.html" style="color:#ffdc81;pointer-events:auto">重试</a>'}
import('./ride-DMXR2N25.js').catch(showFailure);
