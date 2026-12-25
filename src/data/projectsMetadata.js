/**
 * Projects Metadata
 *
 * Centralized source of all project metadata synced with Google Sheet:
 * https://docs.google.com/spreadsheets/d/1_19XPYR2QdK6QgrrHTEtIQySUafmgYdOLABhpmpTXDA/
 *
 * Each project contains:
 * - title: Project name
 * - role: Designer's role
 * - deliverable: What was delivered
 * - descEN: English description
 * - descCN: Chinese description
 * - type: Project type/category (for featured section)
 * - feature: Boolean flag to mark project as featured
 */

/* Canoo copy, authored in public/images/canoo-brand/2-headline.txt and hard
   rendered here. One home for each string: the blocks below and the project
   info modal both read these. */
const canooTaglineEN = "A brand identity that doesn't want to feel like a car brand";
const canooDescEN =
  'Canoo, an electric vehicle startup, has been at the forefront of innovative mobility solutions since 2018. Initially focusing on niche markets like urban commuting and subscription services, the company shifted its priority to commercial vehicles post-IPO. This strategic pivot necessitated a reevaluation of the brand\'s visual identity. The Brand Vision project aims to realign the visual and brand messaging to better reflect the company\'s evolving ethos and motto.';
const canooDescCN =
  'Canoo 是一家電動車初創公司，自 2018 年起一直走在創新出行方案的前沿。公司最初專注於城市通勤及訂閱服務等小眾市場，上市後將重心轉向商用車。這次策略轉型，令品牌需要重新審視其視覺形象。Brand Vision 項目旨在重新調整視覺與品牌訊息，以更貼切地反映公司不斷演變的理念與宗旨。';
const canooType = 'Branding, Identity, Visual Direction';

/* Coco copy, authored in public/images/coco-robotics/2-headline.txt and hard
   rendered here, the same way Canoo's is. Two grammar slips were corrected
   on the way in - "grown up" to "grow up", "were seeking" to "was seeking" -
   and the .txt carries the same correction, so the folder and the page say
   the same thing. The voice is otherwise untouched. */
const cocoTaglineEN = 'A brand identity that needs to grow up';
const cocoDescEN =
  'A hard-working delivery company was seeking for a new mature branding to get ready for a bigger dream on autonomous delivery vehicle, made for any city. The new company direction visioning technology should be affordable, scalable, and human. We believe robotics will help cities run smoother, safer, and more sustainably.';
const cocoType = 'Branding, Identity, Visual Direction';

const canooMedia = '/images/canoo-brand';
const lululemonMedia = '/images/lululemon-brand';
const runIdMedia = '/images/lululemon-run-id';
const systemMedia = '/images/canoo-system';
const aboardMedia = '/images/aboard';
const cocoMedia = '/images/coco-robotics';
const nikeMedia = '/images/nike-campaign';
const project6Media = '/images/project-6';
const personaMedia = '/images/persona-robotics';

