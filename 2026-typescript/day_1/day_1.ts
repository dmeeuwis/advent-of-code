const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");
const numbers: number[] = lines.map( (line) => Number(line) );

console.log(numbers);

const counts = new Map<number, number>();
for(const n of numbers){
  counts.set(n, (counts.get(n) ?? 0) + 1);
}

// find the 3 most common ids
const mostCommonIds:number[] = [...counts]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3)
  .map( (count) => count[0] );

console.log(mostCommonIds);

const partOneAnswer = mostCommonIds[0] * mostCommonIds[1] * mostCommonIds[2];
console.log(partOneAnswer);

// find the 3 least common ids
const leastCommonIds: number[] = [...counts]
  .sort((a, b) => b[1] - a[1])
  .reverse()
  .slice(0, 3)
  .map( (count) => count[0] );

console.log(leastCommonIds);

const partTwoAnswer: number = leastCommonIds[0] * leastCommonIds[1] * leastCommonIds[2];
console.log(partTwoAnswer);
