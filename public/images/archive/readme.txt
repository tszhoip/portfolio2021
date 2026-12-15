Archive images.

Drop files here named 1.jpg, 2.jpg, 3.jpg ... in the order you want them
shown. .jpeg, .png and .webp also work. Any name that is not a number is
ignored, so this file is safe to leave sitting here.

They appear in two places:
  - the rotating strip at the foot of the home page
  - the grid at /archive

Both read the same list, so they can never disagree.

Numbering does NOT have to be contiguous any more. The folder is read as a
folder, so 1, 2, 7, 40 works - they just come out in that order. Shapes do
not have to match either; the strip keeps each image's own proportions on
purpose, and mixed sizes are what stop it looking like a second grid.

To add: put the file in, then run the site. `npm start` and `npm run build`
both rescan the folder first, so a deploy picks up whatever is here. To
rescan by hand without starting anything: npm run archive

That writes src/data/archive.js. Do not edit that file - it is generated,
and your changes would be overwritten on the next run. Do commit it: it is
the list the site actually ships.
