Archive images, and the sheet that names them.

THE PICTURES
Drop files here named 1.jpg, 2.jpg, 3.jpg ... in the order you want them
shown. .jpeg, .png and .webp also work. Any name that is not a number is
ignored, so this file and the spreadsheet are safe sitting here.

Numbering does not have to be contiguous: 1, 2, 7, 40 works, they just come
out in that order. Shapes do not have to match either. The strip keeps each
picture's own proportions on purpose, and mixed sizes are what stop it
looking like a second grid.

THE WORDS
archive.csv holds what each picture is called. Open it by double-clicking -
it opens in Numbers, Excel or Google Sheets - edit it, and save it as CSV
again. Do not "save as" .xlsx or .numbers; the site reads the .csv.

  file      the file name exactly as it is in this folder, e.g. 3.jpg
  title     shown in caps under the picture
  subtitle  shown under the title

A picture with no row still appears, with no caption. A row for a file that
is not here is ignored. Neither is an error, so you can fill the sheet in
before or after adding the pictures. Commas inside a title are fine as long
as the spreadsheet quotes them, which it does by itself.

WHERE THEY SHOW UP
  - the rotating strip at the foot of the home page, with captions
  - the grid at /archive
Both read the same list, so they cannot disagree.

TO PUBLISH A CHANGE
Add the file, fill in its row, then run the site. `npm start` and
`npm run build` both rescan this folder first, so a deploy picks up whatever
is here. To rescan by hand without starting anything:

  npm run archive

It prints how many images it found and how many have no title yet.

That writes src/data/archive.js. Do not edit that file - it is generated and
your changes would be overwritten on the next run. Do commit it: it is the
list the site actually ships.

The ten pictures here now are placeholders - grey fields with their number
on them - and so are their rows in the sheet. Replace both as real work
goes in.
