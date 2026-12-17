// A stand-in for Supabase (sign-in, database, file storage) that lives only inside a test run.
//
// The website talks to Supabase over plain HTTPS. These tests answer those calls themselves, from
// tables kept in memory, so accounts, saving, groups, accountability partners and the contact form
// can be tested from start to finish without touching the real database or sending any email.
//
// The rules follow supabase/schema.sql: each reader sees only their own plans; progress summaries are
// visible to the reader, their group members and their partners; groups, members and partnerships
// are made only through the invite functions; contact messages can be sent but never read back.
// (supabase/schema.sql itself is checked against a real Postgres in tests/database.)
//
// One FakeSupabase can serve several browser windows at once, so two readers can meet in a group.

const HOST = /zexpezpcexmlfkikbyjl\.supabase\.co/;
const STORAGE_KEY = 'sb-zexpezpcexmlfkikbyjl-auth-token';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

let seq = 0;
const uuid = () => {
  const n = (++seq).toString(16).padStart(12, '0');
  return `00000000-0000-4000-8000-${n}`;
};

export class FakeSupabase {
  constructor({ confirmEmail = false } = {}) {
    this.confirmEmail = confirmEmail; // true: a new account must click the email link before signing in
    this.users = []; //    { id, email, password, confirmed, user_metadata }
    this.t = { plans: [], progress: [], groups: [], group_members: [], partners: [], partner_invites: [], feedback: [], members_content: [] };
    this.files = []; //    { bucket, path, type, size }
    this.calls = []; //    every request, for checks: { method, path, body, user }
    this.down = false; //  true: every database call fails, as if offline
    this.emails = []; //   emails the real service would have sent: { to, kind }
  }

  // ---------- helpers for tests ----------
  /** Adds a confirmed account directly (as if made earlier) and returns it. */
  addUser(email, password, meta = {}) {
    const u = { id: uuid(), email, password, confirmed: true, user_metadata: { first_name: 'Test', last_name: 'Reader', ...meta }, created_at: '2026-01-01T00:00:00Z' };
    this.users.push(u);
    return u;
  }
  userByEmail(email) { return this.users.find((u) => u.email === email); }
  confirm(email) { const u = this.userByEmail(email); if (u) u.confirmed = true; }
  rows(table, where = {}) { return this.t[table].filter((r) => Object.entries(where).every(([k, v]) => r[k] === v)); }

  /** A ready session for `user`, as supabase-js keeps it in the browser. */
  session(user) {
    return { access_token: 'tok-' + user.id, token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: 'ref-' + user.id, user: this.publicUser(user) };
  }
  publicUser(u) {
    return { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.confirmed ? '2026-01-01T00:00:00Z' : null,
      user_metadata: { ...u.user_metadata }, app_metadata: { provider: 'email' }, created_at: u.created_at };
  }

  /** Lets `page` (or a whole browser context) talk to this stand-in. */
  async attach(target) { await target.route(HOST, (route) => this.handle(route)); }

