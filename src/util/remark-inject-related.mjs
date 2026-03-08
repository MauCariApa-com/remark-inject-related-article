// /src/util/remark-inject-related.mjs

/**
 * 
 * DESCRIPTION:
 * This plugin automatically injects "Related Article" links into Markdown/MDX content.
 * It scans the `src/content/posts` directory to find other posts and inserts them 
 * between paragraphs based on the total length of the content.
 *
 * USAGE:
 * 1. Ensure you have the dependencies installed:
 *    npm install unist-util-visit gray-matter
 * 
 * 2. Add this plugin to your remark plugins array (e.g., in astro.config.mjs):
 *    import remarkInjectRelated from './src/util/remark-inject-related.mjs';
 *    ...
 *    remarkPlugins: [remarkInjectRelated]
 *
 * LOGIC:
 * - Content < 6 paragraphs: No injection.
 * - Content 6-14 paragraphs: 1 related post injected after the 6th paragraph.
 * - Content >= 15 paragraphs: 2 related posts injected (after 6th and 14th paragraphs).
 */


import { visit } from 'unist-util-visit';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export default function remarkInjectRelated() {
  return async (tree, file) => {
    const filePath = file.path || '';
    
    // Process only files within the specific posts directory
    if (!filePath.includes('/src/content/posts/')) return;

    const currentSlug = path.basename(filePath).replace(/\.(md|mdx)$/, '');

    // Retrieve all other post files from the directory
    const postsDir = path.resolve('src/content/posts');
    const allFiles = fs.readdirSync(postsDir).filter(f => f.endsWith('.md') || f.endsWith('.mdx'));

    let otherPosts = allFiles
      .filter(f => f !== path.basename(filePath)) // Exclude the current file
      .map(f => {
        const fullPath = path.join(postsDir, f);
        const raw = fs.readFileSync(fullPath, 'utf8');
        const { data } = matter(raw);
        return {
          slug: f.replace(/\.(md|mdx)$/, '').toLowerCase(),
          title: data.title || f.replace(/\.(md|mdx)$/, '')
        };
      });

    if (otherPosts.length === 0) return;

    // Collect all paragraph nodes
    const paragraphs = [];
    visit(tree, 'paragraph', node => {
      paragraphs.push(node);
    });

    // Minimum requirement of 6 paragraphs to perform the first insertion
    if (paragraphs.length < 6) return;

    // Helper function to generate the related article HTML node
    const createNode = (related) => ({
      type: 'html',
      value: `
<div class="related-article" style="margin:2rem 0;padding:1rem;border:1px solid #ddd;border-radius:6px;background:#fafafa;">
  <strong>Read also:</strong>
  <a href="/${related.slug}/" style="text-decoration:none;color:#0366d6;">
    ${related.title}
  </a>
</div>`
    });

    // Determine target paragraphs for insertion
    const insertIndices = [];

    if (paragraphs.length >= 15) {
      // 0-based index: Injects after the 6th and 14th paragraph
      insertIndices.push(5, 13); 
    } else {
      // Injects only after the 6th paragraph
      insertIndices.push(5); 
    }

    const usedPosts = new Set();

    insertIndices.forEach(idx => {
      if (otherPosts.length === 0) return;

      // Select a random related article that hasn't been used yet in this file
      let available = otherPosts.filter(p => !usedPosts.has(p.slug));
      if (available.length === 0) available = otherPosts; // Fallback if all posts are used

      const related = available[Math.floor(Math.random() * available.length)];
      usedPosts.add(related.slug);

      const paragraphNode = paragraphs[idx];
      const insertIndex = tree.children.indexOf(paragraphNode);
      if (insertIndex !== -1) {
        // Insert the related node right after the paragraph node
        tree.children.splice(insertIndex + 1, 0, createNode(related));
      }
    });
  };
}