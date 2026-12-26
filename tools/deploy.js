'use strict';

const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const {source, build, output} = require('./build');
const publish = path.resolve(source, '../publish');
const remote = 'https://github.com/stonelzp/stonelzp.github.io.git';

function git(...args) {
  return execFileSync('git', args, {cwd: publish, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']}).trim();
}

function checkCheckout() {
  if (!fs.existsSync(publish) || !fs.lstatSync(publish).isDirectory() ||
      !fs.existsSync(path.join(publish, '.git')) ||
      path.resolve(git('rev-parse', '--show-toplevel')) !== publish ||
      git('branch', '--show-current') !== 'master' ||
      git('remote', 'get-url', '--push', '--all', 'origin') !== remote) {
    throw Error('请检查同级 publish 仓库、master 分支和 origin 地址');
  }
  if (git('status', '--porcelain', '--ignored', '--untracked-files=all')) {
    throw Error('publish 有本地改动，请先检查，以免丢失文件');
  }
}

async function deploy() {
  const args = process.argv.slice(2);
  if (args.some(arg => !['--dry-run', '--minify'].includes(arg))) throw Error('只支持 --dry-run 和 --minify 参数');
  const dryRun = args.includes('--dry-run') || process.env.npm_config_dry_run === 'true';
  checkCheckout();
  const files = new Set(await build({compress: args.includes('--minify')}));
  checkCheckout();
  const tracked = git('ls-files', '-z').split('\0').filter(Boolean);
  if (!tracked.includes('index.html') || tracked.some(f => /^(source|themes|node_modules|\.git)(\/|$)/.test(f))) {
    throw Error('publish 不是预期的静态站点');
  }
  for (const file of tracked) {
    if (!fs.lstatSync(path.join(publish, file)).isFile()) throw Error('发布目录中存在特殊文件：' + file);
  }
  const remove = tracked.filter(file => !files.has(file));
  const copy = Array.from(files).filter(file => {
    const dest = path.join(publish, file);
    return !tracked.includes(file) || !fs.readFileSync(dest).equals(fs.readFileSync(path.join(output, file)));
  });
  console.log('待复制 %d 个文件，待移除 %d 个旧文件。', copy.length, remove.length);
  if (remove.length) console.log(remove.join('\n'));
  if (dryRun) {
    console.log('本地检查结束，未写入 publish，未连接远程仓库。');
    return;
  }

  // Only synchronize tracked pages and files returned by this Hexo build.
  for (const file of remove) fs.unlinkSync(path.join(publish, file));
  for (const file of copy) {
    const dest = path.join(publish, file);
    fs.mkdirSync(path.dirname(dest), {recursive: true});
    fs.copyFileSync(path.join(output, file), dest);
  }
  git('add', '-A', '--', '.');
  if (git('diff', '--cached', '--name-only')) {
    const version = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {cwd: source, encoding: 'utf8'}).trim();
    console.log(git('commit', '-m', '更新博客，源码基于 ' + version));
  }
  git('push', 'origin', 'HEAD:refs/heads/master');
}

deploy().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