  /** Opens the app on `page` already signed in as `user` (as after an earlier visit). */
  async signInPage(page, user) {
    await page.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [STORAGE_KEY, JSON.stringify(this.session(user))]);
  }

  // ---------- the stand-in itself ----------
  async handle(route) {
    const req = route.request();
    const url = new URL(req.url());
    const auth = req.headers().authorization || '';
    const me = this.users.find((u) => auth === 'Bearer tok-' + u.id) || null;
    let body = null;
    try { body = req.postDataJSON(); } catch { body = req.postData(); }
    this.calls.push({ method: req.method(), path: url.pathname + url.search, body, user: me && me.id });
    const json = (status, data) => route.fulfill({ status, contentType: 'application/json', body: data === undefined ? '' : JSON.stringify(data) });
    const fail = (status, message, code = 'P0001') => json(status, { code, message, msg: message, details: null, hint: null });
    try {
      if (url.pathname.startsWith('/auth/v1/')) return await this.auth(url, req.method(), body, me, json, fail);
      if (this.down) return route.abort('internetdisconnected');
      if (url.pathname.startsWith('/storage/v1/object/')) {
        const [, bucket, ...rest] = url.pathname.replace('/storage/v1/object/', '/').split('/');
        if (bucket !== 'feedback') return fail(400, 'Bucket not found');
        const path = rest.join('/');
        if (this.files.some((f) => f.path === path)) return fail(409, 'The resource already exists');
        this.files.push({ bucket, path, type: req.headers()['content-type'], size: (req.postDataBuffer() || []).length });
        return json(200, { Key: `${bucket}/${path}`, Id: uuid() });
      }
      if (url.pathname.startsWith('/rest/v1/rpc/')) return await this.rpc(url.pathname.slice(13), body || {}, me, json, fail);
      if (url.pathname.startsWith('/rest/v1/')) return await this.rest(url.pathname.slice(9), req.method(), url.searchParams, body, me, json, fail, req.headers());
      return json(404, { message: 'not found' });
    } catch (e) {
      return fail(400, String(e.message || e));
    }
  }

  async auth(url, method, body, me, json, fail) {
    const p = url.pathname.slice(9);
    if (p === 'signup' && method === 'POST') {
      if (this.userByEmail(body.email)) return json(422, { code: 'user_already_exists', error_code: 'user_already_exists', msg: 'User already registered' });
      if (String(body.password || '').length < 6) return json(422, { code: 'weak_password', msg: 'Password should be at least 6 characters.' });
      const u = { id: uuid(), email: body.email, password: body.password, confirmed: !this.confirmEmail, user_metadata: { ...(body.data || {}) }, created_at: '2026-03-02T10:00:00Z' };
      this.users.push(u);
      if (this.confirmEmail) { this.emails.push({ to: u.email, kind: 'confirm' }); return json(200, this.publicUser(u)); }
      return json(200, this.session(u));
    }
    if (p === 'token') {
      const grant = url.searchParams.get('grant_type');
      if (grant === 'password') {
        const u = this.userByEmail(body.email);
        if (!u || u.password !== body.password) return json(400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
        if (!u.confirmed) return json(400, { code: 'email_not_confirmed', error_code: 'email_not_confirmed', msg: 'Email not confirmed' });
        return json(200, this.session(u));
      }
      if (grant === 'refresh_token') {
        const u = this.users.find((x) => 'ref-' + x.id === body.refresh_token);
        return u ? json(200, this.session(u)) : json(400, { code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
      }
    }
    if (p === 'recover') { if (this.userByEmail(body.email)) this.emails.push({ to: body.email, kind: 'reset' }); return json(200, {}); }
    if (p === 'logout') return json(204);
    if (p === 'user') {
      if (!me) return json(401, { code: 'bad_jwt', msg: 'invalid JWT' });
      if (method === 'PUT') {
        if (body.data) me.user_metadata = { ...me.user_metadata, ...body.data };
        if (body.password) me.password = body.password;
      }
      return json(200, this.publicUser(me));
    }
    return fail(404, 'not found');
  }

  // ---- what a signed-in reader may see (Row Level Security in supabase/schema.sql) ----
  isMember(g, uid) { return this.t.group_members.some((m) => m.group_id === g && m.user_id === uid); }
  isLeader(g, uid) { return this.t.group_members.some((m) => m.group_id === g && m.user_id === uid && m.role === 'leader'); }
  canSeeProgress(u, me) {
    if (u === me) return true;
    const mine = this.t.group_members.filter((m) => m.user_id === me).map((m) => m.group_id);
    if (this.t.group_members.some((m) => m.user_id === u && mine.includes(m.group_id))) return true;
    return this.t.partners.some((x) => (x.a === me && x.b === u) || (x.b === me && x.a === u));
  }
  visible(table, me, r) {
    switch (table) {
      case 'plans': return r.user_id === me;
      case 'progress': return this.canSeeProgress(r.user_id, me);
      case 'groups': return this.isMember(r.id, me);
      case 'group_members': return this.isMember(r.group_id, me);
      case 'partners': return r.a === me || r.b === me;
      case 'partner_invites': return r.owner === me;
      case 'members_content': return true;
      default: return false; // feedback: nobody reads it through the website
    }
  }
  canDelete(table, me, r) {
    switch (table) {
      case 'plans': case 'progress': return r.user_id === me;
      case 'groups': return r.owner === me;
      case 'group_members': return r.user_id === me || this.isLeader(r.group_id, me);
      case 'partners': return r.a === me || r.b === me;
      case 'partner_invites': return r.owner === me;
      default: return false;
    }
  }

  async rest(table, method, q, body, me, json, fail, headers) {
    if (!(table in this.t)) return fail(404, `relation "public.${table}" does not exist`, '42P01');
    const filters = [...q.entries()].filter(([k]) => !['select', 'on_conflict', 'columns', 'order', 'limit'].includes(k));
    const match = (r) => filters.every(([k, v]) => {
      const [op, ...restv] = v.split('.'); const val = restv.join('.');
      if (op === 'eq') return String(r[k]) === val;
      if (op === 'in') return val.replace(/^\(|\)$/g, '').split(',').map((s) => s.replace(/^"|"$/g, '')).includes(String(r[k]));
      throw new Error('filter not supported by the stand-in: ' + k + '=' + v);
    });
    const uid = me && me.id;
    if (method === 'GET') {
      if (!uid && table !== 'feedback') return json(200, []); // visitors: no rows (members_content too)
      const cols = (q.get('select') || '*').split(',');
      const out = this.t[table].filter((r) => this.visible(table, uid, r) && match(r))
        .map((r) => (cols[0] === '*' ? { ...r } : Object.fromEntries(cols.map((c) => [c, r[c]]))));
      return json(200, out);
    }
    if (method === 'POST') {
      const rows = Array.isArray(body) ? body : [body];
      if (table === 'feedback') {
        for (const r of rows) {
          if (!['feedback', 'idea', 'problem', 'question', 'other'].includes(r.topic || 'feedback')) return fail(400, 'new row violates check constraint "feedback_topic_check"', '23514');
          if (!r.message || r.message.length < 3 || r.message.length > 2000) return fail(400, 'new row violates check constraint "feedback_message_check"', '23514');
          if ((r.attachments || []).length > 3) return fail(400, 'new row violates check constraint "feedback_attachments_max3"', '23514');
          if (r.page && r.page.length > 40) return fail(400, 'value too long', '22001');
          this.t.feedback.push({ id: uuid(), created_at: new Date().toISOString(), user_id: uid, topic: 'feedback', attachments: [], ...r });
        }
        return json(201);
      }
      if (!uid) return fail(401, 'permission denied for table ' + table, '42501');
      if (!['plans', 'progress'].includes(table)) return fail(403, 'permission denied for table ' + table, '42501');
      const keys = (q.get('on_conflict') || (table === 'plans' ? 'user_id,id' : 'user_id')).split(',');
      const upsert = /merge-duplicates/.test(headers.prefer || '');
      for (const r of rows) {
        if (r.user_id !== uid) return fail(403, `new row violates row-level security policy for table "${table}"`, '42501');
        const i = this.t[table].findIndex((x) => keys.every((k) => x[k] === r[k]));
        if (i >= 0 && !upsert) return fail(409, 'duplicate key value violates unique constraint', '23505');
        if (i >= 0) this.t[table][i] = { ...this.t[table][i], ...r }; else this.t[table].push({ ...r });
      }
      return json(201);
    }
    if (method === 'DELETE') {
      if (!uid) return json(204);
      const gone = this.t[table].filter((r) => match(r) && this.canDelete(table, uid, r));
      this.t[table] = this.t[table].filter((r) => !gone.includes(r));
      if (table === 'groups') { const ids = gone.map((g) => g.id); this.t.group_members = this.t.group_members.filter((m) => !ids.includes(m.group_id)); }
      return json(204);
    }
    return fail(405, 'method not supported by the stand-in');
  }

  code() { let c = ''; for (let i = 0; i < 8; i++) c += ALPHABET[Math.floor(Math.random() * 32)]; return c; }
  nameOf(uid, fallback) { const p = this.t.progress.find((r) => r.user_id === uid); return (p && p.display_name) || fallback; }

  async rpc(name, a, me, json, fail) {
    const uid = me && me.id;
    const signedIn = () => { if (!uid) throw new Error('not signed in'); };
    const code = (c) => String(c || '').trim().toUpperCase();
    const now = Date.parse('2026-03-02T10:00:00Z');
    switch (name) {
      case 'ask_left': return json(200, uid ? 10 : 0);
      case 'create_group': {
        signedIn();
        const g = { id: uuid(), name: String(a.p_name).trim().slice(0, 60), code: this.code(), owner: uid };
        this.t.groups.push(g); this.t.group_members.push({ group_id: g.id, user_id: uid, role: 'leader' });
        return json(200, [{ id: g.id, code: g.code }]);
      }
      case 'peek_group': {
        const g = this.t.groups.find((x) => x.code === code(a.p_code));
        return json(200, g ? [{ name: g.name, members: this.t.group_members.filter((m) => m.group_id === g.id).length }] : []);
      }
      case 'join_group': {
        signedIn();
        const g = this.t.groups.find((x) => x.code === code(a.p_code));
        if (!g) throw new Error('no group with that code');
        if (!this.isMember(g.id, uid)) this.t.group_members.push({ group_id: g.id, user_id: uid, role: 'member' });
        return json(200, g.id);
      }
      case 'create_partner_invite': {
        signedIn();
        const c = this.code();
        this.t.partner_invites.push({ code: c, owner: uid, expires_at: new Date(now + 14 * 86400e3).toISOString() });
        return json(200, c);
      }
      case 'peek_partner': {
        const i = this.t.partner_invites.find((x) => x.code === code(a.p_code) && Date.parse(x.expires_at) > now);
        return json(200, i ? this.nameOf(i.owner, 'Someone') : null);
      }
      case 'accept_partner_invite': {
        signedIn();
        const i = this.t.partner_invites.find((x) => x.code === code(a.p_code) && Date.parse(x.expires_at) > now);
        if (!i) throw new Error('this invitation has expired or was already used');
        if (i.owner === uid) throw new Error('this is your own invitation');
        const [x, y] = [i.owner, uid].sort();
        if (!this.t.partners.some((p) => p.a === x && p.b === y)) this.t.partners.push({ a: x, b: y });
        this.t.partner_invites = this.t.partner_invites.filter((p) => p !== i);
        return json(200, this.nameOf(i.owner, 'Your partner'));
      }
      case 'delete_my_account': {
        signedIn();
        this.users = this.users.filter((u) => u.id !== uid);
        for (const k of ['plans', 'progress']) this.t[k] = this.t[k].filter((r) => r.user_id !== uid);
        const owned = this.t.groups.filter((g) => g.owner === uid).map((g) => g.id);
        this.t.groups = this.t.groups.filter((g) => g.owner !== uid);
        this.t.group_members = this.t.group_members.filter((m) => m.user_id !== uid && !owned.includes(m.group_id));
        this.t.partners = this.t.partners.filter((p) => p.a !== uid && p.b !== uid);
        this.t.partner_invites = this.t.partner_invites.filter((p) => p.owner !== uid);
        this.t.feedback.forEach((f) => { if (f.user_id === uid) f.user_id = null; });
        return json(200, null);
      }
      default: return fail(404, `Could not find the function public.${name}`, 'PGRST202');
    }
  }
}
