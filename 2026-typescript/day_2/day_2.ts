const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const program: string = input.trimEnd();
const colours: string[] = ['r', 'o', 'y', 'g', 'b', 'v'];

console.log(program);

let programPosition:number = 0;
let colourPosition:number = 0;
let steps:number = 0;

while(programPosition != program.length){
  const nextColour = program[programPosition];
  console.log("Next colour: " + nextColour);
  
  let turnSteps = 0;
  let nextPos = colours.indexOf(nextColour, colourPosition+1);
  if(nextPos != -1){
    console.log("\tForward " + nextPos);	   
    turnSteps += nextPos - colourPosition;
  } else {
    console.log("\tLoop " + nextPos);	   
    turnSteps += colours.length - colourPosition;
    console.log("\tturnSteps += " + (colours.length - colourPosition));
    nextPos = colours.indexOf(nextColour);
    console.log("\tturnSteps += " + nextPos);
    turnSteps += nextPos;
  }
  console.log("\tSteps this turn: " + turnSteps);
  steps += turnSteps;

  colourPosition = nextPos;
  console.log("\tStanding on " + colours[colourPosition]);
  programPosition += 1;
}

console.log("Part 1: " + steps);

const counts = colours.map(c => [...program].filter(ch => ch === c).length);
console.log(counts);

colourPosition = 0;
steps = 0;

// one loop iteration per colour, since we know to use each colour up fully
for (let k = 0; k < 6; k++) {
  const target = (colourPosition - k + 6) % 6;
  if (counts[target] > 0) {
    steps += (6 - k) + 6 * (counts[target] - 1);
    counts[target] = 0;
    colourPosition = target;
    k = -1;
  }
}

console.log("Part 2: " + steps);
