import { Recipe } from '../types/recipe';
import { RECIPES_BLOCK_1 } from './recipes/block1';
import { RECIPES_BLOCK_2 } from './recipes/block2';
import { RECIPES_BLOCK_3 } from './recipes/block3';
import { RECIPES_BLOCK_4 } from './recipes/block4';
import { RECIPES_BLOCK_5 } from './recipes/block5';

export const RECIPES: Recipe[] = [
  ...RECIPES_BLOCK_1,
  ...RECIPES_BLOCK_2,
  ...RECIPES_BLOCK_3,
  ...RECIPES_BLOCK_4,
  ...RECIPES_BLOCK_5,
];
