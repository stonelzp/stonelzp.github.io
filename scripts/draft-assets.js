'use strict';

// Hexo 3's asset generator otherwise copies even unpublished attachments.
// This also covers watched files and checkout paths that defeat ignore globs.
hexo.extend.filter.register('before_generate', async function () {
  if (this.config.render_drafts || this.env.args.draft || this.env.args.drafts) return;
  const hidden = this.model('Post').find({published: false}).toArray();
  for (const post of hidden) {
    await this.model('PostAsset').remove({post: post._id});
  }
}, 1);
