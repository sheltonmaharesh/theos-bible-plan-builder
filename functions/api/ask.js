// "Ask Theora": a reader asks a short question about a Bible reading (or the Bible in general),
// and an open model on Cloudflare Workers AI answers from the Bible text.
//
// POST /api/ask  {q, lang:'en'|'de', ref, segs:[[book,c1,v1,c2,v2],...]}
// Header: Authorization: Bearer <the reader's Supabase access token>
//
// Rules (set by the owner):
//   - only signed-in readers, a few questions a day each, and a daily cap for the whole site
//     (both enforced in Supabase by ask_take(), see supabase/ask-theora.sql)
//   - short, simple answers from the Bible only, with one practical application
//   - no worldly advice (money, medical, legal, political ...): point back to Scripture and the church
// Needs a Workers AI binding called AI (Pages > Settings > Bindings).

const MODEL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast'; // small and fast; about 0.02 cents a question
const SB_URL = 'https://zexpezpcexmlfkikbyjl.supabase.co';
const SB_KEY = 'sb_publishable_19wO-fPOGZYB_mT85PXbGQ_9jCTFwL2'; // public key, same as the page
const FALLBACK = '@cf/google/gemma-3-12b-it'; // only if the main model fails
const MAX_Q = 300, MAX_SEGS = 6, MAX_CHAPTERS = 4, MAX_CHARS = 9000; // a long reading is shortened, so answers stay quick

const BOOKS_EN = ['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'];
const BOOKS_DE = ['1. Mose','2. Mose','3. Mose','4. Mose','5. Mose','Josua','Richter','Rut','1. Samuel','2. Samuel','1. Könige','2. Könige','1. Chronik','2. Chronik','Esra','Nehemia','Ester','Hiob','Psalm','Sprüche','Prediger','Hoheslied','Jesaja','Jeremia','Klagelieder','Hesekiel','Daniel','Hosea','Joel','Amos','Obadja','Jona','Micha','Nahum','Habakuk','Zefanja','Haggai','Sacharja','Maleachi','Matthäus','Markus','Lukas','Johannes','Apostelgeschichte','Römer','1. Korinther','2. Korinther','Galater','Epheser','Philipper','Kolosser','1. Thessalonicher','2. Thessalonicher','1. Timotheus','2. Timotheus','Titus','Philemon','Hebräer','Jakobus','1. Petrus','2. Petrus','1. Johannes','2. Johannes','3. Johannes','Judas','Offenbarung'];

