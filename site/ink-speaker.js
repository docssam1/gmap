import {voices} from './ink-voice.js?v=real72';

// Default to speech on every visit. Remember mute only while navigating this page.
let soundOn=true;

// Keep one media element through a run so a single play gesture suffices.
// 필즈 입문 음성 목록은 자료 묶음에만 있어 그 책을 열 때 더한다.
export function addVoices(map){Object.assign(voices,map)}

export function inkSpeaker(tabs,id,steps,onChange,answer) {
  const clips=voices[id]?.clips;
  if(!clips || clips.length!==steps.length)return;
  // Invalidate a recording if the answer key or any board step changes.
  const text=[answer,...steps.map(step=>step.text)].join('\n');
  let signature=2166136261;
  for(let i=0;i<text.length;i++)signature=Math.imul(signature^text.charCodeAt(i),16777619);
  if((signature>>>0)!==voices[id].signature)return;
  let enabled=soundOn,current=-1,token=0,timeout,failed=false;
  const button=document.createElement('button'),audio=new Audio();
  button.className='ink-speaker';button.type='button';tabs.append(button);
  function update(){
    const text=failed?'다시 듣기':enabled?'음성 켜짐':'음성 꺼짐';
    button.textContent=text;
    button.title=failed?'독쌤 음성 다시 듣기':enabled?'독쌤 음성 끄기':'독쌤 음성 켜기';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(enabled));
  }
  function stop(){
    token++;clearTimeout(timeout);
    audio.onended=audio.onerror=audio.onplaying=audio.onwaiting=null;
    audio.pause();current=-1;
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
      audio.src=new URL('./'+(voices[id].dir||'ink-voice')+'/'+clips[i][0]+'.mp3',import.meta.url);
    }
    const run=++token;
    const finish=error=>{
      if(run!==token)return;
      stop();failed=error;update();done?.(error);
    };
    audio.onended=()=>finish(false);
    audio.onerror=()=>finish(true);
    audio.onplaying=()=>clearTimeout(timeout);
    audio.onwaiting=()=>{clearTimeout(timeout);timeout=setTimeout(()=>finish(true),10000)};
    audio.onwaiting();
    audio.playbackRate=speed;
    audio.play().catch(()=>finish(true));
    return true;
  }
  update();
  return {
    get enabled(){return enabled},
    read,stop,
    pause(){token++;clearTimeout(timeout);audio.onwaiting=audio.onplaying=null;audio.pause()},
    rate(value){audio.playbackRate=value},
    dispose(){stop();audio.removeAttribute('src');audio.load();button.remove()}
  };
}
