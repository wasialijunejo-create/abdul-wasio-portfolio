(()=>{
const sb=window.sb,$=s=>document.querySelector(s),root=$('#root');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ord=['sort_order','Display order','num'];
const S={
site:{label:'Profile, Social & Settings',one:1,f:[['name','Full name'],['title','Professional title (separate typing words with |)'],['intro','Introduction','ta'],['bio','Short biography','ta'],['about','About page text','ta'],['photo_url','Profile picture','img'],['resume_url','Resume (PDF)','file'],['email','Email'],['phone','Phone'],['whatsapp','WhatsApp number (digits only, e.g. 923309364500)'],['linkedin','LinkedIn URL'],['github','GitHub URL'],['site_title','Website title'],['site_desc','Website description'],['chatbot_enabled','Chatbot enabled','chk']]},
education:{label:'Education',t:'degree',f:[['institution','Institution'],['degree','Degree'],['start_date','Start (e.g. 2022)'],['end_date','End (e.g. Present)'],['description','Description','ta'],['image_url','Image','img'],ord]},
skill_categories:{label:'Skill categories',t:'name',f:[['name','Category name'],ord]},
skills:{label:'Skills',t:'name',f:[['category_id','Category','sel:skill_categories'],['name','Skill'],['level','Level (optional)'],['description','Description','ta'],ord]},
projects:{label:'Projects',t:'title',f:[['title','Title'],['category','Category'],['status','Status'],['tech','Technologies (comma separated)'],['description','Description','ta'],['details','Project details','ta'],['cover_url','Cover image','img'],['github_url','GitHub repository URL'],['demo_url','Live demo URL'],ord]},
certificates:{label:'Certificates',t:'title',f:[['title','Title'],['issuer','Issuing organization'],['issue_date','Issue date'],['description','Description','ta'],['image_url','Certificate image','img'],['pdf_url','Certificate PDF','file'],['verify_url','Verification URL'],ord]},
blogs:{label:'Blog posts',t:'title',f:[['title','Title'],['category','Category'],['published_at','Date','date'],['body','Article','ta'],['cover_url','Cover image','img'],['published','Published','chk']]}
};
const out=(m,c)=>{const e=$('#st');if(e){e.className=c||'';e.textContent=m}};
const upload=async f=>{const p=`${Date.now()}-${f.name.replace(/[^\w.-]/g,'_')}`;const r=await sb.storage.from('portfolio').upload(p,f);if(r.error)throw r.error;return sb.storage.from('portfolio').getPublicUrl(p).data.publicUrl};
const field=async([n,l,t],v)=>{const L=`<label>${esc(l||n)}`;
 if(t==='ta')return `${L}<textarea name="${n}" rows="5">${esc(v)}</textarea></label>`;
 if(t==='chk')return `<label class="chk"><input type="checkbox" name="${n}" ${v?'checked':''}> ${esc(l)}</label>`;
 if(t==='img'||t==='file')return `${L}<input name="${n}" value="${esc(v)}" placeholder="URL, or choose a file below"><input type="file" data-f="${n}" accept="${t==='img'?'image/*':'application/pdf,image/*'}"></label>`;
 if(t&&t.startsWith('sel:')){const rows=(await sb.from(t.slice(4)).select('id,name')).data||[];return `${L}<select name="${n}"><option value="">None</option>${rows.map(r=>`<option value="${r.id}" ${String(r.id)===String(v)?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>`}
 return `${L}<input name="${n}" type="${t==='num'?'number':t==='date'?'date':'text'}" value="${esc(v)}"></label>`};
async function save(k,id,form){const d=S[k],o={};
 for(const [n,,t] of d.f){const el=form.elements[n];
  if(t==='chk')o[n]=el.checked;else if(t==='num')o[n]=el.value===''?0:Number(el.value);
  else{o[n]=el.value.trim()||null;if(t&&t.startsWith('sel:')&&o[n])o[n]=Number(o[n]);if(t==='date'&&!o[n])delete o[n]}
  if(t==='img'||t==='file'){const fi=form.querySelector(`[data-f="${n}"]`);if(fi&&fi.files[0])o[n]=await upload(fi.files[0])}}
 const r=await(d.one?sb.from(k).update(o).eq('id',1):id?sb.from(k).update(o).eq('id',id):sb.from(k).insert(o));if(r.error)throw r.error}
async function form(k,row){const d=S[k];$('#main').innerHTML=`<h2>${esc(d.label)}</h2><form id="f">${(await Promise.all(d.f.map(f=>field(f,row?row[f[0]]:'')))).join('')}<button class="p">Save changes</button> ${d.one?'':'<button type="button" id="cn">Cancel</button>'} <span id="st" role="status"></span></form>`;
 if($('#cn'))$('#cn').onclick=()=>list(k);
 $('#f').onsubmit=async e=>{e.preventDefault();out('Saving…');try{await save(k,row&&row.id,e.target);out('Saved','ok');if(!d.one)list(k)}catch(x){out('Could not save: '+x.message,'err')}}}
async function list(k){const d=S[k];if(d.one){const r=await sb.from(k).select('*').eq('id',1).single();return form(k,r.data)}
 const r=await sb.from(k).select('*').order(k==='blogs'?'id':'sort_order');const rows=r.data||[];
 $('#main').innerHTML=`<h2>${esc(d.label)}</h2><button class="p" id="add">Add new</button><div>${rows.map(x=>`<div class="item"><span>${esc(x[d.t])}</span><span><button data-e="${x.id}">Edit</button> <button class="d" data-d="${x.id}">Delete</button></span></div>`).join('')||'<p class="mu">Nothing here yet.</p>'}</div><p id="st"></p>`;
 $('#add').onclick=()=>form(k);$('#main').onclick=async e=>{const b=e.target;if(b.dataset.e)form(k,rows.find(x=>x.id==b.dataset.e));if(b.dataset.d&&confirm('Delete this item permanently?')){const r=await sb.from(k).delete().eq('id',b.dataset.d);if(r.error)out('Could not delete: '+r.error.message,'err');else list(k)}}}
async function msgs(){const r=await sb.from('messages').select('*').order('created_at',{ascending:false});const rows=r.data||[];
 $('#main').innerHTML=`<h2>Contact messages</h2>${rows.map(m=>`<div class="card" style="margin-bottom:12px"><b>${esc(m.subject||'(no subject)')} ${m.is_read?'':'· new'}</b><p>${esc(m.name)} · <a href="mailto:${esc(m.email)}">${esc(m.email)}</a> ${esc(m.phone||'')}</p><p class="pre strong">${esc(m.message)}</p><p>${new Date(m.created_at).toLocaleString()}</p><div><button data-r="${m.id}" data-v="${!m.is_read}">${m.is_read?'Mark unread':'Mark as read'}</button> <button class="d" data-x="${m.id}">Delete</button></div></div>`).join('')||'<p class="mu">No messages yet.</p>'}`;
 $('#main').onclick=async e=>{const b=e.target;if(b.dataset.r){await sb.from('messages').update({is_read:b.dataset.v==='true'}).eq('id',b.dataset.r);msgs()}if(b.dataset.x&&confirm('Delete this message?')){await sb.from('messages').delete().eq('id',b.dataset.x);msgs()}}}
async function comments(){const r=await sb.from('comments').select('*').order('created_at',{ascending:false});const rows=r.data||[];
 $('#main').innerHTML=`<h2>Blog comments</h2>${rows.map(c=>`<div class="item"><span><b>${esc(c.author)}</b> (post #${c.blog_id}): ${esc(c.body)}</span><button class="d" data-x="${c.id}">Delete</button></div>`).join('')||'<p class="mu">No comments yet.</p>'}`;
 $('#main').onclick=async e=>{if(e.target.dataset.x&&confirm('Delete this comment?')){await sb.from('comments').delete().eq('id',e.target.dataset.x);comments()}}}
async function overview(){const ks=['projects','certificates','education','skills','blogs','messages'];const c=await Promise.all(ks.map(k=>sb.from(k).select('*',{count:'exact',head:true})));const un=await sb.from('messages').select('*',{count:'exact',head:true}).eq('is_read',false);
 $('#main').innerHTML=`<h2>Overview</h2><div class="grid">${ks.map((k,i)=>`<div class="card"><h3>${c[i].count??0}</h3><p>${k}</p></div>`).join('')}<div class="card"><h3>${un.count??0}</h3><p>unread messages</p></div></div>`}
function account(){$('#main').innerHTML=`<h2>Admin account</h2><form id="pw"><label>New password (min 8 characters)<input type="password" name="p" minlength="8" required></label><button class="p">Change password</button> <span id="st"></span></form>`;
 $('#pw').onsubmit=async e=>{e.preventDefault();const r=await sb.auth.updateUser({password:e.target.p.value});out(r.error?r.error.message:'Password changed','ok');if(r.error)$('#st').className='err'}}
function dash(){const nav=[['Overview',overview],...Object.keys(S).map(k=>[S[k].label,()=>list(k)]),['Contact messages',msgs],['Blog comments',comments],['Admin account',account]];
 root.innerHTML=`<div class="row" style="justify-content:space-between;margin:0 0 18px"><h1 style="font-size:1.8rem">Admin dashboard</h1><span><a class="btn" href="index.html">View site</a> <button id="lo">Log out</button></span></div><div class="cols"><div class="side">${nav.map((n,i)=>`<button data-i="${i}">${n[0]}</button>`).join('')}</div><div id="main"></div></div>`;
 root.querySelector('.side').onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;root.querySelectorAll('.side button').forEach(b=>b.classList.toggle('on',b===e.target));nav[i][1]()};
 $('#lo').onclick=async()=>{await sb.auth.signOut();login()};nav[0][1]()}
function login(m){root.innerHTML=`<form class="card" id="lf" style="max-width:380px;margin:12vh auto"><h2>Admin login</h2><label>Email<input name="e" type="email" required autocomplete="username"></label><label>Password<input name="p" type="password" required autocomplete="current-password"></label><button class="p">Log in</button><p id="st" class="err" role="status">${esc(m||'')}</p></form>`;
 $('#lf').onsubmit=async e=>{e.preventDefault();out('Checking…');const r=await sb.auth.signInWithPassword({email:e.target.e.value,password:e.target.p.value});if(r.error)return out('Wrong email or password.','err');const a=await sb.rpc('is_admin');if(a.data!==true){await sb.auth.signOut();return out('This account is not an administrator.','err')}dash()}}
(async()=>{if(!sb){root.innerHTML='<p class="note err">Database is not configured. Add your Supabase keys in assets/js/config.js.</p>';return}
 const s=await sb.auth.getSession();if(s.data.session){const a=await sb.rpc('is_admin');if(a.data===true)return dash()}login()})();
})();
