'use strict';

// These pairs would generate the same directory on Windows. Preserve the
// published URL spelling and combine their posts without editing Markdown.
const aliases = new Map([['plugins', 'Plugins'], ['rendering', 'Rendering'], ['unity', 'Unity']]);
hexo.extend.filter.register('before_generate', async function () {
  const tags = this.model('Tag');
  for (const [alias, name] of aliases) {
    const tag = tags.findOne({name: alias});
    if (!tag) continue;
    const links = this.model('PostTag').find({tag_id: tag._id}).toArray();
    for (const link of links) {
      const post = this.model('Post').findById(link.post_id);
      const names = post.tags.map(t => t.name === alias ? name : t.name);
      await post.setTags(Array.from(new Set(names)));
    }
    await tag.remove();
  }
}, 5);
