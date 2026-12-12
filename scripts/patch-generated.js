#!/usr/bin/env node
/**
 * Runs after `nitrogen`. React Native 0.88 asserts that every Fabric view
 * subclass sets `_props` in its initializer; nitrogen before 0.37 doesn't, so
 * debug builds crash when an SVGA view mounts. Nitrogen 0.37 writes the line
 * itself, but its output needs react-native-nitro-modules 0.37 at runtime, so
 * apps on 0.36 still need this. Safe to run twice: it skips a file that has it.
 */
const fs = require('node:fs');
const path = require('node:path');

const FILE = path.resolve(
  __dirname,
  '..',
  'nitrogen',
  'generated',
  'ios',
  'c++',
  'views',
  'HybridSvgaComponent.mm'
);
const INIT = 'if (self = [super init]) {';
const LINE = '    _props = HybridSvgaShadowNode::defaultSharedProps();';

if (!fs.existsSync(FILE)) {
  console.warn(`[patch-generated] missing: ${FILE} - did nitrogen run?`);
  process.exit(0);
}

const source = fs.readFileSync(FILE, 'utf8');
if (source.includes('defaultSharedProps()')) {
  console.log('[patch-generated] _props already set, nothing to do');
  process.exit(0);
}
if (!source.includes(INIT)) {
  console.error(`[patch-generated] no "${INIT}" in ${FILE}`);
  process.exit(1);
}

fs.writeFileSync(FILE, source.replace(INIT, `${INIT}\n${LINE}`));
console.log('[patch-generated] set _props in HybridSvgaComponent.mm');
