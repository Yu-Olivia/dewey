# dewey

*Olivia Yu, Dec 31 2026*

The Dewey Data wiki for Duke Economics. Site: https://yu-olivia.github.io/dewey/. Wiki: https://github.com/Yu-Olivia/dewey/wiki.

To add your page: *How to Add Your Dataset Page*, the last section of the Dewey Data page.

## Files

1. `pages/`: One Markdown file per page. `Presenter-2.md` is the template.

2. `nav.md`: The page order. A page not listed here is not built.

3. `images/`: The pictures, at most 1200 px wide.

4. `build.py`: Builds the site into `docs/`. `--wiki` also builds the wiki pages into `wiki/`.

5. `data/`: One JSON per interactive chart.

6. `make_figures.py`: Saves each chart as a picture for the wiki.

7. `js/`: The chart code.

8. `style.css`: The site style.

9. `vendor/katex/`: The math on the Infutor page.

10. `.github/workflows/pages.yml`: Rebuilds the site on every push to `main`.

## Writing a page

- Headings: `##` and `###`. The page has one `#` line, the title.
- Links to another page: The page name. `[Duke Compute Cluster](DCC)`, `[Download the Data](Home#download-the-data)`.
- Pictures: `![What it shows](images/<dataset>-<what>.png)`, then an italic caption line. Two pictures before one caption show side by side.
- Note boxes: A quote whose first line is a bold title.
- Tables: A `<!-- widths: 4.0 3.6 * -->` line above sets the column widths.

## Workflow

Edit `pages/`, `nav.md` or `images/` and commit to `main`. The site rebuilds in a minute. To preview, run `python3 build.py` and `python3 -m http.server -d docs`, then open `http://localhost:8000`.

The wiki is a copy of `pages/`. After a change, run `python3 build.py --wiki`, copy `wiki/` into the clone of `dewey.wiki.git`, commit and push. Edits made in the wiki itself are lost at the next copy.