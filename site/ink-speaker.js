import {inkCues} from './ink-cues.js?v=steps1';
import {voices} from './ink-voice.js?v=real72';

// Default to speech on every visit. Remember mute only while navigating this page.
let soundOn=true;

// Keep one media element through a run so a single play gesture suffices.
export function inkSpeaker(tabs,id,steps,onChange,answer) {
  const clips=voices[id]?.clips;
  if(!clips || clips.length!==steps.length)return;
  // Invalidate a recording if the answer key or any board step changes.
  const text=[answer,...steps.map(step=>step.text)].join('\n');
  let signature=2166136261;
  for(let i=0;i<text.length;i++)signature=Math.imul(signature^text.charCodeAt(i),16777619);
  if((signature>>>0)!==voices[id].signature)return;
  let enabled=soundOn,frame=0,current=-1,token=0,timeout,failed=false;
  const button=document.createElement('button'),canvas=document.createElement('canvas');
  button.className='ink-speaker';button.type='button';
  canvas.width=canvas.height=192;canvas.setAttribute('aria-hidden','true');
  const label=document.createElement('span');
  button.append(canvas,label);tabs.append(button);
  const ctx=canvas.getContext('2d'),audio=new Audio();
  // Keep the audio independent so a slow video never blocks a hint.
  const src=tabs.closest('#study')?.querySelector('.fb-question-lecture video')?.src;
  const face=document.createElement('video'),cues=inkCues[id];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  face.muted=true;face.playsInline=true;face.preload='auto';
  function paint(){
    if(face.readyState<2||face.seeking)return;
    const scale=face.videoWidth/1600;
    const [x,y,size]=src.includes('/upper/unit01/')?[1121,424,376]:[1168,520,282];
    ctx.drawImage(face,x*scale,y*scale,size*scale,size*scale,0,0,192,192);
  }
  function draw(){
    cancelAnimationFrame(frame);
    const active=cues?.[current]!=null&&!audio.paused&&!audio.ended&&!reduced.matches;
    if(!active||face.error||!src){
      face.pause();paint();
      return;
    }
    if(face.readyState>=1&&!face.seeking){
      const target=cues[current]/25+audio.currentTime;
      if(Math.abs(target-face.currentTime)>.14)face.currentTime=target;
      paint();
    }
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(src&&cues?.[current]!=null&&!reduced.matches&&!face.error){
      face.playbackRate=audio.playbackRate;
      face.play().catch(()=>{});
    }
    draw();
  }
  if(src){
    face.onloadeddata=face.onseeked=paint;
    face.onerror=()=>{canvas.remove();label.style.display='inline'};
    face.src=src;
  }else{canvas.remove();label.style.display='inline'}
  function update(){
    const text=failed?'다시 듣기':enabled?'음성 켜짐':'음성 꺼짐';
    label.textContent=text;
    button.title=failed?'독쌤 음성 다시 듣기':enabled?'독쌤 음성 끄기':'독쌤 음성 켜기';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(enabled));
    draw();
  }
  function stop(){
    token++;clearTimeout(timeout);
    audio.onended=audio.onerror=audio.onplaying=audio.onwaiting=null;
    audio.pause();current=-1;draw();
  }
  button.onclick=()=>{
    enabled=failed||!enabled;failed=false;stop();
    soundOn=enabled;
    update();onChange(enabled);
  };
  function read(i,speed,done,resume=false){
    if(!enabled||!clips[i])return false;
    const continuing=resume&&current===i&&!audio.ended;
    if(!continuing){
      stop();current=i;
      audio.src=new URL('./ink-voice/'+clips[i][0]+'.mp3',import.meta.url);
    }
    const run=++token;
    const finish=error=>{
      if(run!==token)return;
      stop();failed=error;update();done?.(error);
    };
    audio.onended=()=>finish(false);
    audio.onerror=()=>finish(true);
    audio.onplaying=()=>{clearTimeout(timeout);sync()};
    audio.onwaiting=()=>{face.pause();cancelAnimationFrame(frame);clearTimeout(timeout);timeout=setTimeout(()=>finish(true),10000)};
    audio.onwaiting();
    audio.playbackRate=speed;
    audio.play().catch(()=>finish(true));
    return true;
  }
  update();
  return {
    get enabled(){return enabled},
    read,stop,
    pause(){token++;clearTimeout(timeout);audio.onwaiting=audio.onplaying=null;audio.pause();draw()},
    rate(value){audio.playbackRate=value;face.playbackRate=value},
    dispose(){stop();face.onloadeddata=face.onseeked=face.onerror=null;face.removeAttribute('src');face.load();audio.removeAttribute('src');audio.load();button.remove()}
  };
}
