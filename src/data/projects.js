import { projectsMetadata } from './projectsMetadata';

/**
 * Projects Configuration
 *
 * This file defines all available projects.
 * When you add a new project folder to assets/works/project-X/,
 * just add it here and it will appear on the home page.
 *
 * Structure:
 * - id: project number (1, 2, 3, etc.)
 * - title: display title, used by the project page and the all-projects list
 * - name: line 1 of the thumbnail label, set in caps by the card
 * - kind: line 2 of the thumbnail label - what the work was
 *
 * name/kind are their own fields rather than the title split on its comma.
 * The two say different things: "Canoo, Brand" is what the project is called,
 * "Canoo Brand / Brand Identity, Visual Identity" is what the wall says about
 * it, and two of the titles never carried a discipline at all.
 * - thumbnail: public path to thumbnail
 * - thumbnailHover: (optional) the frame the card actually shows. A .jpg
 *   renders as an image; a .mp4 renders as a silent looping video.
 * - thumbnailPoster: (optional) still frame held until a .mp4 loads
 * - hidden: (optional) take the project off every list but leave its page
 *   and its URL working. Unlisted, not withdrawn. Applied at the bottom of
 *   this file; see the note there.
 * - hasContent: true if project has metadata/images, false if placeholder.
 *   Nothing renders from this any more - cards are no longer dimmed for
 *   it - so it is a note about the folder, not a switch.
 *
 * `locked` is NOT written here. It lives beside the project's content in
 * projectsMetadata.js, which is where BlockPasswordGate reads it, and is
 * joined on below. One source, so the card and the gate cannot come to
 * disagree about which work is held back.
 * - wide: (optional) card spans the full row below 900px instead of sitting 2-up
 *
 * Size and shape on the Home wall are NOT set here. They come from a card's
 * position in this list, through the repeating placement table in
 * components/layout/wall.js - so reordering this array rearranges the wall,
 * and adding a tenth project needs no decision about the other nine.
 */

