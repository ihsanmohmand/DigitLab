const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d');
const placeholder=document.getElementById('placeholder'),predictBtn=document.getElementById('predict');
const result=document.getElementById('result'),bars=document.getElementById('bars');
let drawing=false,hasInk=false;
function clearCanvas(){ctx.fillStyle='#000';ctx.fillRect(0,0,280,280);ctx.strokeStyle='#fff';ctx.lineWidth=18;ctx.lineCap='round';ctx.lineJoin='round';hasInk=false;placeholder.style.display='block'}
clearCanvas();
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*280/r.width,y:(e.clientY-r.top)*280/r.height}}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();drawing=true;hasInk=true;placeholder.style.display='none';canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.1,p.y+.1);ctx.stroke()});
canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=point(e);ctx.lineTo(p.x,p.y);ctx.stroke()});
function stop(){drawing=false;ctx.beginPath()}canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
document.getElementById('clear').addEventListener('click',()=>{clearCanvas();result.innerHTML='<div class="empty">✳<h3>Waiting for input</h3><p>Your prediction will appear here.</p></div>';bars.innerHTML='<p class="muted">Probability breakdown will appear here.</p>'});
predictBtn.addEventListener('click',async()=>{if(!hasInk){result.innerHTML='<div class="empty"><h3>Draw a digit first</h3><p>Write one number from 0 to 9.</p></div>';return}
predictBtn.disabled=true;predictBtn.textContent='Analyzing...';
try{const res=await fetch('/predict',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:canvas.toDataURL('image/png')})});const data=await res.json();if(!res.ok)throw new Error(data.detail||'Prediction failed');
result.innerHTML=`<div class="prediction"><div class="digit">${data.prediction}</div><div><div class="conf-label">MODEL CONFIDENCE</div><div class="conf">${data.confidence.toFixed(2)}%</div><div class="track"><div class="fill" style="width:${data.confidence}%"></div></div></div></div>`;
const max=Math.max(...data.probabilities,1);bars.innerHTML=data.probabilities.map((v,i)=>`<div class="bar-row ${i===data.prediction?'top':''}"><span>${i}</span><div class="bar-track"><div class="bar-fill" style="width:${v/max*100}%"></div></div><span class="bar-value">${v.toFixed(1)}%</span></div>`).join('');
}catch(err){result.innerHTML=`<div class="empty"><h3>Could not predict</h3><p>${err.message}</p></div>`}finally{predictBtn.disabled=false;predictBtn.innerHTML='Recognize digit <b>→</b>'}});