export const projectsMetadata = {
  1: {
    slug: 'canoo-brand',
    title: 'Canoo, Brand',
    role: 'Design Lead',
    deliverable: 'Brand Identity, Visual Language',
    descEN: canooDescEN,
    descCN: canooDescCN,
    type: canooType,
    feature: true,
    /* Hard rendered from the folder: every file listed once, in order, so the
       page makes exactly the requests it needs instead of probing for names
       that may not exist. Re-render this list when the folder changes. */
    media: [
      { type: 'video', url: `${canooMedia}/1-web.mp4`, phone: `${canooMedia}/1-web-phone.mp4`, poster: `${canooMedia}/1-web-poster.jpg` },
      {
        type: 'blockA',
        items: [
          { label: 'Type', body: canooType },
          { label: 'Description', body: [canooTaglineEN, canooDescEN] },
        ],
      },
      { type: 'grid', files: [`${canooMedia}/3a.jpg`, `${canooMedia}/3b.jpg`] },
      { type: 'image', file: `${canooMedia}/4.jpg`, ratio: '2250 / 1594' },
      { type: 'grid', files: [`${canooMedia}/5a.jpg`, `${canooMedia}/5b.jpg`] },
      { type: 'image', file: `${canooMedia}/6.jpg`, ratio: '2254 / 1500' },
      { type: 'image', file: `${canooMedia}/7.jpg`, ratio: '2254 / 1500' },
      { type: 'blockB', lines: ['Build for the work. Not the showroom.'] },
      { type: 'image', file: `${canooMedia}/9.jpg`, ratio: '2250 / 1500' },
      { type: 'image', file: `${canooMedia}/10.jpg`, ratio: '2250 / 1500' },
    ],
  },
  2: {
    slug: 'canoo-system',
    title: 'Canoo, Design System',
    headline: {
      title: 'Design System',
      tagline: 'A comprehensive design system rooted in functionalism.'
    },
    role: 'Design Lead',
    deliverable: 'Art Direction, Design System',
    descEN: 'To enhance Canoo\'s design and development processes, we aim to establish a comprehensive design system rooted in functionalism. By addressing the current challenges of misalignment, slow turnaround times, and inconsistent aesthetics, we can streamline workflows, improve code quality, and ensure adherence to our company\'s minimalist design philosophy. Our solution involves creating a centralized repository of reusable components, developing a detailed style guide, implementing a version control system, and providing ongoing training and support. This approach will foster collaboration between design and development teams, accelerate project timelines, and deliver high-quality products that align with our brand identity.',
    descCN: '為了提升 Canoo 的設計與開發流程，我們致力於建立一個以功能性為根基的綜合設計系統。透過解決當前協作脫節、周轉緩慢和視覺風格不一致的問題，我們能夠簡化工作流程、提高程式碼質素，並確保貫徹公司的極簡設計理念。我們的方案包括建立可重用元件的中央資源庫、制定詳細的風格指南、實施版本控制系統，以及提供持續的培訓和支援。這種方法將促進設計與開發團隊之間的協作，加快項目進度，並交付與品牌形象一致的高質素產品。',
    type: 'Design System',
    feature: true,
    /* Hard rendered from the folder: fifteen images, in order, nothing else.
       Re-render this list when the folder changes. */
    media: [
      { type: 'image', file: `${systemMedia}/1.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/2.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/3.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/4.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/5.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/6.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/7.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/8.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/9.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/10.jpg`, ratio: '2160 / 1440' },
      { type: 'image', file: `${systemMedia}/11.jpg`, ratio: '2400 / 1920' },
      { type: 'image', file: `${systemMedia}/12.jpg`, ratio: '2400 / 1580' },
      { type: 'image', file: `${systemMedia}/13.jpg`, ratio: '2400 / 1580' },
      { type: 'image', file: `${systemMedia}/14.jpg`, ratio: '2400 / 1580' },
      { type: 'image', file: `${systemMedia}/15.jpg`, ratio: '2400 / 1580' },
    ],
  },
  3: {
    slug: 'aboard',
    title: 'Aboard, Visual Identity',
    headline: {
      title: 'Aboard',
      tagline: 'A distinctive visual identity for electric recreational vehicles.'
    },
    role: 'Logo Designer',
    deliverable: 'Logos',
    descEN: 'Aboard is an RV company with a whole new idea for electric RVs. We created a distinctive visual identity that captures their innovative approach to electric recreational vehicles. The design reflects their commitment to combining adventure with sustainability, establishing a strong brand presence in the emerging electric RV market.',
    descCN: 'Aboard 是一家電動露營車公司，對電動露營車抱持全新的理念。我們打造了獨特的視覺形象，展現他們在電動露營車上的創新思路。設計體現了他們將冒險與可持續發展結合的承諾，在新興的電動露營車市場中建立起鮮明的品牌形象。',
    type: 'Logo Design',
    feature: true,
    /* Hard rendered from the folder: every file listed once, in order, so the
       page makes exactly the requests it needs instead of probing for names
       that may not exist. Re-render this list when the folder changes.

       Without it this project fell back to discovery, which only ever looks
       for `<n>-vid.mp4` - so the brand guide below, named for what it is,
       was invisible to it, and slot 3 was simply a hole. Ratios are the
       files' own pixel dimensions, so a card holds its shape before the
       image arrives and the page does not jump as it loads. */
    media: [
      { type: 'image', file: `${aboardMedia}/1.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${aboardMedia}/2.jpg`, ratio: '1806 / 1200' },
      { type: 'video', url: `${aboardMedia}/3-web.mp4`, poster: `${aboardMedia}/3-web-poster.jpg`, ratio: '1280 / 720' },
      { type: 'image', file: `${aboardMedia}/4.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${aboardMedia}/5.jpg`, ratio: '1806 / 1200' },
      { type: 'video', url: `${aboardMedia}/logo-loop-web.mp4`, phone: `${aboardMedia}/logo-loop-web-phone.mp4`, poster: `${aboardMedia}/logo-loop-web-poster.jpg`, ratio: '1920 / 1080' },
    ],
  },
  4: {
    slug: 'coco-robotics',
    title: 'Coco Robotics, Branding',
    headline: {
      title: 'Coco Robotics',
      tagline: 'Precision, innovation, and reliability in robotics.'
    },
    role: 'Brand designer',
    deliverable: 'Logos, Design System',
    descEN: 'Coco Robotics is an innovative company focused on robotic solutions. Through strategic branding and visual identity design, we established a comprehensive design system that reflects their cutting-edge technology and forward-thinking approach to robotics. The brand identity conveys precision, innovation, and reliability in the robotics industry.',
    descCN: 'Coco Robotics 是一家專注於機械人解決方案的創新公司。透過策略性的品牌設計與視覺識別，我們建立了一套全面的設計系統，反映他們在機械人技術上的前沿地位和前瞻思維。品牌形象傳達出機械人行業所重視的精準、創新與可靠。',
    type: cocoType,
    feature: true,
    /* Hard rendered from the folder: every file listed once, in order, so the
       page makes exactly the requests it needs instead of probing for names
       that may not exist. Re-render this list when the folder changes.

       The opener is the video, and slot 2 is the credits block - the same
       shape Canoo opens with. The file that was 2-vid.mp4 is now 1-vid.mp4,
       byte for byte the same video moved forward one place, and the banner
       that used to lead has gone.

       Written out because discovery could not carry this. It knows one name
       for a video, `<n>-vid.mp4`, so 5.mp4 is invisible to it, and it has no
       name at all for a text block - and a miss is silent: the slot is simply
       absent and the gallery closes over the hole. Aboard hit the same trap
       with 3-brandguide.mp4.

       Ratios are the files' own pixel dimensions, read off the files, so a
       block holds its shape before the asset arrives and the page does not
       jump as it loads. The grid pair takes none - MediaGridPair sets its
       own two columns. */
    media: [
      { type: 'video', url: `${cocoMedia}/1-web.mp4`, phone: `${cocoMedia}/1-web-phone.mp4`, poster: `${cocoMedia}/1-web-poster.jpg`, ratio: '1620 / 1080' },
      {
        type: 'blockA',
        items: [
          { label: 'Type', body: cocoType },
          { label: 'Description', body: [cocoTaglineEN, cocoDescEN] },
        ],
      },
      { type: 'image', file: `${cocoMedia}/3.jpg`, ratio: '2250 / 1594' },
      { type: 'image', file: `${cocoMedia}/4.jpg`, ratio: '2250 / 1594' },
      { type: 'video', url: `${cocoMedia}/5-web.mp4`, poster: `${cocoMedia}/5-web-poster.jpg`, ratio: '1280 / 720' },
      { type: 'image', file: `${cocoMedia}/6.jpg`, ratio: '2250 / 1594' },
      { type: 'image', file: `${cocoMedia}/7.jpg`, ratio: '2250 / 1594' },
      { type: 'grid', files: [`${cocoMedia}/8a.jpg`, `${cocoMedia}/8b.jpg`] },
      { type: 'image', file: `${cocoMedia}/9.jpg`, ratio: '2250 / 1594' },
      { type: 'image', file: `${cocoMedia}/10.jpg`, ratio: '2250 / 1594' },
      { type: 'image', file: `${cocoMedia}/11.jpg`, ratio: '2250 / 1594' },
      { type: 'image', file: `${cocoMedia}/12.jpg`, ratio: '2250 / 1594' },
      { type: 'image', file: `${cocoMedia}/13.jpg`, ratio: '2250 / 903' },
    ],
  },
  5: {
    slug: 'nike-campaign',
    title: 'Nike, Holiday Campaign',
    headline: {
      title: 'Nike Holiday Campaign 2019',
      tagline: 'A holiday campaign for Nike SoHo — one tape graphic, carried across space, motion, and fixture.'
    },
    role: 'Art Director',
    deliverable: 'Art Direction, Environmental Graphics, Motion',
    descEN: 'Nike\'s 2019 holiday campaign needed to live in the SoHo store, not just hang on its walls. We took the campaign\'s tape graphic — a repeating band of swoosh and headline type — and treated it as the one device that could travel: into floor graphics that redraw the retail floor as a court, up into wall-height typography, through the motion on the in-store displays, and onto the fixtures themselves. The headline, It\'s Only A Crazy Dream Until You Do It, scales from a single strip of tape to the full height of the ground floor, with athlete lockups carrying the secondary message at eye level.',
    descCN: 'Nike 2019 年的節日活動需要真正融入 SoHo 門市，而不只是掛在牆上。我們以這次活動的膠帶圖形——由 Swoosh 與標語重複排列而成的條帶——作為貫穿始終的視覺裝置：延伸為將零售地面重新繪製成球場的地貼，向上放大為整面牆高的字體，進入店內屏幕的動態內容，最終落到陳列道具之上。主標語 It\'s Only A Crazy Dream Until You Do It 從一條膠帶放大到整個地面樓層的高度，運動員組合圖則在視線高度承載次要訊息。',
    type: 'Campaign',
    feature: true,
    /* Hard rendered from the folder, so the page draws at once instead of
       probing for names one by one. Re-render this list when the folder changes. */
    media: [
      { type: 'image', file: `${nikeMedia}/1.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${nikeMedia}/2.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${nikeMedia}/3.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${nikeMedia}/4.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${nikeMedia}/5.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${nikeMedia}/6.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${nikeMedia}/7.jpg`, ratio: '1800 / 1200' },
    ],
  },
  6: {
    title: 'Storyteller',
    headline: {
      title: 'Storyteller',
      tagline: 'Bold and timeless, for road-ready expedition vehicles.'
    },
    role: 'Designer',
    deliverable: 'Brand Identity, Visual Identity',
    descEN: 'Rooted in durability and flexibility, the design reflects Storyteller\'s commitment to creating premium, road-ready expedition vehicles. Bold and timeless, it seamlessly integrates rugged performance with a sense of community, inspiring limitless exploration.',
    descCN: '以耐用與靈活為根基，設計體現了 Storyteller 打造優質、隨時可上路的探險車的承諾。大膽而歷久彌新的設計，將強悍性能與社群精神融為一體，激發無限的探索。',
    type: 'Brand Identity, Visual Identity',
    feature: false,
    /* Hard rendered from the folder, so the page draws at once instead of
       probing for names one by one. Re-render this list when the folder changes. */
    media: [
      { type: 'image', file: `${project6Media}/1.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/2.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/3.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/4.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/5.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/6.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/7.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/8.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/9.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/10.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/11.jpg`, ratio: '2880 / 1620' },
      { type: 'image', file: `${project6Media}/12.jpg`, ratio: '2880 / 1620' },
    ],
  },
  /* Scaffolded 2026-12-09, awaiting media and copy. Each one carries an empty
     `media` array rather than no array at all: parseMediaArray returns a real
     array straight through, so the page renders empty instead of falling back
     to probing the folder for names that are not there yet. Hard render the
     list here once the files land. */
  7: {
    slug: 'lululemon-brand',
    title: 'lululemon, Brand',
    role: 'TBD',
    deliverable: 'TBD',
    descEN: 'Project description coming soon.',
    descCN: '項目描述即將推出。',
    type: 'TBD',
    feature: false,
    /* Held behind BlockPasswordGate. Read that file before relying on this:
       the word ships in the bundle and the images stay on public URLs, so it
       is a courtesy screen, not protection. */
    locked: true,
    /* Hard rendered on 2026-12-10 from what is in the folder: seven numbered
       jpgs, each with the ratio read off the file itself rather than left to
       a runtime probe. Re-render this list when the folder changes. */
    media: [
      { type: 'image', file: `${lululemonMedia}/1.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${lululemonMedia}/2.jpg`, ratio: '1806 / 1200' },
      { type: 'image', file: `${lululemonMedia}/3.jpg`, ratio: '1800 / 1275' },
      { type: 'image', file: `${lululemonMedia}/4.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${lululemonMedia}/5.jpg`, ratio: '1800 / 1275' },
      { type: 'image', file: `${lululemonMedia}/6.jpg`, ratio: '1806 / 1200' },
      { type: 'image', file: `${lululemonMedia}/7.jpg`, ratio: '1800 / 1275' },
    ],
  },
  8: {
    slug: 'lululemon-run-id',
    title: 'lululemon, Run ID',
    role: 'TBD',
    deliverable: 'TBD',
    descEN: 'Project description coming soon.',
    descCN: '項目描述即將推出。',
    type: 'TBD',
    feature: false,
    /* Held behind BlockPasswordGate. Read that file before relying on this:
       the word ships in the bundle and the images stay on public URLs, so it
       is a courtesy screen, not protection. */
    locked: true,
    /* Hard rendered on 2026-12-10 from what is in the folder: nine numbered
       jpgs, each with the ratio read off the file itself rather than left to
       a runtime probe. Re-render this list when the folder changes. */
    media: [
      { type: 'image', file: `${runIdMedia}/1.jpg`, ratio: '2700 / 1800' },
      { type: 'image', file: `${runIdMedia}/2.jpg`, ratio: '2709 / 1800' },
      { type: 'image', file: `${runIdMedia}/3.jpg`, ratio: '2700 / 1913' },
      { type: 'image', file: `${runIdMedia}/4.jpg`, ratio: '2709 / 1800' },
      { type: 'image', file: `${runIdMedia}/5.jpg`, ratio: '2700 / 1913' },
      { type: 'image', file: `${runIdMedia}/6.jpg`, ratio: '2700 / 1913' },
      { type: 'image', file: `${runIdMedia}/7.jpg`, ratio: '2709 / 1800' },
      { type: 'image', file: `${runIdMedia}/8.jpg`, ratio: '2700 / 1913' },
      { type: 'image', file: `${runIdMedia}/9.jpg`, ratio: '2700 / 1913' },
    ],
  },
  9: {
    slug: 'persona-robotics',
    title: 'Persona Robotics',
    role: 'TBD',
    deliverable: 'TBD',
    descEN: 'Project description coming soon.',
    descCN: '項目描述即將推出。',
    type: 'TBD',
    feature: false,
    /* Held behind BlockPasswordGate. Read that file before relying on this:
       the word ships in the bundle and the images stay on public URLs, so it
       is a courtesy screen, not protection. */
    locked: true,
    /* Hard rendered from the folder, so the page draws at once instead of
       probing for names one by one. Re-render this list when the folder changes. */
    media: [
      { type: 'image', file: `${personaMedia}/1.jpg`, ratio: '1800 / 1200' },
      { type: 'image', file: `${personaMedia}/2.jpg`, ratio: '1806 / 1200' },
      { type: 'image', file: `${personaMedia}/5.jpg`, ratio: '1800 / 1275' },
    ],
  },
};

export const getProjectMetadata = (projectNumber) => {
  return projectsMetadata[projectNumber] || null;
};

/**
 * A project's slug is its one identifier: it names the route AND the media
 * folder, so /work/canoo-brand reads its images from /images/canoo-brand.
 * Renaming a project is adding a `slug` here and renaming the folder to
 * match - nothing else needs to know.
 *
 * A project without a slug keeps the project-{n} name it has always had.
 */
export const projectSlug = (projectNumber) =>
  projectsMetadata[projectNumber]?.slug || `project-${projectNumber}`;

export const projectPath = (projectNumber) => `/work/${projectSlug(projectNumber)}`;

export const projectMedia = (projectNumber) => `/images/${projectSlug(projectNumber)}`;

// every route that resolves to a project page, for callers that need to ask
// "is this a project page?" without matching on the shape of the slug
export const projectPaths = Object.keys(projectsMetadata).map(projectPath);

export default projectsMetadata;