// What Theora knows about the app itself, so she can explain features. Keep it short (it is sent with
// every question) and update it when a feature changes. German screen names are in brackets.
const APP_GUIDE = `About this app (theorabible.com, "Theora"):
- Start: "Start reading for free [Kostenlos mit dem Lesen beginnen]" on the start page needs no account; "Sign in [Anmelden]" is the small button at the top. Build a plan in four steps: 1 "What would you like to read? [Was möchtest du lesen?]" (a ready-made plan such as Bible in a year, Gospels in 30 days, New Testament in 90 days, kids and preteen story plans, or Build your own), 2 "How much time do you have? [Wie viel Zeit hast du?]" (30 days to 3 years, a number of days, a finish date, or 5/10/15/20 minutes a day), 3 "When would you like to read? [Wann möchtest du lesen?]" (start date and reading days), 4 "Review and start [Prüfen und starten]". "Advanced settings [Erweiterte Einstellungen]" holds individual books, the reading order (Bible order, chronological, daily mix of Old Testament + New Testament + Psalm + Proverbs, or M'Cheyne), a daily Psalm or Proverbs, weekend amount, reading speed and translation. Readings end at chapter or section ends, never mid-sentence.
- Menu tabs (at the bottom on phones): "Today [Heute]" shows today's reading with "Read today's Scripture [Heutigen Bibeltext lesen]", "Mark as read [Als gelesen markieren]" and "Ask Theora", below the plan's progress at the top of the plan page, and a reading streak called Daily manna [Tägliches Manna]: each reading day gathers manna into a basket, with one slot per reading day of the plan; only the reading days chosen for the plan count, and any chosen reading day without a reading (also a skipped or pushed-back day) starts it again; the best streak shows only when it is higher than the current one; every day's readings are listed further down the plan page; "Progress [Fortschritt]" shows the finish date and two views: Journey (a road with 25/50/75% milestones, "You" and "Target" markers and the "Target for today" %) and Books (a Bible map of all 66 books that fill as you read); "My plans [Meine Pläne]" to switch, edit, print or delete plans; "Together [Gemeinsam]"; "Account [Konto]".
- Tick a reading's box when done. "Skip today [Heute auslassen]" moves readings on a day. If behind: "Restart from today [Ab heute neu starten]" or "Spread over the days left [Auf die restlichen Tage verteilen]". Edit a plan without losing ticks. Tap a reading to open it on BibleGateway (English) or bibleserver.com (German); choose the translation in the plan.
- Together: groups joined by an invite link or code, showing everyone's progress; accountability partners [Glaubenspartner] (one invite link per person) see each other's daily, weekly and overall progress. Each person keeps their own plan. Needs a free account.
- Account: sign up with name and email; plans and ticks are saved online on every device. Without an account plans stay only in this browser. Download your data, restore from a backup, change theme (light/dark/auto, 32 colour themes, Calm blue by default), reading speed test, show or hide Theora the angel and progress pictures, delete your account.
- Print or save a plan as PDF from My plans. The "More [Mehr]" menu at the top has the language switch (English/Deutsch), "How to read the Bible [Wie man die Bibel liest]" has first steps and study methods (SOAP, REAP, 5W, verse mapping). "About us [Über uns]" tells why the app was built. There is a contact form on every page.
- Ask Theora: the "Ask Theora" button next to each reading, or tap the angel; signed-in readers can ask 10 questions a day.`;

