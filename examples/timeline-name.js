'use strict';
var strings = require('../lib/utils/string.js');
var MP4 = require('../lib/mp4/mp4-generator.js');

function video(name) {
  var t = { id: 1, type: 'video', width: 320, height: 180, sps: [new Uint8Array([1])], pps: [new Uint8Array([2])] };
  if (name !== undefined) t.handlerName = name;
  return t;
}
function audio(name) {
  var t = { id: 2, type: 'audio', samplerate: 48000, channelcount: 2, samplesize: 16, audioobjecttype: 2, samplingfrequencyindex: 3 };
  if (name !== undefined) t.handlerName = name;
  return t;
}
function readName(bytes, at) {
  var start = at + 28;
  var end = start;
  while (bytes[end] !== 0) end++;
  return Buffer.from(bytes.subarray(start, end)).toString('utf8');
}
function names(tracks) {
  var bytes = MP4.initSegment(tracks);
  var found = [];
  var i;
  for (i = 0; i < bytes.length - 4; i++) {
    if (bytes[i] === 0x68 && bytes[i+1] === 0x64 && bytes[i+2] === 0x6c && bytes[i+3] === 0x72) {
      var size = (bytes[i-4] << 24) | (bytes[i-3] << 16) | (bytes[i-2] << 8) | bytes[i-1];
      found.push(readName(bytes, i) + '/' + size);
    }
  }
  return found;
}
function row(tag, tracks) {
  var v = names(tracks);
  var expect = strings.handlerLabel('正片');
  if (!expect || expect[expect.length - 1] !== 0) throw new Error('label');
  process.stdout.write([tag, v[0] || '', v[1] || ''].join('\t') + '\n');
}
row('plain', [video(), audio()]);
row('voice', [video(), audio('原声')]);
row('again', [video(), audio()]);
row('blank', [video(''), audio()]);
row('film', [video('正片'), audio('原声')]);
row('both', [video('正片'), audio('')]);
row('long', [video('正片成片'), audio('现场原声')]);
