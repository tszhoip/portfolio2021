import projects from '../../data/projects';

/**
 * The order of the home wall, shuffled for each visit, so someone who comes
 * back sees different work first.
 *
 * The composition does not move: layout/wall.js sizes a card by its position,
 * never by its project, so a shuffle changes which picture is in a frame and
 * not the frames. The list in data/projects.js keeps its own order, and Work
 * and the strip at the foot of a project page still read that.
 *
 * Not every shuffle is a good one. These are kept, by row of three:
 *  - the first card opens without a password, and is not the one that was
 *    first on the last visit
 *  - no row has two projects that ask for a password
 *  - no row has two projects for the same client (Canoo, lululemon)
 */

const ROW = 3;
const LAST_LEAD = 'mhz-wall-lead';
const TRIES = 300;

const lastLead = () => {
  try {
    return Number(window.localStorage.getItem(LAST_LEAD));
  } catch (error) {
    return 0; /* storage is blocked: the shuffle just forgets */
  }
};

const remember = (id) => {
  try {
    window.localStorage.setItem(LAST_LEAD, String(id));
  } catch (error) {
    /* as above */
  }
};

const shuffled = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/* The client is the first word of the name: Canoo Brand, Canoo Digital. */
const clientOf = (project) => (project.name || '').split(' ')[0].toLowerCase();

const composed = (list, previous) => {
  if (list[0].locked || list[0].id === previous) return false;
  for (let i = 0; i < list.length; i += ROW) {
    const row = list.slice(i, i + ROW);
    if (row.filter((project) => project.locked).length > 1) return false;
    if (new Set(row.map(clientOf)).size < row.length) return false;
  }
  return true;
};

/* Tried again until one passes, which is seven or so goes. If the list ever
   changes so that none can, the last try is shown rather than nothing. */
export const arrange = (list, previous) => {
  let order = shuffled(list);
  for (let i = 0; i < TRIES && list.length && !composed(order, previous); i += 1) {
    order = shuffled(list);
  }
  return order;
};

/* Once per visit. Coming Back from a project has to find the wall as it was
   left, or the page returns to a place that is now somebody else's. */
let order = null;

export const wallOrder = () => {
  if (!order) {
    order = arrange(projects, lastLead());
    if (order.length) remember(order[0].id);
  }
  return order;
};
