import { CHAPTER_LEVELS as CH01 } from './ch01.js';
import { CHAPTER_LEVELS as CH02 } from './ch02.js';
import { CHAPTER_LEVELS as CH03 } from './ch03.js';
import { CHAPTER_LEVELS as CH04 } from './ch04.js';
import { CHAPTER_LEVELS as CH05 } from './ch05.js';
import { CHAPTER_LEVELS as CH06 } from './ch06.js';
import { CHAPTER_LEVELS as CH07 } from './ch07.js';
import { CHAPTER_LEVELS as CH08 } from './ch08.js';
import { CHAPTER_LEVELS as CH09 } from './ch09.js';
import { CHAPTER_LEVELS as CH10 } from './ch10.js';

export const LEVELS = [
  ...CH01,
  ...CH02,
  ...CH03,
  ...CH04,
  ...CH05,
  ...CH06,
  ...CH07,
  ...CH08,
  ...CH09,
  ...CH10,
];

// These routes intentionally separate the shortest path from the crystal.
for (const n of [4,21,22,25,26,29,53,67,84]) LEVELS[n-1].split = true;
for (const n of [7,73,87,91]) LEVELS[n-1].limit = LEVELS[n-1].par + 1;
