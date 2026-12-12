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
    files: [
      { page: '01', title: 'Cover', file: '01-cover.jpg' },
      { page: '02', title: 'Index', file: '02-index.jpg' },
      { page: '03', title: 'The Insight', file: '03-the-insight.jpg' },
      { page: '04', title: 'The Map', file: '04-the-map.jpg' },
      { page: '05', title: 'The Audience', file: '05-the-audience.jpg' },
      { page: '06', title: 'Brand Attributes', file: '06-brand-attributes.jpg' },
      { page: '07', title: 'The Wordmark, Refined', file: '07-the-wordmark-refined.jpg' },
      { page: '08', title: 'RheoFit, Evolved', file: '08-rheofit-evolved.jpg' },
      { page: '09', title: 'Moodboard', file: '09-moodboard.jpg' },
      { page: '10', title: 'Poster · Every Day', file: '10-poster-every-day.jpg' },
      { page: '11', title: 'Campaign Strategy', file: '11-campaign-strategy.jpg' },
      { page: '12', title: 'Next Step', file: '12-next-step.jpg' },
      { page: '13', title: 'Why MHZ', file: '13-why-mhz.jpg' },
      { page: '14', title: 'Thank You', file: '14-thank-you.jpg' },
    ],
  },
};

/* Where a client's files sit, both on disk under public/ and in the URL. The
   two are the same string on purpose: the page a client is sent to and the
   folder the PDFs live in cannot drift apart if neither is written twice. */
export const clientDir = (slug) => `/client/${slug}`;

/* The codes, read at request time from the environment. Shaped as JSON so one
   variable carries every client:
     CLIENT_CODES = {"rheofit":"the-code-you-gave-them"}
   A client with no code cannot be unlocked at all, which is the right way
   round for a folder that exists before anyone has been invited to it. */
export const codeFor = (slug) => {
  let codes = {};
  try {
    codes = JSON.parse(process.env.CLIENT_CODES || '{}');
  } catch (error) {
    // A malformed variable must not read as "no code required".
    return null;
  }

  const code = codes[slug];
  if (code === null || code === undefined) return null;

  /* Numbers are accepted and read as their digits. An all-digit code is the
     one people naturally write without quotes - {"rheofit":1058} - and JSON
     parses that as a number. Insisting on a string there would reject a
     config that looks correct, and the symptom would be every code being
     refused with no clue why. */
  const text = String(code);
  return text.length > 0 ? text : null;
};
