'use strict';

const fs = require('fs');
const path = require('path');
const Hexo = require('hexo');
const source = path.resolve(__dirname, '..');
const output = path.resolve(source, '../build');
const marker = path.join(output, '.hexo-output');

// Hexo 3 clean removes the entire configured output. Never point it at an
// existing sibling project, a junction, or the publication checkout.
function checkOutput(hexo) {
  if (path.resolve(hexo.public_dir) !== output) throw Error('请检查 public_dir，应为 ../build');
  if (!fs.existsSync(output)) return;
  if (!fs.lstatSync(output).isDirectory() || fs.existsSync(path.join(output, '.git'))) {
    throw Error('构建目录不能是链接或 Git 仓库');
  }
  if (fs.readdirSync(output).length && (!fs.existsSync(marker) ||
      !fs.lstatSync(marker).isFile() || fs.readFileSync(marker, 'utf8') !== source)) {
    throw Error('已有的 build 目录不属于本工程，请先检查：' + output);
  }
}

function validateRoutes(hexo) {
  const routes = hexo.route.list();
  const seen = new Set();
  for (const file of routes) {
    if (file.split(/[\\/]/).some(s => !s || s.startsWith('.') || s.includes(':'))) {
      throw Error('无效输出路径：' + file);
    }
    if (seen.has(file.toLowerCase())) throw Error('输出路径大小写冲突：' + file);
    seen.add(file.toLowerCase());
  }
}

function verify(hexo) {
  const routes = hexo.route.list();
  for (const file of routes) {
    if (!fs.lstatSync(path.join(output, file)).isFile()) throw Error('缺少文件：' + file);
  }
  const posts = hexo.locals.get('posts');
  const pages = hexo.locals.get('pages');
  const required = ['index.html', 'archives/index.html', 'categories/index.html',
    'tags/index.html', 'css/main.css', 'js/next-boot.js', 'search.xml'];
  for (const item of posts.toArray().concat(pages.toArray())) {
    required.push(item.path.replace(/\/$/, '/index.html'));
  }
  for (const file of required) {
    if (!routes.includes(file) || !fs.statSync(path.join(output, file)).size) {
      throw Error('网页或资源缺失：' + file);
    }
  }
  const index = fs.readFileSync(path.join(output, 'search.xml'), 'utf8');
  if (!posts.length || (index.match(/<entry>/g) || []).length !== posts.length) {
    throw Error('请检查文章数量和搜索索引');
  }
  const indexed = new Set();
  const expected = new Set(posts.map(p => p.path.replace(/\/$/, '/index.html')));
  for (const [, url] of index.matchAll(/<url>([^<]+)<\/url>/g)) {
    const file = decodeURIComponent(url).replace(/^\//, '').replace(/\/$/, '/index.html');
    if (url.includes('#') || !expected.has(file)) throw Error('无效的搜索链接 ' + url);
    indexed.add(file);
  }
  if (indexed.size !== posts.length) throw Error('搜索索引缺少文章或存在重复链接');
  console.log('验证通过：%d 篇文章，%d 个页面，%d 个输出文件。', posts.length, pages.length, routes.length);
  return routes;
}

function minify(files) {
  const html = require('html-minifier');
  const CleanCSS = require('clean-css');
  // The old JS compressor cannot parse the ES2015 syntax used by NexT.
  for (const name of files) {
    if (!/\.(html|css)$/.test(name) || name.endsWith('.min.css')) continue;
    const file = path.join(output, name);
    const text = fs.readFileSync(file, 'utf8');
    if (name.endsWith('.html')) {
      const result = html.minify(text, {
        removeComments: true, collapseWhitespace: true, conservativeCollapse: true
      });
      fs.writeFileSync(file, result);
    } else {
      const result = new CleanCSS({rebase: false}).minify(text);
      if (result.errors.length) throw Error(result.errors.join('\n'));
      fs.writeFileSync(file, result.styles);
    }
  }
}

async function build({cleanOnly = false, compress = false} = {}) {
  const hexo = new Hexo(source, {silent: true});
  // Hexo can log a processing failure without rejecting generate().
  const errors = [];
  hexo.log.addStream({type: 'raw', level: 'error', stream: {
    write(event) { errors.push(event.msg + (event.err ? '\n' + event.err.message : '')); }
  }});
  await hexo.init();
  if (errors.length) throw Error(errors.join('\n'));
  if (hexo.config.render_drafts) throw Error('正式构建必须关闭 render_drafts');
  hexo.extend.filter.register('after_generate', () => {
    if (errors.length) throw Error(errors.join('\n'));
    if (hexo.model('PostAsset').toArray().some(asset => asset._id.startsWith('source/_drafts/'))) {
      throw Error('检测到草稿附件，已停止构建');
    }
    validateRoutes(hexo);
  });
  checkOutput(hexo);
  await hexo.call('clean');
  if (cleanOnly) return;
  fs.mkdirSync(output);
  fs.writeFileSync(marker, source, {flag: 'wx'});
  await hexo.call('generate', {bail: true});
  if (errors.length) throw Error(errors.join('\n'));
  if (compress) minify(hexo.route.list());
  const files = verify(hexo);
  await hexo.exit();
  return files;
}

if (require.main === module) {
  build({cleanOnly: process.argv[2] === 'clean', compress: process.argv.includes('--minify')}).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
module.exports = {build, output, source};
