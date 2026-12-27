/**
 * Who the client area is for, and what is in it.
 *
 * NO SECRETS IN THIS FILE. The access codes live in the CLIENT_CODES
 * environment variable on Vercel and are never written down here - this is a
 * public repository, and a code committed once is a code that has leaked,
 * whatever happens to it afterwards.
 *
 * The file list is written out rather than read off the folder at request
 * time. Same reasoning as the project media: a listing that is typed is a
 * listing you can order, label and date, and it says what is meant to be
 * there rather than whatever happens to be sitting in the directory. Drop the
 * PDF in public/client/<slug>/, add a line here, deploy.
 *
 * The underscore prefix keeps this off the routing table: Vercel treats files
 * in api/ as endpoints, and a leading underscore marks one as a module the
 * endpoints import rather than a URL of its own.
 */

export const CLIENTS = {
  rheofit: {
    label: 'Rheofit',
    /* 'deck' renders the pages in order on the page itself; 'docs' would
       list them as downloads. This one is a presentation, so it is read,
       not downloaded. */
    kind: 'deck',
    /* The deck as a web page. When this is set the right code opens it in
       place of the slides below; take the line out and the slides are back.
       The folder is not in git, so it must be on the deployment first. */
    site: 'site/index.html',
    /* The address the client is sent: /client/rheofit-deck. It asks for the
       code, then shows the deck, without the address changing. The older,
       longer links forward to it. Needs `site`. */
    door: 'rheofit-deck',
    /* Off: the deck reads clean. Setting this true stamps the client's name
       and the date faintly across every slide - it prevents nothing, since
       a screenshot cannot be prevented, but the mark travels inside the
       screenshot, so a leaked image says who it was sent to and when. The
       machinery stays in place either way; this is the only switch. */
    watermark: false,
    /* The filenames are the plain numbers the deck exports as, not slugs.
       That is deliberate. The title is already typed here, and the rail
       reads it from here - the filename does no work beyond pointing at a
       file. Naming the files after their titles meant renaming thirteen
       exports by hand every time a slide moved or a headline changed, and
       a rename that is forgotten is a slide that silently 404s. Numbers
       survive a re-export: drop the folder in, and only this list moves.
       Each slide carries its own page number in the artwork, so `page`
       below is what the reader sees on the slide, not an index. */
    files: [
      { page: '01', title: 'A Second Opinion', file: '1.jpg' },
      { page: '02', title: 'Contents', file: '2.jpg' },
      { page: '03', title: 'The Insight', file: '3.jpg' },
      { page: '04', title: 'The Tagline', file: '4.jpg' },
      { page: '05', title: 'Tagline · Two Moments', file: '5.jpg' },
      { page: '06', title: 'The Imagery', file: '6.jpg' },
      { page: '07', title: 'Typography', file: '7.jpg' },
      { page: '08', title: 'Typography · In Use', file: '8.jpg' },
      { page: '09', title: 'Strategy', file: '9.jpg' },
      { page: '10', title: 'Next Step · Brand Direction Sprint', file: '10.jpg' },
      { page: '11', title: 'Fewer Brands, Closer Work', file: '11.jpg' },
      { page: '12', title: 'Two Directors', file: '12.jpg' },
      { page: '13', title: 'Thank You', file: '13.jpg' },
    ],
  },
};

/* Where a client's files sit, both on disk under public/ and in the URL. The
   two are the same string on purpose: the page a client is sent to and the
   folder the PDFs live in cannot drift apart if neither is written twice. */
export const clientDir = (slug) => `/client/${slug}`;

/* The client an address belongs to, by its folder name or by its door.
   Whatever it matches, the folder name is what comes back: codes, cookies
   and files all go by that one name. */
export const slugFor = (name) => {
  const asked = String(name || '').trim().toLowerCase();
  return (
    Object.keys(CLIENTS).find(
      (slug) => slug === asked || CLIENTS[slug].door === asked
    ) || null
  );
};

/* What a decoded address under /client means, for clients with a door:
     { slug, show }  this IS the door; `show` is the page behind it
     { slug, to }    an older address for the same deck; send them to the door
     null            anything else, which is left exactly as it was
   Only the deck's front page forwards. Its pictures and styles do not, and
   stay behind the gate. */
export const doorFor = (parts) => {
  const [area, name, ...rest] = parts.map((part) => part.toLowerCase());
  if (area !== 'client') return null;
  const slug = slugFor(name);
  const client = slug && CLIENTS[slug];
  if (!client || !client.door || !client.site) return null;

  const inside = rest.join('/');
  if (name === client.door) {
    return inside ? null : { slug, show: `${clientDir(slug)}/${client.site}` };
  }
  const front = ['', client.site, client.site.replace(/\/?index\.html$/, '')];
  return front.includes(inside) ? { slug, to: clientDir(client.door) } : null;
};

/* The codes, read at request time from the environment.
   CLIENT_CODES takes either shape:
     {"rheofit":"1058"}
     rheofit:1058
   The second exists because the first is easy to mistype into a dashboard
   field and the failure is silent. Common paste damage is forgiven too: the
   variable name left on the front, wrapping quotes from a copied shell line,
   stray whitespace. What is NOT forgiven is a value that cannot be read at
   all - that returns null, and a client with no code cannot be unlocked,
   which is the right way round. */
export const parseCodes = (raw) => {
  let text = String(raw == null ? '' : raw).trim();
  if (!text) return {};

  /* "CLIENT_CODES={...}" pasted whole into the value box. */
  const named = text.match(/^CLIENT_CODES\s*=\s*([\s\S]*)$/);
  if (named) text = named[1].trim();

  /* A value that was JSON-encoded twice, so the whole object arrived as a
     quoted string with its own quotes escaped. Unwrap one layer and start
     again rather than trying to unpick the escaping by hand. */
  if (text[0] === '"' && text[text.length - 1] === '"') {
    try {
      const inner = JSON.parse(text);
      if (typeof inner === 'string') return parseCodes(inner);
    } catch (error) {
      /* not a valid JSON string - fall through to the plain unquote below */
    }
  }

  /* Wrapping quotes carried over from a shell command. */
  const first = text[0];
  if ((first === "'" || first === '"') && text[text.length - 1] === first) {
    text = text.slice(1, -1).trim();
  }

  if (text[0] === '{') {
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  /* slug:code, comma or newline separated. */
  const pairs = {};
  text.split(/[,\n]/).forEach((entry) => {
    const at = entry.indexOf(':');
    if (at === -1) return;
    const slug = entry.slice(0, at).trim();
    const code = entry.slice(at + 1).trim();
    if (slug && code) pairs[slug] = code;
  });
  return Object.keys(pairs).length ? pairs : null;
};

export const codeFor = (slug) => {
  const codes = parseCodes(process.env.CLIENT_CODES);
  if (!codes) return null;

  const code = codes[slug];
  if (code === null || code === undefined) return null;

  /* Numbers are read as their digits. An all-digit code is the one people
     naturally write without quotes - {"rheofit":1058} - and JSON parses that
     as a number. Insisting on a string would reject a config that looks
     correct, with no clue why. */
  const text = String(code).trim();
  return text.length > 0 ? text : null;
};
