import {openCourses} from './access-mode.js?v=guest1';
import {stamp} from './stamp.js';
import {products,stages} from './products.js?v=stage1';
import {send,verify,call,signedIn,forget} from './member-api.js?v=pw1';

const dialog=document.createElement('dialog');
dialog.className='gm-member';
dialog.setAttribute('aria-labelledby','gm-heading');
document.body.append(dialog);
const home=new URL('./',import.meta.url);
const one=s=>dialog.querySelector(s);
const date=x=>new Date(x).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'});
let me, clear, timeout;
let openingCourse;
const ended=()=>Date.now()>=Date.parse('2027-03-01T00:00:00+09:00');
const adminRoute=()=>location.hash==='#admin';
const testPage=()=>!!document.getElementById('out');
export const promoCourse=()=>testPage()?null:/^#fields\/?$/.test(location.hash)?'fields':/^#olympiad\/1\/?$/.test(location.hash)?'olympiad':null;
export const needsSignup=()=>!me?.admin&&(ended()||(!openCourses&&!me?.profile));
export {welcome,ended};
const isLanding=()=>!testPage()&&(promoCourse()||!location.hash||/^#(home|series\/(1031|fields|olympiad)|admin)$/.test(location.hash));
const landing=course=>course==='fields'?'#fields':'#olympiad/1';
const courses=Object.entries(products).map(([value,title])=>'<option value="'+value+'">'+title+'</option>').join('');
const setError=e=>{const area=one('[role=alert]');if(area)area.textContent=e.name==='Error'?e.message:'연결을 확인하고 다시 시도해 주세요.'};
function screen(title,body,submit){
 dialog.classList.remove('gm-wide');
 dialog.innerHTML='<form><header><b>GMAP</b><button type="button" data-close aria-label="닫기">×</button></header><h2 id="gm-heading">'+title+'</h2>'+body+'<p role="alert"></p></form>';
 one('[data-close]').onclick=()=>dialog.close();
 const form=one('form');
 form.onsubmit=async e=>{
  e.preventDefault();
  if(!submit||form.inert)return;
  form.inert=true;
  one('[role=alert]').textContent='';
  try{await submit(form.elements)}catch(err){setError(err)}
  finally{form.inert=false}
 };
 if(!dialog.open)dialog.showModal();
 one('input:not([hidden]),select')?.focus();
 dialog.scrollTop=0;
}
function setMember(data){
 me=data;
 clearTimeout(timeout);
 if(data){
  const until=Number(sessionStorage.getItem('gmap.until'));
  if(until>0)timeout=setTimeout(()=>{forget();location.reload()},Math.max(0,until-Date.now()));
 }
 clear?.();
 clear=stamp(me?.profile?'GMAP · '+me.profile.name:'GMAP');
 const btn=document.getElementById('gm-account');
 if(btn)btn.textContent=me?.admin?'회원 관리':me?.profile?'내 정보':'로그인 · 가입';
}
async function leave(close=false){
 if(close&&!confirm('GMAP 회원 정보와 연결된 학생 정보를 삭제할까요?'))return;
 try{await call(close?'close':'logout')}catch(e){if(close&&signedIn()){setError(e);return}}
 forget();
 history.replaceState(null,'',home.href+'#home');
 location.reload();
}
const emailField='<label>보호자 이메일<input name="email" type="email" maxlength="254" autocomplete="username" placeholder="parent@example.com" required></label>';
function welcome(mode){
 openingCourse=promoCourse();
 if(me?.admin)return roster();
 if(me?.profile)return settings();
 if(me&&ended())return endNotice();
 if(me)return signup();
 if(adminRoute())return operator();
 if(mode==='join')return emailCheck();
 login();
}
function login(email=''){
 screen('GMAP 로그인',emailField+`
 <label class="gm-password">비밀번호<input name="password" type="password" autocomplete="current-password" required></label>
 <button class="gm-next">로그인</button>
 <div class="gm-auth-links"><button type="button" data-register>무료 회원 가입</button>
 <button type="button" data-reset>비밀번호 설정 · 재설정</button></div>
 <p class="gm-note">인증번호로만 이용하셨다면 먼저 비밀번호를 설정해 주세요.</p>
 <button type="button" data-admin>관리자 로그인</button>`,async f=>{
  await call('login',{email:f.email.value.trim(),password:f.password.value});
  f.password.value='';
  await resume();
 });
 one('[name=email]').value=email;
 one('[data-register]').onclick=()=>emailCheck(false,one('[name=email]').value);
 one('[data-reset]').onclick=()=>emailCheck(true,one('[name=email]').value);
 one('[data-admin]').onclick=operator;
 if(email)one('[name=password]').focus();
}
function emailCheck(reset=false,email=''){
 screen(reset?'비밀번호 설정 · 재설정':'무료 회원 가입',`
 <p>${reset?'가입한 보호자 이메일로 인증한 뒤 새 비밀번호를 정해 주세요.':'보호자 이메일을 인증하고 비밀번호를 정한 뒤 학생 정보를 입력해 주세요.'}</p>
 ${emailField}
 <label class="gm-check"><input type="checkbox" name="adult" required>학생의 법정대리인으로서 이메일 인증 및 계정 관리에 동의합니다.</label>
 <details><summary>이메일 수집·이용 안내</summary>지필드 영재교육은 보호자 이메일을 인증과 계정 관리에 사용합니다. 기존 지필드 인증 계정을 공유하며 GMAP 비밀번호와 회원 정보는 따로 보관합니다. 계정 삭제 시까지 인증 정보가 보관됩니다. 거부하면 가입할 수 없습니다. 삭제 문의는 독쌤 카카오톡 상담을 이용해 주세요.</details>
 <button class="gm-next">인증번호 받기</button>
 <button type="button" data-login>${me?.profile?'내 정보로 돌아가기':'로그인으로 돌아가기'}</button>`,async f=>{
  const address=f.email.value.trim();
  await send(address);
  if(!dialog.open||!f.email.isConnected)return;
  screen('인증번호 입력',`<p>보호자 이메일로 받은 인증번호를 입력해 주세요.</p>
  <label>인증번호<input name="otp" required inputmode="numeric" pattern="[0-9]{6,10}" autocomplete="one-time-code"></label>
  <button class="gm-next">인증하기</button><button type="button" data-retry>이메일 변경 · 다시 받기</button>`,async v=>{
   const setup=await verify(address,v.otp.value);
   if(dialog.open&&v.otp.isConnected)choosePassword(address,setup);
  });
  one('[data-retry]').onclick=()=>emailCheck(reset,address);
 });
 one('[name=email]').value=email;
 one('[data-login]').onclick=()=>me?.profile?settings():login(one('[name=email]').value);
}
function choosePassword(email,{ticket,configured}){
 screen(configured?'새 비밀번호 설정':'GMAP 비밀번호 설정',`
 <p>${configured?'이미 GMAP 비밀번호가 있습니다. 새로 설정하면 다른 기기에서 로그아웃됩니다.':'이메일 인증이 완료되었습니다. 다음부터 보호자 이메일과 이 비밀번호로 로그인하세요.'}</p>
 <input name="email" autocomplete="username" type="email" hidden readonly>
 <label>새 비밀번호<input name="password" type="password" autocomplete="new-password" required aria-describedby="gm-rule"></label>
 <p class="gm-note" id="gm-rule">10자 이상 입력해 주세요. 한글은 최대 24자, 영문은 최대 72자까지 가능합니다.</p>
 <label>비밀번호 확인<input name="repeat" type="password" autocomplete="new-password" required></label>
 <label class="gm-check"><input type="checkbox" data-reveal>비밀번호 표시</label>
 <button class="gm-next">${configured?'비밀번호 변경하고 계속':'비밀번호 설정하고 계속'}</button>
 <button type="button" data-again>다시 인증하기</button>
 <button type="button" data-login>${me?.profile?'내 정보로 돌아가기':'로그인으로 돌아가기'}</button>`,async f=>{
  const password=f.password.value;
  if(!password.trim()||[...password].length<10)throw Error('비밀번호를 10자 이상 입력해 주세요.');
  if(new TextEncoder().encode(password).length>72)throw Error('비밀번호가 너무 깁니다. 72바이트 이내로 줄여 주세요.');
  if(password!==f.repeat.value)throw Error('두 비밀번호가 일치하지 않습니다.');
  await call('set_password',{ticket,password});
  f.password.value=f.repeat.value='';
  await resume();
 });
 one('[name=email]').value=email;
 one('[name=password]').focus();
 one('[data-reveal]').onchange=e=>{
  for(const input of dialog.querySelectorAll('[autocomplete=new-password]'))input.type=e.target.checked?'text':'password';
 };
 one('[data-again]').onclick=()=>emailCheck(configured,email);
 one('[data-login]').onclick=()=>me?.profile?settings():login(email);
}
function operator(){
 screen('관리자 로그인',`<label>아이디<input name="login" required autocomplete="username"></label>
 <label>승인번호<input name="pin" type="password" required inputmode="numeric" autocomplete="current-password"></label>
 <button class="gm-next">관리자 접속</button>`,async f=>{
  await call('operator',{login:f.login.value.trim(),code:f.pin.value});
  f.pin.value='';
  await resume();
 });
}
function endNotice(){
 screen('무료 이용이 종료되었습니다', '<p>2027년 2월 28일까지 제공한 무료 학습 기간이 끝났습니다.</p><button type="button" data-admin>관리자 로그인</button>');
 one('[data-admin]').onclick=operator;
}
function signup(){
 screen('학생 정보와 희망 과정',`<fieldset><legend>희망 과정 · 하나 선택</legend>
 ${Object.entries(products).map(([id,name])=>'<label class="gm-option"><input required type="radio" name="course" value="'+id+'">'+name+'</label>').join('')}</fieldset>
 <div class="gm-grid"><label>학생 이름<input name="student" required maxlength="24" autocomplete="off"></label><label>나이·학년<select name="age" required><option value="" disabled selected>선택해 주세요</option>${Object.entries(stages).map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')}</select></label>
 <label>학교 (선택)<input name="school" maxlength="60"></label><label>보호자 전화번호 (선택)<input name="phone" type="tel" placeholder="010-0000-0000" autocomplete="tel"></label></div>
 <details><summary>학생 정보 수집·이용 안내</summary>지필드 영재교육은 교재 안내와 회원 관리, 자료의 무단 공유 방지를 위해 학생 이름·나이 또는 학년·희망 과정과 보호자 인증 계정을 연결합니다. 시험지와 진단지에 학생 이름이 인쇄됩니다. 선택한 학교·보호자 연락처는 학습 상담에 이용합니다. GMAP 회원 탈퇴 시 삭제합니다. 필수 항목에 동의하지 않으면 가입이 어렵고 선택 항목은 비워도 됩니다.</details>
 <label class="gm-check"><input type="checkbox" name="guardian" required>학생의 법정대리인으로서 학생 정보 수집·이용과 이름 인쇄에 동의합니다. (필수)</label>
 <label class="gm-check" data-extra hidden><input type="checkbox" name="optional">위에 입력한 선택 정보의 상담 목적 이용에 동의합니다.</label>
 <label class="gm-check"><input type="checkbox" name="promotions">보호자 이메일로 강좌·행사 광고를 받는 데 동의합니다. 동의일부터 1년간 유효하며 내 정보에서 언제든 철회할 수 있습니다. (선택)</label>
 <button class="gm-next">무료로 시작하기</button><button type="button" data-out>로그아웃</button>`,async f=>{
  const data=await call('join',{name:f.student.value.trim(),age:Number(f.age.value),school:f.school.value.trim(),phone:f.phone.value,course:f.course.value,guardian:f.guardian.checked,privacy:f.guardian.checked,optional:f.optional.checked,promotions:f.promotions.checked});
  setMember(data);
  enter();
 });
 if(openingCourse)one('form').elements.course.value=openingCourse;
 one('form').oninput=()=>{
  const f=one('form').elements,required=!!(f.school.value.trim()||f.phone.value.trim());
  one('[data-extra]').hidden=!required;
  f.optional.required=required;
 };
 one('[data-out]').onclick=()=>leave();
}
function settings(){
 const m=me.profile;
 screen('내 정보',`<p data-person></p><p>광고 이메일 · ${m.subscribed?'동의 ('+date(m.expires_at)+' 만료)':'수신 안 함'}</p>
 ${m.subscribed?'<button type="button" data-stop>수신 동의 철회</button>':''}
 <button class="gm-next" type="button" data-go>희망 과정 열기</button>
 <button type="button" data-reset>비밀번호 설정 · 재설정</button>
 <button type="button" data-out>로그아웃</button><button type="button" data-end>GMAP 탈퇴</button>`);
 one('[data-reset]').onclick=()=>emailCheck(true);
 one('[data-person]').textContent=m.name+' · '+products[m.course];
 one('[data-stop]')?.addEventListener('click',async()=>{try{setMember(await call('withdraw'));settings()}catch(e){setError(e)}});
 one('[data-out]').onclick=()=>leave();
 one('[data-end]').onclick=()=>leave(true);
 one('[data-go]').onclick=()=>location.assign(home.href+landing(m.course));
}
async function roster(){
 screen('회원 관리',`<div class="gm-filters"><select aria-label="희망 과정"><option value="">전체 과정</option>${courses}</select>
 <label class="gm-check"><input type="checkbox">광고 수신 동의 중</label><button type="button" data-out>로그아웃</button></div>
 <p data-count></p><div class="gm-table"><table><thead><tr>${['학생','나이·학년','학교','보호자 이메일','전화번호','희망 과정','가입일','광고 이메일'].map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
 <div class="gm-filters"><button type="button" data-prev>이전</button><button type="button" data-next>다음</button></div>`);
 dialog.classList.add('gm-wide');
 one('[data-out]').onclick=()=>leave();
 const select=one('select'), active=one('input');
 let page=0, request=0;
 async function refresh(offset){
  const seq=++request;
  try{
   const {rows,count}=await call('list',{offset,course:select.value,active:active.checked});
   if(!select.isConnected||seq!==request)return;
   page=offset;
   one('[data-count]').textContent=count?'총 '+count+'명 · '+(offset+1)+'–'+(offset+rows.length)+'번':'해당 회원이 없습니다.';
   one('[data-prev]').disabled=!page;
   one('[data-next]').disabled=page+rows.length>=count;
   const tbody=one('tbody');tbody.replaceChildren();
   for(const row of rows){
    const tr=tbody.insertRow();
    for(const x of [row.student_name,stages[row.age]||row.age+"세",row.school,row.email,row.phone,products[row.course],date(row.joined_at),row.subscribed?date(row.expires_at)+'까지':row.withdrawn_at?'철회':row.expires_at?'만료':'미동의'])tr.insertCell().textContent=x||'—';
   }
  }catch(e){setError(e)}
 }
 select.onchange=active.onchange=()=>refresh(0);
 one('[data-prev]').onclick=()=>refresh(page-30);
 one('[data-next]').onclick=()=>refresh(page+30);
 await refresh(0);
}
function enter(){
 dialog.close();
 if(promoCourse()){
   const next=landing(me.profile.course);
   if(location.hash===next)location.reload();
   else location.assign(home.href+next);
 }else if(isLanding())location.assign(home.href+landing(me.profile.course));
 else location.reload();
}
async function resume(){
 setMember(await call('me'));
 if(me.admin)return roster();
 if(!me.profile)return ended()?endNotice():signup();
 enter();
}
dialog.onclose=()=>{
 // A queued close from the previous route must not dismiss a new gate.
 if(dialog.open)return;
 dialog.replaceChildren();
 if(adminRoute()||(!openCourses&&!isLanding()&&(!me?.profile||ended())&&!me?.admin))location.replace(home.href+'#home');
};
export function mayVisit(){
 if(!adminRoute()&&(isLanding()||(openCourses&&!ended())))return true;
 if(!me?.admin&&ended()&&!adminRoute()){endNotice();return false}
 if(me?.profile||me?.admin){
  if(adminRoute()){me.admin?roster():operator();return false}
  return true;
 }
 welcome();return false;
}
export async function startMembership(){
 setMember(null);
 if(signedIn()){
  try{setMember(await call('me'))}catch(e){if(signedIn()&&(!openCourses||adminRoute()||ended())){screen('연결 확인', '<p>회원 정보를 불러오지 못했어요.</p><button class="gm-next">다시 시도</button>',()=>location.reload());if(testPage())await new Promise(()=>{})}}
 }
 if(testPage()){
  if(!mayVisit())await new Promise(()=>{});
 }else{
  const btn=document.createElement('button');
  btn.id='gm-account';btn.textContent=me?.admin?'회원 관리':me?.profile?'내 정보':'로그인 · 가입';
  btn.onclick=welcome;
  document.querySelector('.toolbar nav').prepend(btn);
 }
}
