/* Lightweight AI-style chatbot for GestuHome (no backend required)
   - Polite defaults with simple intent matching
   - If window.GH_CHAT_API is defined, will POST to that endpoint {messages:[...]} and expect {reply}
*/
(function(){
  const state = { messages: [] };

  function el(tag, attrs={}, children=[]) {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v]) => {
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v);
    });
    children.forEach(c => e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return e;
  }

  function ensureUI(){
    if (document.getElementById('gh-chat-launcher')) return;
    const launcher = el('button', { id: 'gh-chat-launcher', class: 'chatbot-launcher', 'aria-label': 'Open chat' }, [ '💬' ]);
    const win = el('div', { id: 'gh-chat-window', class: 'chatbot-window', role: 'dialog', 'aria-label': 'GestuHome chat', 'aria-modal': 'false' });
    const header = el('div', { class: 'chatbot-header' }, [
      el('div', { class: 'chatbot-title' }, [ 'GestuHome Assistant' ]),
      el('button', { id: 'gh-chat-close', 'aria-label': 'Close chat', class: 'btn-ghost', style: 'border:none;background:transparent' }, [ '✕' ])
    ]);
    const messages = el('div', { id: 'gh-chat-messages', class: 'chatbot-messages' });
    const inputWrap = el('div', { class: 'chatbot-input' });
    const input = el('input', { id: 'gh-chat-input', type: 'text', placeholder: 'Ask about features, accessibility, pricing...' });
    const send = el('button', { id: 'gh-chat-send', type: 'button' }, [ 'Send' ]);
    inputWrap.appendChild(input); inputWrap.appendChild(send);
    win.appendChild(header); win.appendChild(messages); win.appendChild(inputWrap);
    document.body.appendChild(launcher); document.body.appendChild(win);

    launcher.addEventListener('click', () => openChat(true));
    document.getElementById('gh-chat-close').addEventListener('click', () => openChat(false));
    send.addEventListener('click', onSend);
    input.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ onSend(); }});

    // Greet politely
    botReply("Hi! I'm here to help with GestuHome. Ask me about features, accessibility, or getting involved.");
  }

  function openChat(open){
    const win = document.getElementById('gh-chat-window');
    const launcher = document.getElementById('gh-chat-launcher');
    if (!win || !launcher) return;
    if (open){
      win.classList.add('open');
      launcher.setAttribute('aria-expanded','true');
      setTimeout(()=>{
        const input = document.getElementById('gh-chat-input');
        input && input.focus();
      }, 50);
    } else {
      win.classList.remove('open');
      launcher.setAttribute('aria-expanded','false');
    }
  }

  function renderMessage(role, text){
    const wrap = el('div', { class: `chatbot-msg ${role}` }, [ text ]);
    document.getElementById('gh-chat-messages').appendChild(wrap);
    const scroller = document.getElementById('gh-chat-messages');
    scroller.scrollTop = scroller.scrollHeight;
  }

  function onSend(){
    const input = document.getElementById('gh-chat-input');
    if (!input || !input.value.trim()) return;
    const content = input.value.trim(); input.value='';
    userSay(content);
  }

  function userSay(text){
    state.messages.push({ role:'user', content: text });
    renderMessage('user', text);
    respond(text);
  }

  function botReply(text){
    state.messages.push({ role:'assistant', content: text });
    renderMessage('bot', text);
  }

  async function respond(text){
    const endpoint = window.GH_CHAT_API; // optional
    if (endpoint){
      try{
        const res = await fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ messages: state.messages.slice(-8) }) });
        const data = await res.json();
        if (data && data.reply){ botReply(data.reply); return; }
      }catch(e){ /* fall through to local */ }
    }
    // Local polite fallback
    botReply(generateLocalAnswer(text));
  }

  function generateLocalAnswer(q){
    const s = q.toLowerCase();
    if (s.includes('price') || s.includes('cost')){
      return "Thanks for asking! Pricing is being finalized. We offer early access for collaborators and pilot partners—feel free to leave your details on the Contact or Collaboration page and we’ll follow up politely.";
    }
    if (s.includes('access') || s.includes('disab') || s.includes('elder') || s.includes('inclusive')){
      return "GestuHome is designed accessibility-first: gesture control, facial recognition, and optional voice—so users with limited mobility or speech can control their homes politely and safely.";
    }
    if (s.includes('gesture')){
      return "Our gesture control lets you wave or use simple hand signs to trigger actions like lights, media, or scenes. Sensitivity can be tuned to each person.";
    }
    if (s.includes('face') || s.includes('facial')){
      return "Facial recognition can personalize settings and provide safe access. We prioritize privacy with on-device options where possible.";
    }
    if (s.includes('voice')){
      return "Voice is available as a complementary option. We ensure non-voice alternatives always exist, so control remains inclusive.";
    }
    if (s.includes('partner') || s.includes('invest') || s.includes('beta')){
      return "We’d love to collaborate! Please visit Collaboration or Investors to share details—our team will respond kindly and promptly.";
    }
    if (s.includes('contact')){
      return "You can reach us on the Contact page or email hello@gestuhome.example. We respond within a few business days.";
    }
    return "Thanks for your question! I’ll do my best to help. Could you share a bit more detail about what you’d like to know regarding GestuHome’s gesture, face, or voice features?";
  }

  document.addEventListener('DOMContentLoaded', ensureUI);
})();


