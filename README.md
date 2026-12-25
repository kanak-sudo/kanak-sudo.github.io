# Kanak Dhotre

[kanak-sudo.github.io](https://kanak-sudo.github.io/) runs on GitHub Pages. Edit a file below, then choose **Commit changes**. Saving to `master` publishes the change. If you choose a new branch, merge its pull request to publish. Check the [Pages build](https://github.com/kanak-sudo/kanak-sudo.github.io/actions) if an edit does not appear.

## Edit a page

| What to change | Open the GitHub editor |
| --- | --- |
| Profile, About, journey, publications, talks, posters, projects and contact | [index.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/index.md) |
| Movies, series, animation, books, essays and stories | [movies-and-books.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/movies-and-books.md) |
| Notes, question papers, assignments and miscellaneous links | [notes.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/notes.md) |
| Useful links | [links.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/links.md) |
| Photography and design | [portfolio.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/portfolio.md) |
| Julia sets talk and links | [julia-sets.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/julia-sets.md) |
| CDynamics project page | [cdynamics.md](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/cdynamics.md) |
| CDynamics controls and presets | [_includes/cdynamics.html](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/_includes/cdynamics.html) |

The part between the two `---` lines holds page settings and structured lists. The rest is ordinary Markdown. The homepage About paragraph is at the bottom of the file.

## Add a note or paper

1. [Upload the PDF to files](https://github.com/kanak-sudo/kanak-sudo.github.io/upload/master/files). Choose a short name such as `mat515.pdf`. This is a public repository.
2. [Edit the notes page](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/notes.md). Put your sentence below the appropriate heading, leaving a blank line after the heading. Replace any temporary text. The list numbers are calculated automatically.

   ```markdown
   ## Notes

   1. In 2025, I scribed for MAT515: Combinatorics. Here are [my notes](/files/mat515.pdf).
   2. Here are [some more notes](/files/another-file.pdf).
   ```

3. Commit the changes. To remove an item, delete its line. To stop serving the PDF, remove it from the files folder as well.

## Change a movie or book

Edit [the combined list](https://github.com/kanak-sudo/kanak-sudo.github.io/edit/master/movies-and-books.md). Copy an entry into the section you want, change its values, move the block to reorder it, or delete it to remove the entry. Keep the indentation. Every field after `title` is optional.

```yaml
      - title: "Awakenings"
        label: "1990"
        detail: "Penny Marshall"
        repeat: true
        note: "A short comment about the film."
```

Each section numbers its entries automatically, starting at 1. The year and credit appear alongside the title. Set `repeat: true` to add an asterisk. Readers can expand entries with a comment or a long credit. The older /movies/ and /books/ addresses forward to the corresponding sections.

## Edit the homepage and other lists

**Add an item** by copying one entire block under `items:`, including its dash. Keep the indentation. Edit it in place, move it to reorder the list, or delete just that block. The page follows the order of the file. Quote text containing a colon or a # sign. Use spaces for indentation.

```yaml
  - heading: Talks and Posters
    items:
      - label: "2026"
        title: "Title of the poster"
        detail: "Poster · Conference, city"
        link: /files/poster.pdf
```

The label appears at the left. The detail appears below the title. Leave out `link` for plain text. Use `bold: true` for emphasis. Remove that line for regular text. To temporarily disable a field, put `# ` before the field name. For publications, `authors` adds the byline and `remark` adds an optional remark below the journal information. The regular pages use Inter and the same shared layout. CDynamics has both a navigation link and an entry in Projects. Photography & Design is a separate page.

## Add a page

Choose **Add file → Create new file** at the repository root. Name the file, for example, `music.md`. Start with this content and commit.

```yaml
---
layout: profile
title: Music
order: 5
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

An `order` number automatically puts a page in the header. Remove the number and its key to keep a page accessible only by link.

The portrait is [assets/kanak.png](assets/kanak.png). Replace it with a square image or change `photo` on the homepage. The interactive plot appears below the text in [cdynamics.md](cdynamics.md) when `explorer: true` is set. Edit the preset names and formulas in [the controls](_includes/cdynamics.html), the appearance in [cdynamics.css](assets/cdynamics.css) and the plotting code in [cdynamics.js](assets/cdynamics.js). The old Orbit address redirects to [the plot](https://kanak-sudo.github.io/cdynamics/#explorer).

## Local preview

With Ruby and Bundler installed, run `bundle install` followed by `bundle exec jekyll serve`. Open the address shown in the terminal. The [shared template](_layouts/profile.html) uses [site styles](assets/site.css) and [navigation and theme controls](assets/site.js). [Inter is bundled locally](assets/inter-license.txt).