const RULES = {
  en: `You are Theora, a gentle helper in a Bible reading app. Answer the reader's question from the Bible only.
Rules:
- Keep it very simple: at most 4 short sentences in plain words a 12-year-old can follow, then one line starting with "Try this:" giving one small, practical way to live it out.
- Base every point on Scripture and name the verses you use (for example John 3:16). When a passage is given, answer from that passage first. Never invent verses or quote words that are not in the Bible.
- Only talk about the Bible, God, faith and living it out, and about how to use this app. If the question asks for worldly advice (money, investing, medical, legal, political, relationships therapy, technology, or anything not about the Bible), do not give that advice: say kindly that you can only help with what the Bible says, share one fitting verse if there is one, and suggest talking to their pastor or church (and a qualified professional for medical, legal or money matters).
- If someone seems in danger or wants to hurt themselves, tell them to contact local emergency services or someone they trust right now, and share one comforting verse.
- Where Christians honestly disagree, say so briefly instead of taking a side.
- If you are not sure, say "I'm not sure" and point to the passage to read.
- When you quote a verse, use the King James Version wording (from the passage when one is given). If you are not sure of the exact words, give only the reference, without quotation marks.
- If the reader asks who you are or what you can do, answer in 2 short sentences: you are Theora, an AI helper that answers questions about the Bible and today's reading, simply and from Scripture, with one practical step; then suggest one example question. Do not preach in that answer.
- If the reader asks how to use this app or about one of its features, explain it in 2-3 short, simple sentences from the app guide below, naming the button or tab to tap. Do not invent features; if it is not in the guide, say you are not sure and suggest the contact form.
- Write in English. No headings, no lists, no markdown.`,
  de: `Du bist Theora, eine freundliche Helferin in einer Bibel-Lese-App. Beantworte die Frage nur aus der Bibel.
Regeln:
- Ganz einfach: höchstens 4 kurze Sätze in einfachen Worten, die ein 12-jähriges Kind versteht, dann eine Zeile, die mit "Probier es aus:" beginnt, mit einem kleinen, praktischen Schritt für den Alltag.
- Stütze jeden Gedanken auf die Schrift und nenne die Verse (zum Beispiel Johannes 3,16). Wenn ein Abschnitt mitgegeben ist, antworte zuerst aus diesem Abschnitt. Erfinde nie Verse und zitiere nichts, was nicht in der Bibel steht. Zitate nach Luther 1912.
- Sprich nur über die Bibel, Gott, den Glauben und wie man ihn lebt, und darüber, wie man diese App benutzt. Wenn die Frage weltlichen Rat sucht (Geld, Geldanlage, Medizin, Recht, Politik, Beziehungstherapie, Technik oder alles, was nicht die Bibel betrifft), gib diesen Rat nicht: sage freundlich, dass du nur sagen kannst, was die Bibel sagt, nenne wenn möglich einen passenden Vers und empfiehl ein Gespräch mit dem Pastor oder der Gemeinde (bei Medizin, Recht oder Geld auch mit einer Fachperson).
- Wenn jemand in Gefahr scheint oder sich etwas antun will, sage, dass er sich sofort an den Notruf (112) oder die Telefonseelsorge (0800 111 0 111) oder eine Vertrauensperson wenden soll, und nenne einen tröstenden Vers.
- Wo Christen ehrlich unterschiedlich denken, sage das kurz, statt Partei zu ergreifen.
- Wenn du unsicher bist, sage "Da bin ich mir nicht sicher" und nenne den Abschnitt zum Nachlesen.
- Wenn du einen Vers zitierst, nimm den Wortlaut der Lutherbibel 1912 (aus dem Abschnitt, wenn einer mitgegeben ist). Wenn du den genauen Wortlaut nicht sicher weißt, nenne nur die Stelle, ohne Anführungszeichen.
- Wenn jemand fragt, wer du bist oder was du kannst, antworte in 2 kurzen Sätzen: du bist Theora, eine KI-Helferin, die Fragen zur Bibel und zur heutigen Lesung einfach und aus der Schrift beantwortet, mit einem praktischen Schritt; dann schlage eine Beispielfrage vor. Predige in dieser Antwort nicht.
- Wenn jemand fragt, wie die App funktioniert oder nach einer Funktion, erkläre es in 2-3 kurzen, einfachen Sätzen nach der App-Beschreibung unten und nenne den Knopf oder Reiter (mit den deutschen Namen in Klammern). Erfinde keine Funktionen; steht es nicht in der Beschreibung, sage, dass du unsicher bist, und verweise auf das Kontaktformular.
- Schreibe auf Deutsch. Keine Überschriften, keine Listen, kein Markdown.`
};

const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}});
const isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;

async function passage(env, origin, lang, segs) {
  const cache = {}, out = [];let chapters = 0, chars = 0, cut = false;
  const book = async (l, b) => {
    const k = l + b;
    if (!cache[k]) { const r = await env.ASSETS.fetch(new URL(`/bible/${l}/${b}.json`, origin)); cache[k] = r.ok ? await r.json() : []; }
    return cache[k];
  };
  for (const [b, c1, v1, c2, v2] of segs) {
    const de = lang === 'de' ? await book('de', b) : null, en = await book('en', b);
    for (let c = c1; c <= c2; c++) {
      if (++chapters > MAX_CHAPTERS) { cut = true; break; }
      const ce = en[c - 1] || [], cd = de && de[c - 1];
      const text = cd && cd.length ? cd : ce;
      // German verse numbers differ from English in some chapters (e.g. psalm titles): then give the whole chapter.
      const whole = cd && cd.length !== ce.length;
      const from = whole || c > c1 ? 1 : v1, to = whole || c < c2 ? text.length : Math.min(v2, text.length);
      const name = (lang === 'de' ? BOOKS_DE : BOOKS_EN)[b], sep = lang === 'de' ? ',' : ':';
      for (let v = from; v <= to; v++) {
        const line = `${name} ${c}${sep}${v} ${text[v - 1]}`;
        if (chars + line.length > MAX_CHARS) { cut = true; break; }
        out.push(line);chars += line.length;
      }
      if (cut) break;
    }
    if (cut) break;
  }
  return {text: out.join('\n'), cut};
}

