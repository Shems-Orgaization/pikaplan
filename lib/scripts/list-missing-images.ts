// lib/scripts/list-missing-images.ts
import { existsSync } from 'fs';
import { join } from 'path';
import { batch01Parts, batch01Plates } from '../seed-data/batch-01';
import { batch02Parts, batch02Plates } from '../seed-data/batch-02';
import { batch03Parts, batch03Plates } from '../seed-data/batch-03';
import { batch04Parts, batch04Plates } from '../seed-data/batch-04';
import { batch05Parts, batch05Plates } from '../seed-data/batch-05';
import { MEAL_IMAGE_BACKUPS } from '../meal-image-backups';

const exts = ['jpg', 'webp', 'png', 'jpeg'];
const dir = join(process.cwd(), 'public', 'meal-images');

const batches = {
  'batch-01': [...batch01Parts, ...batch01Plates],
  'batch-02': [...batch02Parts, ...batch02Plates],
  'batch-03': [...batch03Parts, ...batch03Plates],
  'batch-04': [...batch04Parts, ...batch04Plates],
  'batch-05': [...batch05Parts, ...batch05Plates],
};

for (const [label, recipes] of Object.entries(batches)) {
  const missing = recipes.filter(
    (r) => !MEAL_IMAGE_BACKUPS[r.id] && !exts.some((e) => existsSync(join(dir, `${r.id}.${e}`))),
  );
  console.log(`\n${label}: ${missing.length} of ${recipes.length} have no image`);
  missing.forEach((r) => console.log(`  ${r.id}  (${r.name})`));
}