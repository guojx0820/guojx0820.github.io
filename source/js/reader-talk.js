// SPDX-License-Identifier: MIT
// Page-scoped, read-only API client. GitHub handles login, confirmation and moderation.
(() => {
  'use strict';
  const repo = 'guojx0820/guojx0820.github.io';
  const web = 'https://github.com/' + repo + '/issues';
  const api = 'https://api.github.com';
  const host = document.querySelector('#post,#page,#archive,#category,#tag,#recent-posts,#body-wrap main#content-inner > div:first-child');
  if (!host || document.querySelector('.lm-talk') || /\/404(?:\.html|\/)?$/.test(location.pathname)) return;
  let path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
  try { path = decodeURI(path).normalize('NFC'); } catch {}
  // Reproducible across domains, anchors, campaign parameters and index.html aliases.
  let id = 2166136261;
  for (const ch of path) id = Math.imul(id ^ ch.codePointAt(0), 16777619);
  const key = 'blogtalk' + (id >>> 0).toString(16).padStart(8,'0');
  const prefix = '[' + key + '] ';
  const query = 'repo:' + repo + ' is:issue is:open in:title ' + key;
  const url = 'https://www.guojxblog.cn' + location.pathname.replace(/index\.html$/, '');
  const title = (document.querySelector('h1')?.textContent.trim() || document.title).slice(0,76);
  const box = document.getElementById('post-comment') || document.createElement('div');
  if (!box.isConnected) host.append(box);
  box.id = 'post-comment';
  box.innerHTML = `<section class="lm-talk" aria-label="读者评论">
    <div class="lm-line lm-split"><div class="lm-line"><span class="lm-symbol" aria-hidden="true">···</span><span role="heading" aria-level="2" class="lm-head">评论与交流</span></div><button type="button" data-refresh>刷新评论 ↻</button></div>
    <form class="lm-compose"><textarea aria-label="评论内容" placeholder="写下你的想法，或分享使用中遇到的问题…" maxlength="480" required></textarea>
      <div class="lm-line lm-split"><span class="lm-sub" data-size>0 / 480</span><button type="submit" class="lm-go">去 GitHub 确认发布 ↗</button></div></form>
    <div class="lm-sub lm-note">公开评论需登录 GitHub，保留预填标题并提交后，返回这里刷新。请勿填写密钥、联系方式或其他隐私信息。</div>
    <div class="lm-sub" role="status" aria-live="polite"></div><div data-list></div>
    <div class="lm-line lm-split lm-foot"><a target="_blank" rel="noopener noreferrer">在 GitHub 查看讨论 ↗</a><button type="button" data-more hidden>加载更多</button></div>
  </section>`;
  const $ = s => box.querySelector(s);
  const field = $('textarea'), state = $('[role=status]'), list = $('[data-list]'), more = $('[data-more]');
  $('.lm-foot a').href = web + '?q=' + encodeURIComponent(query);
  field.oninput = () => { $('[data-size]').textContent = field.value.length + ' / 480'; field.setCustomValidity(''); };
  let returning = false;
  $('form').onsubmit = e => {
    e.preventDefault();
    if (!field.value.trim()) { field.setCustomValidity('请先填写评论内容'); field.reportValidity(); return; }
    const dest = new URL(web + '/new');
    dest.searchParams.set('title',prefix + title);
    dest.searchParams.set('body',field.value.trim() + '\n\n<!-- page: ' + url + ' -->');
    returning = true;
    window.open(dest.href,'_blank','noopener,noreferrer');
    state.textContent = '请在 GitHub 确认提交，未提交前这里会保留草稿。';
  };
  const add = (parent,tag,cls,content) => {
    const el = document.createElement(tag);
    el.className = cls; el.textContent = content; parent.append(el); return el;
  };
  async function get(path) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(),10000);
    try {
      const r = await fetch(api + path,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if (!r.ok) throw Error(String(r.status));
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  function entry(parent,data,number) {
    const item = add(parent,'div','lm-entry','');
    const head = add(item,'div','lm-line','');
    const login = data.user?.login || 'GitHub 用户';
    add(head,'span','lm-avatar',login[0].toUpperCase());
    add(head,'span','lm-user',login);
    if (data.user?.id === 79820836) add(head,'span','lm-sub','博主');
    add(head,'time','lm-sub',new Date(data.created_at).toLocaleDateString('zh-CN'));
    add(item,'div','lm-body',(data.body || '').replace(/\s*<!-- page: [^>]*-->\s*$/,''));
    if (!number) return;
    const row = add(item,'div','lm-line','');
    const a = add(row,'a','','回复 ↗');
    a.href = web + '/' + number + '#issuecomment-new'; a.target = '_blank'; a.rel = 'noopener noreferrer';
    if (data.comments > 0) {
      const toggle = add(row,'button','','查看 ' + data.comments + ' 条回复');
      toggle.type = 'button';
      let page = 1;
      toggle.onclick = async () => {
        toggle.disabled = true;
        try {
          const replies = await get('/repos/' + repo + '/issues/' + number + '/comments?per_page=30&page=' + page);
          replies.forEach(r => entry(item,r));
          toggle.hidden = replies.length < 30 || page * 30 >= data.comments;
          toggle.textContent = '更多回复'; page++;
        } catch { toggle.textContent = '未能读取回复，点击重试'; }
        finally { toggle.disabled = false; }
      };
    }
  }
  let busy = false, next = 1, last = 0;
  async function load(reset=true) {
    if (busy) return;
    busy = true; last = Date.now(); state.textContent = '正在读取评论…';
    const page = reset ? 1 : next;
    try {
      const result = await get('/search/issues?q=' + encodeURIComponent(query) + '&sort=created&order=desc&per_page=10&page=' + page);
      if (!Array.isArray(result.items) || result.incomplete_results) throw Error('incomplete');
      if (reset) list.replaceChildren();
      for (const i of result.items) {
        if (i.title.startsWith(prefix) && Number.isSafeInteger(i.number) && !i.pull_request) entry(list,i,i.number);
      }
      next = page + 1;
      more.hidden = page * 10 >= Math.min(result.total_count,1000);
      state.textContent = list.childElementCount ? '已显示 ' + list.childElementCount + ' 条讨论 · 最新在前' : '暂无评论，欢迎留下第一条。新评论可能需要稍等片刻才能显示。';
    } catch (err) {
      state.textContent = (['403','429'].includes(err.message) ? 'GitHub 访问频率受限。' : '暂时无法读取评论。') + '请稍后刷新，或在下方打开 GitHub 查看讨论。';
    } finally { busy = false; }
  }
  $('[data-refresh]').onclick = () => load();
  more.onclick = () => load(false);
  document.addEventListener('visibilitychange',() => {
    if (!document.hidden && returning && Date.now() - last > 4000) { returning = false; load(); }
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(records => {
      if (records.some(r => r.isIntersecting)) { io.disconnect(); if (!last) load(); }
    },{rootMargin:'360px'});
    io.observe(box);
  } else load();
})();