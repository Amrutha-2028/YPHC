# YPHC

Website for the **Youth Public Health Collaborative (YPHC)**, a global youth-led organization dedicated to advancing public health education, advocacy and collaborative research while expanding equitable access to meaningful STEM opportunities.

Live site: https://youthpublichealthcollaborative.vercel.app

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| About | `about.html` |
| Impact (reach map, chapter stories) | `impact.html` |
| Programs and departments | `programs.html` |
| Research papers | `research.html` |
| Join and start a chapter | `join.html` |
| Contact | `contact.html` |

`home.html` and `researchdomain.html` only redirect to the new pages so old links keep working.

## Structure

```
assets/
  css/styles.css     one stylesheet for the whole site (colours, type, layout)
  js/site.js         menu, header, counters, map loading (every page)
  js/papers.js       the list of research papers
  js/research.js     draws the paper list and the summary pop-up
  js/impact.js       interactive map on the Impact page
  js/globe.js        3D globe in the home page hero
  data/              country outlines for the globe
  vendor/            globe.gl 2.46.2 (MIT), loaded only on the home page
  img/               logo, photos, world-map.svg
```

It is a plain static site: no build step. Open `index.html` with a local server (for example VS Code Live Server) so the map can load.

## Common edits

**Add a research paper:** open `assets/js/papers.js`, copy one block, fill it in and put it at the top of the list. It appears on the Research page and the home page automatically.

**Update the numbers** (countries, members, people reached): search the HTML files for `data-count`. Change both the `data-count` value and the number shown.

**Add a country to the map:** add its name to the `reach` list in the map (`class="land reach"` on its paths in `assets/img/world-map.svg`) and add a chip for it in the country list in `impact.html`.

**Globe countries:** the globe reads `assets/data/reach-countries.geojson`. Guam is added as a point in `assets/js/globe.js` because it is too small for the outline data. Browsers without WebGL see the flat map instead.

**Colours and fonts:** all design tokens are at the top of `assets/css/styles.css`.

Map paths adapted from [Simplemaps](https://simplemaps.com) (MIT License). Globe by [globe.gl](https://github.com/vasturiano/globe.gl) (MIT License), Earth imagery NASA Blue Marble, country outlines Natural Earth (public domain).
