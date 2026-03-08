# Remark Inject Related Articles

A custom Remark plugin designed to boost internal linking and SEO by automatically injecting "Related Article" boxes into your Markdown or MDX content. It intelligently scans your content directory and places links based on the length of the current article.

## 🚀 Features

- **Automated Internal Linking:** Scans your `src/content/posts` folder for existing content.
- **Context-Aware Insertion:** Injects links only when the content is long enough to avoid cluttering short posts.
- **Smart Logic:**
  - Prevents linking to the current post itself.
  - Avoids duplicate "Related Article" links within the same post.
  - Randomizes the selection of related articles for a dynamic user experience.
- **Style-Ready:** Generates clean HTML nodes that can be further styled via CSS.

## 📦 Installation

To use this plugin, you need to have `unist-util-visit` and `gray-matter` installed in your project:

```bash
npm install unist-util-visit gray-matter
```

## 🛠️ Configuration

### 1. File Placement
Place the script in your utility folder:
`src/util/remark-inject-related.mjs`

### 2. Integration (e.g., in Astro)
Add the plugin to your Markdown or MDX configuration (usually in `astro.config.mjs` or `next.config.js`):

```javascript
import remarkInjectRelated from './src/util/remark-inject-related.mjs';

export default defineConfig({
  markdown: {
    remarkPlugins: [remarkInjectRelated],
  },
});
```

## 📝 How It Works

The plugin follows a specific logic to determine how many links to show and where to place them:

1.  **Path Filtering:** It only processes files located in `/src/content/posts/`.
2.  **Paragraph Counting:** It counts the total number of `<p>` (paragraph) tags in your document.
3.  **Thresholds:**
    - **Under 6 Paragraphs:** No articles are injected.
    - **6 to 14 Paragraphs:** One related article is injected after the **6th paragraph**.
    - **15+ Paragraphs:** Two related articles are injected (one after the **6th** and one after the **14th paragraph**).
4.  **Metadata:** It reads the `title` from the frontmatter of your files using `gray-matter`. If no title is found, it uses the filename.

## 🎨 Customization

### Changing the HTML Template
You can modify the look of the "Related Article" box by editing the `createNode` function within the script:

```javascript
const createNode = (related) => ({
  type: 'html',
  value: `
<div class="related-article">
  <strong>Read also:</strong>
  <a href="/${related.slug}/">${related.title}</a>
</div>`
});
```

### Changing Insertion Points
If you want to change when the links appear, modify the `insertIndices` logic:

```javascript
if (paragraphs.length >= 20) {
  insertIndices.push(5, 10, 15); // Injects 3 links if content is very long
}
```

## ⚠️ Requirements
- Your posts must be located in `src/content/posts`.
- Your posts should use standard Frontmatter (YAML) for titles.
- Content must be written in Markdown or MDX.

## 📄 License
This project is licensed under the [MIT License](https://opensource.org/licenses/MIT). You are free to use, modify, and distribute it.

## Support the Project

Love our work? 

[![Support via PayPal](https://cdn.rawgit.com/twolfson/paypal-github-button/1.0.0/dist/button.svg)](https://www.paypal.me/kodester/)

## Contributors
- **MauCariApa.com** - Core Contributor

---

**Note:** Since this plugin reads from the file system (`fs`), it is designed for build-time static site generation (SSG).