export const projects = [
  /* The ORDER of this list is the order of the wall, and the wall is composed
     for it: layout/wall.js gives position 1 a narrow card, position 6 a card
     that sits low, position 3 the full width of a phone. Reordering here
     reorders pictures into slots that were drawn for them, so it is a layout
     decision as much as a content one.

     Read off the board: aboard, canoo brand, canoo system / coco,
     storyteller, lululemon / nike, lululemon run, persona. Canoo Brand comes
     before Canoo Digital because the board puts the brand in the middle of
     the first row, where the wall's widest cards are. */
  {
    id: 3,
    title: 'Aboard, Visual Identity',
    name: 'Aboard',
    kind: 'Brand Identity',
    thumbnail: '/images/aboard/thumb.jpg',
    /* The turning logo from the foot of the project page, on a canvas the shape
       of the card. The wide film would lose both ends of the logo here. */
    thumbnailHover: '/images/aboard/thumb-hover.mp4',
    thumbnailPoster: '/images/aboard/thumb-poster.jpg',
    hasContent: true,
    route: '/work/aboard'
  },
  {
    id: 1,
    title: 'Canoo, Brand',
    name: 'Canoo Brand',
    kind: 'Brand Identity, Visual Identity',
    thumbnail: '/images/canoo-brand/thumb.jpg',
    /* The only card on the wall that moves. A still frame of the same shot
       stands in until the file arrives, so the card is never an empty grey
       box and never jumps. */
    thumbnailHover: '/images/canoo-brand/thumb-hover.mp4',
    thumbnailPoster: '/images/canoo-brand/thumb-hover.jpg',
    hasContent: true,
    wide: true,
    route: '/work/canoo-brand'
  },
  {
    id: 2,
    title: 'Canoo, Design System',
    name: 'Canoo Digital',
    kind: 'Design System',
    thumbnail: '/images/canoo-system/thumb.jpg',
    thumbnailHover: '/images/canoo-system/thumb-hover.jpg',
    hasContent: true,
    route: '/work/canoo-system'
  },
  {
    id: 4,
    title: 'Coco Robotics, Branding',
    name: 'Coco Robotics',
    kind: 'Brand Identity, Branding, Web',
    thumbnail: '/images/coco-robotics/thumb.jpg',
    /* Moving, like Canoo Brand. A short loop rather than a long one - under
       three seconds it reads as a thing that moves, where a long clip reads
       as a film the visitor is being asked to watch standing in a grid. */
    thumbnailHover: '/images/coco-robotics/thumb-hover.mp4',
    thumbnailPoster: '/images/coco-robotics/thumb-hover.jpg',
    hasContent: true,
    wide: true,
    route: '/work/coco-robotics'
  },
  {
    id: 6,
    title: 'Storyteller',
    name: 'Storyteller',
    kind: 'Brand Identity, Visual Identity',
    thumbnail: '/images/project-6/thumb.jpg',
    /* Upright, so the whole name fits. thumb-hover.jpg is the wide original,
       which loses both ends of it in most of the frames. */
    thumbnailHover: '/images/project-6/thumb-tall.jpg',
    hasContent: true,
    route: '/work/project-6'
  },
  /* Scaffolded 2026-12-09. hasContent stays false until the media folders are
     filled, which is what dims the card on the home wall - the card is on the
     page, and reads as not ready, rather than claiming work that is not there. */
  {
    id: 7,
    title: 'lululemon, Brand',
    name: 'Lululemon',
    kind: 'Brand Identity, Art Direction',
    thumbnail: '/images/lululemon-brand/thumb.jpg',
    /* Upright, so the whole wordmark fits - the same reason Storyteller has
       one. thumb-hover.jpg is the wide original, and MADE TO FEEL runs edge
       to edge in it, so a portrait card cropped the M and the L off it. No
       crop of that file could have fixed that; this is the same artwork on a
       taller canvas, extended in the field's own red - #ff2c3b, flat to all
       four edges, so there is no seam. At 4/5 it is the card exactly and
       nothing is lost; at 1/1 and 5/4 the card eats the padding and lands
       back on roughly the original framing. */
    thumbnailHover: '/images/lululemon-brand/thumb-tall.jpg',
    hasContent: true,
    route: '/work/lululemon-brand'
  },
  {
    id: 5,
    title: 'Nike, Holiday Campaign',
    name: 'Nike Campaign',
    kind: 'Art Direction',
    thumbnail: '/images/nike-campaign/thumb.jpg',
    thumbnailHover: '/images/nike-campaign/thumb-hover.jpg',
    hasContent: true,
    route: '/work/nike-campaign'
  },
  {
    id: 8,
    title: 'lululemon, Run ID',
    name: 'Lululemon Run',
    kind: 'Art Direction',
    thumbnail: '/images/lululemon-run-id/thumb.jpg',
    thumbnailHover: '/images/lululemon-run-id/thumb-hover.jpg',
    hasContent: true,
    route: '/work/lululemon-run-id'
  },
  {
    id: 9,
    title: 'Persona Robotics',
    name: 'persona robotics',
    kind: 'Brand Identity, Visual Identity',
    thumbnail: '/images/persona-robotics/thumb.jpg',
    thumbnailHover: '/images/persona-robotics/thumb-hover.jpg',
    hasContent: false,
    route: '/work/persona-robotics'
  },
];

/* The wall's two-line label for a project, by id. One lookup so the home
   wall, the work page and the related strip at the foot of a project page
   cannot drift into saying three different things about the same work. */
export const projectLabel = (id) => {
  const project = projects.find((entry) => entry.id === Number(id));
  if (!project) return { name: '', kind: '' };
  return { name: project.name || project.title || '', kind: project.kind || '' };
};

/* Every project, carrying whether its page is gated. The card uses it to
   stay at rest under the cursor: a lift is an invitation, and a project
   that will ask for a password before it shows anything should not make
   one. The link still works and still shows the hand - the gate is where
   the asking belongs, not the thumbnail. */
const withLock = projects.map((project) => ({
  ...project,
  locked: Boolean(projectsMetadata[project.id]?.locked),
}));

/* `hidden` takes a project off every list - the home wall, the work page and
   the strip at the foot of a project page - and leaves everything else about
   it alone. The page is still built, the route still resolves, the label
   still answers: the work is unlisted rather than withdrawn, so a link you
   have already given someone keeps working.
 *
 * Filtered here rather than at each of the three lists, because they would
 * drift: one of them would be given a reason to read the raw array, and the
 * work would be hidden in two places out of three. One list goes out, and
 * that list is this one.
 *
 * It is not `locked`. Locked means the page asks for a password and the card
 * stays on the wall saying so. Hidden means no card at all. A project can be
 * either, both, or neither.
 *
 * Note that the wall reads POSITION, so hiding a project moves every card
 * after it into the next placement up. That is by design - the wall is
 * composed by slot, not by project - but it does mean this flag rearranges
 * the page rather than leaving a hole in it. */
export const visibleProjects = withLock.filter((project) => !project.hidden);

export default visibleProjects;
