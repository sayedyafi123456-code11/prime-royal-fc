(() => {
  const SUPABASE_URL = 'https://tawicdsnmjycyzzozruy.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_MLIqcA4bHhVmVipzj7mYqw_RuKfU5wy';
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  window.prfcSupabase = client;
  const style = document.createElement('style');
  style.textContent = `
    #authGate{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:linear-gradient(135deg,#eef1f5,#dfe4eb);font-family:'DM Sans',sans-serif}
    #authGate .auth-card{width:min(440px,100%);padding:30px;border:1px solid #fff;border-radius:24px;background:rgba(255,255,255,.88);box-shadow:0 24px 70px #26344718}
    #authGate h1{font-size:25px;letter-spacing:-1px;margin:0 0 7px;color:#202632}
    #authGate p{font-size:12px;color:#89929e;line-height:1.6;margin:0 0 20px}
    #authGate label{display:block;font-size:10px;font-weight:700;letter-spacing:1px;color:#7d8794;margin:13px 0 6px}
    #authGate input{width:100%;padding:13px 14px;border:1px solid #dfe4ea;border-radius:11px;background:#fff;font:13px 'DM Sans';outline:none}
    #authGate input:focus{border-color:#8998aa}
    #authGate .auth-switch{display:flex;gap:8px;margin:0 0 18px}
    #authGate button{cursor:pointer;border:0;border-radius:10px;padding:12px 15px;font:600 11px 'DM Sans'}
    #authGate .auth-switch button{flex:1;background:#f0f2f5;color:#697483}
    #authGate .auth-switch button.active{background:#29323e;color:#fff}
    #authGate .auth-submit{width:100%;margin-top:18px;background:#29323e;color:#fff}
    #authGate .auth-message{min-height:18px;margin:12px 0 0;color:#687586;font-size:11px}
    #authGate .auth-brand{font-size:9px;letter-spacing:2px;color:#99a2ae;margin-bottom:22px;font-weight:700}
  `;
  document.head.appendChild(style);
  const gate=document.createElement('div');
  gate.id='authGate';
  gate.innerHTML=`
    <div class="auth-card">
      <div class="auth-brand">PRIME ROYAL FC · TEAM ACCESS</div>
      <h1>Welcome to the team.</h1>
      <p>Create the club space as Captain, or join your team with its private code.</p>
      <div class="auth-switch">
        <button type="button" class="active" data-mode="create">Create team</button>
        <button type="button" data-mode="join">Join team</button>
      </div>
      <form id="teamAccessForm">
        <label for="prfcUsername">USERNAME</label>
        <input id="prfcUsername" autocomplete="username" minlength="3" maxlength="20" placeholder="Choose a username" required>
        <div id="codeField">
          <label for="prfcTeamCode">PRIVATE TEAM CODE (8+ CHARACTERS)</label>
          <input id="prfcTeamCode" type="password" minlength="8" maxlength="64" autocomplete="new-password" placeholder="Create your private code" required>
        </div>
        <button class="auth-submit" id="authSubmit" type="submit">Create Captain account</button>
        <div class="auth-message" id="authMessage" role="status"></div>
      </form>
    </div>`;
  document.body.appendChild(gate);
  let mode='create';
  const message=document.getElementById('authMessage');
  const submit=document.getElementById('authSubmit');
  const codeInput=document.getElementById('prfcTeamCode');
  function setMode(next){
    mode=next;
    gate.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
    submit.textContent=mode==='create'?'Create Captain account':'Join PRIME ROYAL FC';
    codeInput.placeholder=mode==='create'?'Create your private code':'Enter your team code';
    message.textContent='';
  }
  gate.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
  async function init(){
    try{
      let {data:{session},error}=await client.auth.getSession();
      if(error) throw error;
      if(!session){
        const result=await client.auth.signInAnonymously();
        if(result.error) throw result.error;
        session=result.data.session;
      }
      const membership=await client.from('team_members').select('team_id,role').eq('user_id',session.user.id).limit(1).maybeSingle();
      if(membership.error) throw membership.error;
      if(membership.data){gate.remove();window.dispatchEvent(new Event('prfc:membership-ready'));return;}
    }catch(err){
      message.textContent='Connection issue: '+(err.message||'Please refresh and try again.');
    }
  }
  document.getElementById('teamAccessForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const username=document.getElementById('prfcUsername').value.trim();
    const teamCode=codeInput.value.trim();
    if(!/^[a-zA-Z0-9._-]{3,20}$/.test(username)){
      message.textContent='Use 3–20 letters, numbers, dots, _ or - for username.';return;
    }
    if(teamCode.length<8){message.textContent='Team Code must have at least 8 characters.';return;}
    submit.disabled=true;submit.textContent='Please wait…';message.textContent='';
    try{
      const {data:{session}}=await client.auth.getSession();
      if(!session) throw new Error('Sign-in session missing. Refresh the page.');
      const rpcName=mode==='create'?'create_prime_team':'join_prime_team';
      const {error}=await client.rpc(rpcName,{p_username:username,p_team_code:teamCode});
      if(error) throw error;
      message.textContent='Team access ready. Opening your team…';
      gate.remove();
      window.dispatchEvent(new Event('prfc:membership-ready'));
    }catch(err){
      message.textContent=err.message||'Could not complete team access.';
      submit.disabled=false;submit.textContent=mode==='create'?'Create Captain account':'Join PRIME ROYAL FC';
    }
  });
  window.prfcAuthReady = init();
})();