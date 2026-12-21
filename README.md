# Kanak Dhotre

[kanak-sudo.github.io](https://kanak-sudo.github.io/) runs on GitHub Pages. Edit a file below, then choose **Commit changes**. Saving to `master` publishes the change. If you choose a new branch, merge its pull request to publish. Check the [Pages build](https://github.com/kanak-sudo/kanak-sudo.github.io/actions) if an edit does not appear.

## Edit a page

| What to change | Open the GitHub editor |
| --- | --- |
| Profile, About, journey, publications, talks, posters, projects and contact | [index.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/index.md) |
| Films, series, documentaries and animation | [movies.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/movies.md) |
| Books, mathematics, essays and short stories | [books.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/books.md) |
| Notes, PDFs and question papers | [notes.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/notes.md) |
| Useful links | [links.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/links.md) |
| Photography and design | [portfolio.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/portfolio.md) |
| Julia sets talk and links | [julia-sets.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/julia-sets.md) |
| CDynamics web app | [cdynamics/index.html](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/cdynamics/index.html) |

The part between the two `---` lines holds the page settings and lists. The text after the second line is the introduction, written in Markdown. On the homepage this is the About paragraph.

**Add an item** by copying one entire block under `items:`, including its dash. Keep the indentation. Edit it in place, move it to reorder the list, or delete just that block. The page follows the order of the file. Quote text containing a colon or a # sign. Use spaces for indentation.

```yaml
  - heading: Talks and Posters
    items:
      - label: "2026"
        title: "Title of the poster"
        detail: "Poster · Conference, city"
        link: /files/poster.pdf
```

Only the title is required. The label appears at the left. The detail appears below the title. Leave out `link` for plain text. Use `bold: true` for emphasis, `repeat: true` for an asterisk, or `note` for an extra sentence. Remove the whole section to hide it, or keep `empty` to show a message until it has entries.

## Add a PDF

1. [Upload the PDF to files](https://github.com/kanak-sudo/kanak-sudo.github.io/upload/master/files) using a short filename such as `algebra-2026.pdf`. Anything you upload here is public.
2. Open the notes editor above. Copy the sample lines under Notes or Question papers, remove the leading `# ` from each copied line and keep the spacing aligned. Use `link: /files/algebra-2026.pdf`.
3. Commit and follow the link on the published page. Removing an entry hides the link. Remove the PDF from the files folder as well to stop serving the file.

## Add a page

Choose **Add file → Create new file** at the repository root. Name the file, for example, `music.md`. Start with this content and commit.

```yaml
---
layout: profile
title: Music
order: 4
permalink: /music/
sections:
  - heading: Albums
    items:
      - title: "Album name"
        label: "2026"
        detail: "Artist"
---

A few albums I’ve enjoyed.
```

An `order` number automatically puts a page in the header. Remove the number and its key to keep a page accessible only by link. To enable the same search used for Books and Movies, add `search: "Search by artist or title"` above `sections`.

The portrait is [assets/kanak.png](assets/kanak.png). Replace it with a square image or change `photo` in the homepage. Keep the temporary Orbit app at `cdynamics/index.html` when replacing the app so existing links work. The previous combined list lives at [archive.md](archive.md) and directs visitors to the two new lists.

## Local preview

With Ruby and Bundler installed, run `bundle install` followed by `bundle exec jekyll serve`. Open the address shown in the terminal. The shared template lives in [the profile layout](_layouts/profile.html), with [styles](assets/site.css) and [search](assets/filter.js). The [Inter font license](assets/inter-license.txt) accompanies the local font.
