import { runAestheticBenchmarks } from '../src/lib/profile';

const results = runAestheticBenchmarks();
const passed = results.filter((result) => result.passed).length;

console.log(`Aesthetic benchmarks: ${passed}/${results.length} passed\n`);

for (const result of results) {
  console.log(`${result.passed ? 'PASS' : 'TUNE'} ${result.name}`);
  console.log(`  expected: ${result.expectedTop}${result.expectedSecondary ? ` / ${result.expectedSecondary}` : ''}`);
  console.log(`  actual:   ${result.actualTop ?? 'none'}${result.actualSecondary ? ` / ${result.actualSecondary}` : ''}`);
  console.log(`  playful:  ${result.playful ?? 'none'}`);
  console.log('');
}
