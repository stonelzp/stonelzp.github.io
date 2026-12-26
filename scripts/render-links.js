'use strict';

// Pages uses case-sensitive paths. Resolve simple post image names against
// the actual asset names, leaving remote URLs and directories untouched.
hexo.extend.filter.register('after_post_render', function (post) {
  if (!post._id || !post.content) return post;
  const names = new Map();
  this.model('PostAsset').find({post: post._id}).forEach(asset => {
    names.set(asset.slug.toLowerCase(), asset.slug);
  });
  post.content = post.content.replace(/(<img\b[^>]*?\bsrc=["'])([^"'/?#]+)(?=["'])/gi,
    (match, prefix, name) => prefix + (names.get(name.toLowerCase()) || name));
  return post;
}, 5);

// A literal # in an article directory (e.g. C#) must be encoded in URLs.
// Only rewrite known paths so that section links keep their fragments.
let paths = [];
hexo.extend.filter.register('before_generate', function () {
  paths = this.locals.get('posts').map(post => post.path).filter(p => p.includes('#'));
});
hexo.extend.filter.register('after_render:html', function (html) {
  for (const p of paths) {
    html = html.split('/' + p).join('/' + p.replace(/#/g, '%23'));
  }
  return html;
});

const xml = hexo.extend.generator.get('xml');
hexo.extend.generator.register('xml', async function (locals) {
  const index = await xml.call(this, locals);
  index.data = index.data.replace(/<url>[^<]+<\/url>/g, url => url.replace(/#/g, '%23'));
  return index;
});
