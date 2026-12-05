const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

console.log(lines);

const COLORS:string[] = ['r', 'o', 'y', 'g', 'b', 'v'];

function everyCombination(n: number): string[] {
    let results: string[] = [''];
    for (let i = 0; i < n; i++) {
        results = results.flatMap((prefix) => COLORS.map((c) => prefix + c));
    }
    return results;
}

function loop(s: string, width = 8): string {
    return s.repeat(Math.ceil(width / s.length)).slice(0, width);
}

function check(line:string, instruction:string): boolean {
    const loopedInstruction = loop(instruction, line.length);
    for(let i = 0; i < line.length; i++){
        if(line[i] == '?'){
            continue;
	}

	if(line[i] != loopedInstruction[i]){
	    return false;
        }
    }
    return true;
}

const EVERY_COMBINATION: string[] = everyCombination(1).concat(everyCombination(2)).concat(everyCombination(3)).concat(everyCombination(4)).concat(everyCombination(5)).concat(everyCombination(6)).concat(everyCombination(7)).concat(everyCombination(8));
console.log(EVERY_COMBINATION);

function findShortestMatch(line:string):number{
    for(const attempt of EVERY_COMBINATION){
       if(check(line, attempt)){
           return attempt.length;
       }
    }
    return -1;
}

let total = 0;
for(const line of lines){
    const size:number = findShortestMatch(line);
    total += size;
}

console.log(total);