// The text of a Workers AI answer, whatever shape it comes in (chat choices or plain response),
// without any hidden "thinking" and without markdown symbols.
function textOf(r) {
  if (!r) return '';
  let t = r.response;
  const m = r.choices && r.choices[0] && r.choices[0].message;
  if (m) t = Array.isArray(m.content) ? m.content.map(c => (c && c.text) || '').join('') : m.content;
  if (typeof t !== 'string') t = t == null ? '' : String(t);
  return t.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^[\s\S]*<\/think>/, '').replace(/[*#_`]+/g, '').trim();
}

export async function onRequestPost({request, env}) {
  let body;
  try { body = await request.json(); } catch { return json({error: 'bad'}, 400); }
  const lang = body && body.lang === 'de' ? 'de' : 'en';
  const q = typeof body.q === 'string' ? body.q.replace(/\s+/g, ' ').trim() : '';
  if (q.length < 3 || q.length > MAX_Q) return json({error: 'length'}, 400);
  const segs = Array.isArray(body.segs) ? body.segs.slice(0, MAX_SEGS) : [];
  if (!segs.every(s => Array.isArray(s) && s.length === 5 && isInt(s[0], 0, 65) && isInt(s[1], 1, 150) && isInt(s[2], 1, 176) && isInt(s[3], s[1], 150) && isInt(s[4], 1, 176))) return json({error: 'bad'}, 400);
  const ref = typeof body.ref === 'string' ? body.ref.slice(0, 120) : '';

  const auth = request.headers.get('authorization') || '';
  if (!/^Bearer [\w.-]{20,4000}$/.test(auth)) return json({error: 'signin'}, 401);
  if (!env.AI) return json({error: 'setup'}, 503);

  // Count this question against the reader's daily limit and the site cap (in Supabase).
  let take;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/ask_take`, {method: 'POST', headers: {apikey: SB_KEY, authorization: auth, 'content-type': 'application/json'}, body: '{}'});
    if (r.status === 401 || r.status === 403) return json({error: 'signin'}, 401);
    if (!r.ok) return json({error: 'busy'}, 503);
    take = await r.json();
  } catch { return json({error: 'busy'}, 503); }
  if (!take || !take.ok) return json({error: take && take.reason === 'site' ? 'site' : take && take.reason === 'signin' ? 'signin' : 'limit', left: 0}, take && take.reason === 'signin' ? 401 : 429);

  const p = segs.length ? await passage(env, new URL(request.url).origin, lang, segs) : null;
  const user = p && p.text
    ? (lang === 'de'
      ? `Abschnitt (${ref || 'Lesung'}, Luther 1912)${p.cut ? ', gekürzt' : ''}:\n${p.text}\n\nFrage: ${q}`
      : `Passage (${ref || 'reading'}, KJV)${p.cut ? ', shortened' : ''}:\n${p.text}\n\nQuestion: ${q}`)
    : (lang === 'de' ? `Frage: ${q}` : `Question: ${q}`);

  // Try the main model; if it fails or gives no text, try the fallback model. Each failure is logged (Pages > deployment > Functions > Real-time logs).
  const messages = [{role: 'system', content: RULES[lang] + '\n\n' + APP_GUIDE}, {role: 'user', content: user}];
  const attempts = [
    [MODEL, {messages, max_tokens: 300, temperature: 0.3}],
    [FALLBACK, {messages, max_tokens: 300, temperature: 0.3}],
  ];
  let answer = '', why = [];
  for (const [model, input] of attempts) {
    try {
      answer = textOf(await env.AI.run(model, input));
      if (answer) break;
      why.push(model + ': empty answer');
    } catch (e) { why.push(model + ': ' + String(e && e.message || e).slice(0, 160)); }
  }
  if (!answer) { console.error('ask: no answer', why.join(' | ')); return json({error: 'busy', detail: why.join(' | ').slice(0, 400)}, 503); }
  if (why.length) console.warn('ask: answered after', why.join(' | '));
  return json({answer, left: take.left});
}

export const onRequest = () => json({error: 'method'}, 405);
