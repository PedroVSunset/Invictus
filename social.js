/* INVICTO Social — Firebase opcional, modo local de demonstração */
(function(){
  'use strict';
  const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const STORE='invicto-social-v1', CFG='invicto-firebase-config-v1';

  // Configuração Firebase do projeto INVICTO (fallback automático).
  const DEFAULT_FIREBASE_CONFIG={
    apiKey:'AIzaSyAo3FG7TozVx4XQkoUcU9SevRuL0xLPJ7o',
    authDomain:'invictus-28de9.firebaseapp.com',
    projectId:'invictus-28de9',
    storageBucket:'invictus-28de9.firebasestorage.app',
    messagingSenderId:'1035993739347',
    appId:'1:1035993739347:web:7761bccff517743649d6a6',
    measurementId:'G-7K53CEEWJ0'
  };

  let db=null,auth=null,user=null,online=false,view='overview',cache={friends:[],requests:[],challenges:[],guilds:[],feed:[],rank:[]};

  const readLocal=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch{return {}}};
  const writeLocal=o=>localStorage.setItem(STORE,JSON.stringify(o));

  function xp(){try{return typeof calc==='function'?calc().xp:0}catch{return 0}}
  function level(){try{return typeof lvl==='function'?lvl(xp()).l:1}catch{return 1}}

  function profile(){
    let l=readLocal();
    return l.profile||{
      name:(S.hero&&S.hero.n)||'Guerreiro',
      username:'',
      avatar:'🛡️',
      xp:xp(),
      level:level(),
      bio:'Em evolução constante.'
    }
  }

  function toastS(t){
    if(window.toast)toast(t);
    else alert(t)
  }

  function initFirebase(){
    let cfg;
    try{cfg=JSON.parse(localStorage.getItem(CFG)||'null')}catch{};
    cfg=cfg||DEFAULT_FIREBASE_CONFIG;

    if(!window.firebase)return false;

    try{
      if(!firebase.apps.length)firebase.initializeApp(cfg);
      auth=firebase.auth();
      db=firebase.firestore();
      online=true;

      auth.onAuthStateChanged(async u=>{
        user=u;
        await socialRender();
        if(u)syncProfile()
      });

      return true
    }catch(e){
      console.error('Firebase initialization:',e);
      online=false;
      return false
    }
  }

  function authBox(){
    if(!online)return `<div class="social-alert">Firebase ainda não configurado. O modo demonstração funciona localmente. Configure seu projeto Firebase para habilitar contas, sincronização e multiplayer.</div>`;

    if(!user)return `<div class="social-card">
      <h3>🔐 Entrar no INVICTO Social</h3>
      <div class="social-form">
        <input id="soc-email" type="email" placeholder="E-mail">
        <input id="soc-pass" type="password" placeholder="Senha (mínimo 6 caracteres)">
        <div class="row">
          <button class="btn" data-soc="login">Entrar</button>
          <button class="btn ghost" data-soc="signup">Criar conta</button>
        </div>
        <button class="btn ghost" data-soc="google">Continuar com Google</button>
        <div class="social-muted">No Electron, login por e-mail costuma ser o caminho mais compatível. O login Google funciona melhor em hospedagem web configurada no Firebase.</div>
      </div>
    </div>`;

    return `<div class="social-card">
      <div class="social-user">
        <div class="social-avatar">${esc((profile().avatar)||'🛡️')}</div>
        <div>
          <b>${esc(user.displayName||profile().name||user.email)}</b>
          <div class="social-muted">${esc(user.email||'Conta conectada')} · ${user.uid.slice(0,8)}</div>
        </div>
        <button class="btn ghost" data-soc="logout">Sair</button>
      </div>
    </div>`
  }

  function socialRender(){
    const root=$('v12');
    if(!root)return;
    let p=profile();
    let demo=!online||!user;

    root.innerHTML=`<div class="social-head">
      <div>
        <h1 style="margin:0">🤝 INVICTO Social</h1>
        <div class="social-muted">Amigos, rivalidades, desafios e guildas</div>
      </div>
      <button class="btn ghost" data-soc="config">⚙ Firebase</button>
    </div>
    ${authBox()}
    <div class="social-tabs">
      ${[['overview','🏠 Visão geral'],['friends','👥 Amigos'],['rank','🏆 Ranking'],['challenges','🎯 Desafios'],['duels','⚔️ Duelos'],['guilds','🛡️ Guildas'],['feed','📣 Feed'],['profile','👤 Perfil']].map(([k,t])=>`<button class="${view===k?'on':''}" data-sview="${k}">${t}</button>`).join('')}
    </div>
    ${demo?'<div class="social-alert">Modo demonstração/local. Seus dados de demonstração ficam neste dispositivo e não são compartilhados. Para multiplayer real, configure o Firebase e faça login.</div>':''}
    <div id="social-content"></div>`;

    renderView();
  }

  function renderView(){
    const c=$('social-content');
    if(!c)return;
    const p=profile();
    const friends=cache.friends;
    let html='';

    if(view==='overview')html=`<div class="social-grid">
      <div class="social-card">
        <h3>Seu perfil</h3>
        <div class="social-user">
          <div class="social-avatar">${esc(p.avatar||'🛡️')}</div>
          <div>
            <b>${esc(p.name)}</b>
            <div class="social-muted">Nível ${p.level||level()} · ${p.xp??xp()} XP</div>
          </div>
        </div>
        <div class="social-muted" style="margin-top:8px">Código: ${esc(user?user.uid:localCode())}</div>
      </div>

      <div class="social-card">
        <h3>👥 Amigos</h3>
        <b style="font-size:28px">${friends.length}</b>
        <div class="social-muted">Conexões</div>
        <button class="btn ghost" data-sview="friends" style="margin-top:8px">Ver amigos</button>
      </div>

      <div class="social-card">
        <h3>🏆 Ranking</h3>
        <div class="social-muted">Compare sua evolução com seus amigos. XP competitivo deve ser calculado por atividades validadas.</div>
        <button class="btn ghost" data-sview="rank" style="margin-top:8px">Abrir ranking</button>
      </div>

      <div class="social-card">
        <h3>🎯 Desafios ativos</h3>
        <b style="font-size:28px">${cache.challenges.filter(x=>!x.completed).length}</b>
        <div class="social-muted">Desafios disponíveis</div>
        <button class="btn ghost" data-sview="challenges" style="margin-top:8px">Ver desafios</button>
      </div>

      <div class="social-card">
        <h3>⚡ Ações rápidas</h3>
        <div class="row" style="flex-wrap:wrap">
          <button class="btn" data-sview="challenges">Criar desafio</button>
          <button class="btn ghost" data-sview="friends">Adicionar amigo</button>
          <button class="btn ghost" data-sview="guilds">Criar guilda</button>
        </div>
      </div>
    </div>`;

    else if(view==='friends')html=`<div class="social-grid">
      <div class="social-card">
        <h3>Adicionar amigo</h3>
        <div class="social-form">
          <input id="friend-code" placeholder="UID ou username">
          <button class="btn" data-soc="addfriend">Enviar solicitação</button>
          <div class="social-muted">Use o UID ou username de alguém que já tenha conta.</div>
        </div>
      </div>

      <div class="social-card">
        <h3>Solicitações recebidas</h3>
        <div class="social-list" id="requests-list">
          ${cache.requests.length?cache.requests.map(r=>`<div class="social-row">
            <div class="social-avatar">👤</div>
            <div>
              <b>${esc(r.name||r.from)}</b>
              <div class="social-muted">${esc(r.from)}</div>
            </div>
            <button class="btn" data-accept="${esc(r.id)}">Aceitar</button>
            <button class="btn ghost" data-reject="${esc(r.id)}">Recusar</button>
          </div>`).join(''):'<div class="social-muted">Nenhuma solicitação.</div>'}
        </div>
      </div>

      <div class="social-card">
        <h3>Seus amigos (${friends.length})</h3>
        <div class="social-list">
          ${friends.length?friends.map(f=>friendRow(f)).join(''):'<div class="social-muted">Você ainda não adicionou amigos.</div>'}
        </div>
      </div>
    </div>`;

    else if(view==='rank')html=`<div class="social-card">
      <h3>🏆 Ranking social</h3>
      <div class="social-muted">Ranking ilustrativo/local. Ranking multiplayer real exige sincronização e validação do XP no servidor.</div>
      <div class="social-list" style="margin-top:10px">
        ${(cache.rank.length?cache.rank:[{name:p.name,level:p.level||level(),xp:p.xp??xp(),avatar:p.avatar||'🛡️',self:true},...friends.map(f=>({name:f.name,level:f.level||1,xp:f.xp||0,avatar:f.avatar||'👤'}))]).sort((a,b)=>(b.xp||0)-(a.xp||0)).map((f,i)=>`<div class="social-row">
          <b style="width:26px">${['🥇','🥈','🥉'][i]||i+1}</b>
          <div class="social-avatar">${esc(f.avatar||'👤')}</div>
          <div>
            <b>${esc(f.name)} ${f.self?'(você)':''}</b>
            <div class="social-muted">Nível ${f.level||1}</div>
          </div>
          <b>${f.xp||0} XP</b>
        </div>`).join('')}
      </div>
    </div>`;

    else if(view==='challenges'||view==='duels')html=`<div class="social-grid">
      <div class="social-card">
        <h3>${view==='duels'?'⚔️ Criar duelo':'🎯 Criar desafio'}</h3>
        <form class="social-form" id="challenge-form">
          <input id="ch-title" required maxlength="50" placeholder="Nome do desafio">
          <textarea id="ch-desc" rows="2" placeholder="Descrição / regras"></textarea>
          <select id="ch-category">
            <option>Treino</option>
            <option>Estudos</option>
            <option>Hábitos</option>
            <option>Tarefas</option>
            <option>Personalizado</option>
          </select>
          <div class="row">
            <input id="ch-target" type="number" min="1" value="5" placeholder="Meta">
            <select id="ch-days">
              <option value="3">3 dias</option>
              <option value="7" selected>7 dias</option>
              <option value="14">14 dias</option>
              <option value="30">30 dias</option>
            </select>
          </div>
          <input id="ch-invites" placeholder="UIDs de amigos para convidar (separados por vírgula)">
          <button class="btn">Criar ${view==='duels'?'duelo':'desafio'}</button>
        </form>
      </div>

      <div class="social-card">
        <h3>${view==='duels'?'Duelos':'Desafios disponíveis'}</h3>
        <div class="social-list">
          ${cache.challenges.filter(x=>view==='duels'?x.type==='duel':x.type!=='duel').map(challengeCard).join('')||'<div class="social-muted">Nenhum desafio ainda. Crie o primeiro!</div>'}
        </div>
      </div>
    </div>`;

    else if(view==='guilds')html=`<div class="social-grid">
      <div class="social-card">
        <h3>🛡️ Criar guilda</h3>
        <div class="social-form">
          <input id="guild-name" maxlength="35" placeholder="Nome da guilda">
          <textarea id="guild-desc" rows="2" placeholder="Descrição"></textarea>
          <button class="btn" data-soc="createguild">Criar guilda</button>
        </div>
      </div>

      <div class="social-card">
        <h3>Suas guildas</h3>
        <div class="social-list">
          ${cache.guilds.map(g=>`<div class="social-row">
            <div class="social-avatar">🛡️</div>
            <div>
              <b>${esc(g.name)}</b>
              <div class="social-muted">${(g.members||[]).length} membros · ${esc(g.description||'')}</div>
            </div>
            <button class="btn ghost" data-ginvite="${esc(g.id)}">Convidar</button>
          </div>`).join('')||'<div class="social-muted">Você ainda não participa de guildas.</div>'}
        </div>
      </div>
    </div>`;

    else if(view==='feed')html=`<div class="social-grid">
      <div class="social-card">
        <h3>📣 Compartilhar atividade</h3>
        <div class="social-form">
          <textarea id="feed-msg" rows="3" maxlength="240" placeholder="Compartilhe uma conquista ou atualização"></textarea>
          <button class="btn" data-soc="post">Publicar</button>
        </div>
      </div>

      <div class="social-card">
        <h3>Feed</h3>
        <div class="social-list">
          ${cache.feed.map(f=>`<div class="social-row">
            <div class="social-avatar">${esc(f.avatar||'📣')}</div>
            <div>
              <b>${esc(f.name||'Usuário')}</b>
              <div>${esc(f.message||f.text||'')}</div>
              <div class="social-muted">${dateLabel(f.createdAt)}</div>
            </div>
          </div>`).join('')||'<div class="social-muted">Ainda não há publicações.</div>'}
        </div>
      </div>
    </div>`;

    else if(view==='profile')html=`<div class="social-card">
      <h3>👤 Editar perfil social</h3>
      <div class="social-form">
        <label>Nome público<input id="prof-name" maxlength="24" value="${esc(p.name)}"></label>
        <label>Username<input id="prof-user" maxlength="20" value="${esc(p.username||'')}" placeholder="sem espaços"></label>
        <label>Avatar / emoji<input id="prof-avatar" maxlength="4" value="${esc(p.avatar||'🛡️')}"></label>
        <label>Bio<textarea id="prof-bio" rows="2">${esc(p.bio||'')}</textarea></label>
        <button class="btn" data-soc="saveprofile">Salvar perfil</button>
        <div class="social-muted">Nível e XP são obtidos do sistema pessoal do INVICTO.</div>
      </div>
    </div>

    <div class="social-card" style="margin-top:12px">
      <h3>☁️ Sincronização dos dados do INVICTO</h3>
      <label style="display:flex;gap:8px;align-items:center">
        <input id="cloud-auto" type="checkbox" ${syncEnabled()?'checked':''} ${online&&user?'':'disabled'}>
        Sincronizar automaticamente quando salvar
      </label>
      <div class="row" style="flex-wrap:wrap;margin-top:8px">
        <button class="btn" data-soc="cloudpush" ${online&&user?'':'disabled'}>Enviar dados locais</button>
        <button class="btn ghost" data-soc="cloudpull" ${online&&user?'':'disabled'}>Restaurar da nuvem</button>
      </div>
      <div class="social-muted" style="margin-top:8px">A sincronização dos dados pessoais é separada do perfil social e só funciona após login. Use backup local antes de restaurar.</div>
    </div>`;

    c.innerHTML=html;
  }

  function localCode(){
    let l=readLocal();
    if(!l.code){
      l.code='LOCAL-'+Math.random().toString(36).slice(2,8).toUpperCase();
      writeLocal(l)
    }
    return l.code
  }

  function friendRow(f){
    return `<div class="social-row">
      <div class="social-avatar">${esc(f.avatar||'👤')}</div>
      <div>
        <b>${esc(f.name||f.username||'Amigo')}</b>
        <div class="social-muted">Nível ${f.level||1} · ${f.xp||0} XP</div>
      </div>
      <button class="btn ghost" data-challenge-friend="${esc(f.uid||f.id||'')}">Desafiar</button>
    </div>`
  }

  function challengeCard(ch){
    let progress=ch.progress||0,target=ch.target||1;
    return `<div class="social-row" style="display:block">
      <b>${esc(ch.title)}</b>
      <div class="social-muted">${esc(ch.category||'Personalizado')} · ${ch.days||7} dias · ${ch.participants?.length||1} participantes</div>
      <div>${esc(ch.description||'')}</div>
      <div class="social-progress"><i style="width:${Math.min(100,progress/target*100)}%"></i></div>
      <div class="social-muted">${progress}/${target}</div>
      <div class="row" style="margin-top:6px">
        <button class="btn" data-join="${esc(ch.id)}">Participar</button>
        <button class="btn ghost" data-progress="${esc(ch.id)}">+1 progresso</button>
        <button class="btn ghost" data-invite="${esc(ch.id)}">Convidar</button>
      </div>
    </div>`
  }

  function dateLabel(d){
    try{
      if(d?.toDate)d=d.toDate();
      if(d?.seconds)d=new Date(d.seconds*1000);
      if(!d)d=new Date();
      return new Date(d).toLocaleString('pt-BR')
    }catch{return 'agora'}
  }

  async function loadData(){
    if(!online||!user){
      let l=readLocal();
      cache.friends=l.friends||[];
      cache.requests=l.requests||[];
      cache.challenges=l.challenges||[];
      cache.guilds=l.guilds||[];
      cache.feed=l.feed||[];
      cache.rank=[];
      return
    }

    try{
      let uid=user.uid;
      const [f,req,ch,g,feed,rank]=await Promise.all([
        db.collection('friends').doc(uid).collection('list').get(),
        db.collection('friendRequests').where('to','==',uid).where('status','==','pending').get(),
        db.collection('challenges').where('participants','array-contains',uid).get(),
        db.collection('guilds').where('members','array-contains',uid).get(),
        db.collection('feed').orderBy('createdAt','desc').limit(30).get(),
        db.collection('profiles').orderBy('xp','desc').limit(30).get()
      ]);

      cache.friends=f.docs.map(x=>x.data());
      cache.requests=req.docs.map(x=>({id:x.id,...x.data()}));
      cache.challenges=ch.docs.map(x=>({id:x.id,...x.data()}));

      await Promise.all(cache.challenges.map(async ch=>{
        try{
          let p=await db.collection('challenges').doc(ch.id).collection('progress').doc(uid).get();
          ch.progress=p.exists?(p.data().value||0):0
        }catch{ch.progress=0}
      }));

      cache.guilds=g.docs.map(x=>({id:x.id,...x.data()}));
      cache.feed=feed.docs.map(x=>x.data());
      cache.rank=rank.docs.map(x=>x.data());

    }catch(e){
      console.warn('Social load:',e);
      toastS('Erro ao carregar dados sociais. Confira as regras do Firestore.')
    }
  }

  async function syncProfile(){
    if(!online||!user)return;
    try{
      let p=profile(),data={
        uid:user.uid,
        name:user.displayName||p.name||'Usuário',
        username:(p.username||'').toLowerCase(),
        avatar:p.avatar||'🛡️',
        bio:p.bio||'',
        xp:xp(),
        level:level(),
        updatedAt:firebase.firestore.FieldValue.serverTimestamp()
      };
      await db.collection('profiles').doc(user.uid).set(data,{merge:true})
    }catch(e){console.warn('profile sync',e)}
  }

  async function demoAction(fn){
    let l=readLocal();
    fn(l);
    writeLocal(l);
    await loadData();
    renderView()
  }

  async function addFriend(code){
    code=code.trim();
    if(!code)return toastS('Digite o UID ou username.');
    if(!online||!user){
      toastS('No modo demonstração, solicitações não são compartilhadas. Configure Firebase e faça login.');
      return
    }

    try{
      let target;
      if(code===user.uid){
        toastS('Você não pode adicionar a si mesmo.');
        return
      }

      let doc=await db.collection('profiles').doc(code).get();
      if(doc.exists)target=doc.data();
      else{
        let q=await db.collection('profiles').where('username','==',code.toLowerCase()).limit(1).get();
        if(!q.empty)target=q.docs[0].data()
      }

      if(!target){
        toastS('Usuário não encontrado.');
        return
      }

      await db.collection('friendRequests').add({
        from:user.uid,
        to:target.uid,
        status:'pending',
        fromName:user.displayName||profile().name,
        createdAt:firebase.firestore.FieldValue.serverTimestamp()
      });
      toastS('Solicitação enviada!')

    }catch(e){
      toastS('Não foi possível enviar: '+e.message)
    }
  }
    async function acceptRequest(id){
    if(!online||!user){
      return demoAction(l=>{
        l.requests=(l.requests||[]).filter(r=>r.id!==id);
        toastS('Modo demo: solicitação removida')
      })
    }

    try{
      let r=await db.collection('friendRequests').doc(id).get();
      let d=r.data();
      if(!d)return;

      await Promise.all([
        db.collection('friends').doc(user.uid).collection('list').doc(d.from).set({
          uid:d.from,
          name:d.fromName||'Amigo',
          addedAt:firebase.firestore.FieldValue.serverTimestamp()
        }),

        db.collection('friends').doc(d.from).collection('list').doc(user.uid).set({
          uid:user.uid,
          name:user.displayName||profile().name,
          addedAt:firebase.firestore.FieldValue.serverTimestamp()
        }),

        r.ref.update({status:'accepted'})
      ]);

      await loadData();
      renderView()

    }catch(e){
      toastS('Erro ao aceitar solicitação: '+e.message)
    }
  }

  async function rejectRequest(id){
    if(online&&user){
      await db.collection('friendRequests').doc(id).update({status:'rejected'});
      await loadData();
      renderView()
    }else{
      demoAction(l=>{
        l.requests=(l.requests||[]).filter(r=>r.id!==id)
      })
    }
  }

  async function createChallenge(type){
    let title=$('ch-title').value.trim();
    if(!title)return;

    let invited=($('ch-invites')?.value||'')
      .split(',')
      .map(x=>x.trim())
      .filter(Boolean);

    let ch={
      title,
      description:$('ch-desc').value,
      category:$('ch-category').value,
      target:+$('ch-target').value||1,
      days:+$('ch-days').value||7,
      type,
      progress:0,
      participants:user?[user.uid,...invited]:['local'],
      createdAt:Date.now(),
      completed:false
    };

    if(online&&user){
      try{
        ch.createdBy=user.uid;
        ch.participants=[user.uid,...invited];
        ch.createdAt=firebase.firestore.FieldValue.serverTimestamp();

        let ref=await db.collection('challenges').add(ch);
        ch.id=ref.id

      }catch(e){
        toastS('Falha ao criar desafio: '+e.message);
        return
      }

    }else{
      ch.id='local-'+Date.now();

      await demoAction(l=>{
        l.challenges=l.challenges||[];
        l.challenges.push(ch)
      });

      return
    }

    await loadData();
    renderView();
    toastS('Desafio criado!')
  }

  async function joinChallenge(id){
    if(online&&user){
      try{
        await db.collection('challenges').doc(id).update({
          participants:firebase.firestore.FieldValue.arrayUnion(user.uid)
        });

        await loadData();
        renderView()

      }catch(e){
        toastS('Erro ao participar: '+e.message)
      }

    }else{
      demoAction(l=>{
        let ch=(l.challenges||[]).find(x=>x.id===id);
        if(ch&&!ch.participants.includes('local'))
          ch.participants.push('local')
      })
    }
  }

  async function addProgress(id){
    if(online&&user){
      try{
        let ref=db.collection('challenges').doc(id);

        await ref.collection('progress').doc(user.uid).set({
          value:firebase.firestore.FieldValue.increment(1),
          updatedAt:firebase.firestore.FieldValue.serverTimestamp()
        },{merge:true});

        await loadData();
        renderView()

      }catch(e){
        toastS('Falha ao registrar: '+e.message)
      }

    }else{
      demoAction(l=>{
        let ch=(l.challenges||[]).find(x=>x.id===id);
        if(ch)ch.progress=Math.min(ch.target,(ch.progress||0)+1)
      })
    }
  }

  async function createGuild(){
    let name=$('guild-name').value.trim();
    if(!name)return;

    let g={
      name,
      description:$('guild-desc').value,
      members:user?[user.uid]:['local'],
      owner:user?.uid||'local',
      createdAt:Date.now()
    };

    if(online&&user){
      try{
        g.createdAt=firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('guilds').add(g)

      }catch(e){
        toastS('Falha ao criar guilda: '+e.message);
        return
      }

    }else{
      await demoAction(l=>{
        l.guilds=l.guilds||[];
        l.guilds.push(g)
      })
    }

    await loadData();
    renderView();
    toastS('Guilda criada!')
  }

  async function inviteGuild(id){
    let uid=prompt('UID do amigo que deseja convidar para a guilda:');
    if(!uid)return;

    if(online&&user){
      try{
        await db.collection('guilds').doc(id).update({
          members:firebase.firestore.FieldValue.arrayUnion(uid)
        });

        await loadData();
        renderView();
        toastS('Convite adicionado. A guilda aparecerá para o usuário.')

      }catch(e){
        toastS('Falha ao convidar: '+e.message)
      }

    }else{
      demoAction(l=>{
        let g=(l.guilds||[]).find(x=>x.id===id);
        if(g&&!g.members.includes(uid))g.members.push(uid);
        toastS('Convite ilustrativo no modo local.')
      })
    }
  }

  async function inviteChallenge(id){
    let uid=prompt('Digite o UID do amigo que deseja convidar:');
    if(!uid)return;

    if(online&&user){
      try{
        await db.collection('challenges').doc(id).update({
          participants:firebase.firestore.FieldValue.arrayUnion(uid)
        });

        await loadData();
        renderView();
        toastS('Convite registrado. O desafio aparecerá para esse usuário.')

      }catch(e){
        toastS('Falha ao convidar: '+e.message)
      }

    }else{
      demoAction(l=>{
        let ch=(l.challenges||[]).find(x=>x.id===id);
        if(ch&&!ch.participants.includes(uid))ch.participants.push(uid);
        toastS('Convite apenas ilustrativo no modo local.')
      })
    }
  }

  async function postFeed(){
    let msg=$('feed-msg').value.trim();
    if(!msg)return;

    let f={
      name:user?.displayName||profile().name,
      avatar:profile().avatar||'📣',
      message:msg,
      createdAt:Date.now(),
      uid:user?.uid||'local'
    };

    if(online&&user){
      try{
        f.createdAt=firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('feed').add(f)

      }catch(e){
        toastS('Falha ao publicar: '+e.message);
        return
      }

    }else{
      await demoAction(l=>{
        l.feed=l.feed||[];
        l.feed.unshift(f)
      })
    }

    await loadData();
    renderView()
  }

  async function saveProfile(){
    let l=readLocal();

    l.profile={
      ...profile(),
      name:$('prof-name').value.trim()||'Guerreiro',
      username:$('prof-user').value.trim().replace(/\s+/g,'').toLowerCase(),
      avatar:$('prof-avatar').value.trim()||'🛡️',
      bio:$('prof-bio').value.trim(),
      xp:xp(),
      level:level()
    };

    writeLocal(l);

    if(online&&user){
      try{
        await syncProfile()
      }catch(e){
        toastS('Perfil salvo localmente, sincronização falhou')
      }
    }

    toastS('Perfil salvo!');
    await socialRender()
  }

  function syncEnabled(){
    return localStorage.getItem('invicto-social-auto-sync')==='1'
  }

  let syncTimer=null;

  async function cloudPush(data=S){
    if(!online||!user){
      toastS('Faça login no Firebase primeiro.');
      return
    }

    try{
      let copy=JSON.parse(JSON.stringify(data));
      delete copy.bg;
      let payload=JSON.stringify(copy);

      if(payload.length>900000){
        toastS('Dados grandes demais para sincronizar neste formato. Remova arquivos/imagens incorporados e tente novamente.');
        return
      }

      await db.collection('users').doc(user.uid).collection('sync').doc('main').set({
        payload:payload,
        updatedAt:firebase.firestore.FieldValue.serverTimestamp(),
        schema:1
      });

      toastS('Dados enviados para a nuvem! (imagem de fundo excluída)')

    }catch(e){
      toastS('Falha ao sincronizar: '+e.message)
    }
  }

  async function cloudPull(){
    if(!online||!user){
      toastS('Faça login no Firebase primeiro.');
      return
    }

    try{
      let d=await db.collection('users').doc(user.uid).collection('sync').doc('main').get();

      if(!d.exists){
        toastS('Não há backup na nuvem.');
        return
      }

      let cloud=JSON.parse(d.data().payload||'{}');

      if(!confirm('Restaurar dados da nuvem substituirá os dados atuais deste dispositivo. Faça backup antes. Continuar?'))
        return;

      S=cloud;
      if(!S.days)S.days={};
      save();
      location.reload()

    }catch(e){
      toastS('Falha ao restaurar: '+e.message)
    }
  }

  window.socialAutoSync=function(data){
    if(!syncEnabled()||!online||!user)return;
    clearTimeout(syncTimer);
    syncTimer=setTimeout(()=>cloudPush(data).catch(()=>{}),1800)
  };

  async function configure(){
    let existing={};
    try{
      existing=JSON.parse(localStorage.getItem(CFG)||'{}')
    }catch{};

    let raw=prompt(
      'Cole a configuração Firebase (objeto firebaseConfig em JSON):\nEx.: {"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}',
      JSON.stringify(existing)
    );

    if(raw===null)return;

    try{
      let c=JSON.parse(raw);
      if(!c.apiKey||!c.projectId||!c.appId)
        throw Error('Configuração incompleta');

      localStorage.setItem(CFG,JSON.stringify(c));
      location.reload()

    }catch(e){
      toastS('JSON inválido ou configuração incompleta')
    }
  }

  async function authAction(a){
    if(!online){
      toastS('Configure o Firebase primeiro.');
      return
    }

    let email=$('soc-email')?.value||'';
    let pass=$('soc-pass')?.value||'';

    try{
      if(a==='signup')
        await auth.createUserWithEmailAndPassword(email,pass);
      else if(a==='login')
        await auth.signInWithEmailAndPassword(email,pass);
      else if(a==='google'){
        let p=new firebase.auth.GoogleAuthProvider();
        await auth.signInWithPopup(p)
      }
      else if(a==='logout')
        await auth.signOut()

    }catch(e){
      toastS(e.message)
    }
  }

  $('v12')?.addEventListener('click',async e=>{
    let b=e.target.closest('[data-soc],[data-sview],[data-accept],[data-reject],[data-join],[data-progress],[data-invite],[data-ginvite]');
    if(!b)return;

    if(b.dataset.sview){
      view=b.dataset.sview;
      renderView();
      return
    }

    if(b.dataset.soc){
      let a=b.dataset.soc;

      if(a==='config')return configure();
      if(a==='login'||a==='signup'||a==='google'||a==='logout')return authAction(a);
      if(a==='addfriend')return addFriend($('friend-code')?.value||'');
      if(a==='createguild')return createGuild();
      if(a==='post')return postFeed();
      if(a==='saveprofile')return saveProfile();
      if(a==='cloudpush')return cloudPush();
      if(a==='cloudpull')return cloudPull();

      return
    }

    if(b.dataset.accept)return acceptRequest(b.dataset.accept);
    if(b.dataset.reject)return rejectRequest(b.dataset.reject);
    if(b.dataset.join)return joinChallenge(b.dataset.join);
    if(b.dataset.progress)return addProgress(b.dataset.progress);
    if(b.dataset.invite)return inviteChallenge(b.dataset.invite);
    if(b.dataset.ginvite)return inviteGuild(b.dataset.ginvite)
  });

  $('v12')?.addEventListener('change',e=>{
    if(e.target.id==='cloud-auto'){
      localStorage.setItem('invicto-social-auto-sync',e.target.checked?'1':'0');
      toastS(e.target.checked?'Sincronização automática ativada':'Sincronização automática desativada')
    }
  });

  $('v12')?.addEventListener('submit',e=>{
    if(e.target.id==='challenge-form'){
      e.preventDefault();
      createChallenge(view==='duels'?'duel':'challenge')
    }
  });

  $('v12')?.addEventListener('click',e=>{
    let f=e.target.closest('[data-challenge-friend]');
    if(f){
      view='challenges';
      renderView();
      $('ch-title').value='Desafio com amigo';
      toastS('Crie o desafio e convide seu amigo pelo sistema de participantes.')
    }
  });

  window.socialRender=async function(){
    if(!online){
      await loadData()
    }else if(user){
      await loadData()
    }
    renderView()
  };

  initFirebase();

  if(!online){
    loadData().then(()=>{
      if($('v12')&&!$('v12').hidden)socialRender()
    })
  }
})();
