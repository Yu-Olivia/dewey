# dewey

*Olivia Yu, Dec 31 2026*

The wiki on Dewey Data at Duke Economics, for the Dewey Data Presentation Day (IO lunch, Jan 6 2027): how to get Dewey data, how to work with it on the Duke Compute Cluster, and one page per dataset.

The same Markdown pages make two outputs: the site on GitHub Pages, built on every push to `main`, and the repository’s GitHub wiki, copied in by hand.

This folder mixes Olivia’s pages and build code with the chart code from the lab pages of her website and KaTeX for the math.

## Files

1. `pages/`: One Markdown file per page. `Home.md` is the front page. `Presenter-2.md` to `Presenter-5.md` are the templates for the other presenters.

2. `nav.md`: The pages in the order of the top navigation. A page not listed here is not built.

3. `images/`: Every picture, at most 1200 px wide.

4. `build.py` (Olivia): Builds the site into `docs/` from `pages/` and `nav.md`. Python 3, no packages.

- `python3 build.py`: The site.
- `python3 build.py --wiki`: Also `wiki/`, the pages for the GitHub wiki.
- `python3 build.py --wiki --raw-urls Yu-Olivia/dewey`: The same, with the picture links on `raw.githubusercontent.com`, if the wiki does not show the pictures.

5. `style.css` (Olivia): The site style, from her website.

6. `js/`: `plot.js` and `controls.js` from the lab pages of Olivia’s website, `charts.js` (Olivia) that draws each chart and puts its controls in the left column, and `math.js`, plain text labels for the controls. `build.py` bundles them into `docs/js/charts.js`.

7. `data/` and `make_figures.py` (Olivia): One JSON per interactive chart on the Infutor page. `make_figures.py` saves each chart at its default choices as `images/<name>.png`, the picture the wiki shows. Run it after `build.py`. Needs Google Chrome.

8. `vendor/katex/`: KaTeX, for the math on the Infutor page.

9. `.github/workflows/pages.yml`: Builds and publishes the site on every push to `main`.

10. `docs/` and `wiki/`: Build output, not committed.

## Writing a page

Plain Markdown, the subset below. The same file shows on GitHub, on the site and in the wiki. `pages/Presenter-2.md` uses each of them.

- Headings: `## A section` and `### A subsection`. Never `#`: The title line is the only one. Each `##` heading shows in the left column.
- Text: `**bold**`, `*italic*`, `` `code` ``.
- Links to another page: The page name, not the file. `[Duke Compute Cluster](DCC)`, `[Download the Data](Home#download-the-data)`.
- Lists: `- ` or `1. `, nested by two spaces.
- Code: Three backticks on their own line open and close a block. The site adds a Copy button.
- Pictures: `![What it shows](images/<dataset>-<what>.png)`, then an italic caption line. Two picture lines and one caption put the two side by side.
- Note boxes: A quote whose first line is a bold title. It can hold a list.
- Tables: A header row, a `|---|` row, then the rows. A `<!-- widths: 4.0 3.6 * -->` line above sets the column widths on the site. The wiki ignores it.
- Interactive charts: A `data/<name>.json` beside `images/<name>.png`. `data/infutor-fig-multiple-added.json` is a full example.

## Set up (Olivia)

1. Create the repository `dewey` on GitHub, empty, and push this folder to `main`.
2. Settings, Pages, Source: GitHub Actions. The site goes live at the address Pages shows. Every page carries `noindex`, so search engines leave it out, but anyone with the link can open it.
3. Settings, Collaborators: Invite the other presenters with write access.
4. Settings, General, Features: Tick Wikis, and *Restrict editing to collaborators only* on a public repository.
5. Wiki tab, *Create the first page*, save it with any text. This creates `dewey.wiki.git`.
6. `git clone https://github.com/Yu-Olivia/dewey.wiki.git` next to this folder, `cp -R dewey/wiki/. dewey.wiki/`, then `git add .`, `git commit -m "Dewey Data wiki"` and `git push` in the clone.

## Workflow

Edit `pages/`, `nav.md` or `images/` on GitHub or in a clone and commit to `main`. The workflow rebuilds the site in about a minute. To preview first, run `python3 build.py` and `python3 -m http.server -d docs`, and open `http://localhost:8000`.

The wiki is a copy and is not rebuilt on push. After a change, run `python3 build.py --wiki` and repeat the copy, commit and push of step 6. Edits made in the wiki’s own editor do not come back to `pages/`, so `pages/` stays the one to edit.
