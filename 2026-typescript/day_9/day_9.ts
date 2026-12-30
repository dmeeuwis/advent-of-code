const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");
let grid: string[][] = lines.map( (line) => line.split(''));
console.log(grid);

type Tile = '|' | '-' | 'F' | '7' | 'L' | 'J';
type Corner = 'F' | '7' | 'L' | 'J';
type Direction = [dx: number, dy: number, allowed: Tile[]];

const pieces: Record<Corner, Direction[]> = {
	'F': [ [ 1, 0, ['-', '7', 'J']], [0, 1, ['|', 'L', 'J']] ],
	'7': [ [ -1, 0, ['-', 'F', 'L']], [0, 1, ['|', 'L', 'J']] ],
	'L': [ [ 1, 0, ['-', '7', 'J']], [0, -1, ['|', 'F', '7']] ],
	'J': [ [ -1, 0, ['-', 'F', 'L']], [0, -1, ['|', 'F', '7'] ]],
};

console.log(pieces);

function fillInSpace(grid:string[][], x:number, y:number): boolean {

	if(grid[y][x] != '.'){
		return false;
	} else {

	    for(const [pieceName, directions] of Object.entries(pieces)){
		const matches:boolean[] = [];
		for(const [dx, dy, allowed] of directions){
		    const neighbour = grid[y + dy]?.[x + dx];
		    if(allowed.includes(neighbour as Tile)){
		        matches.push(true);
		    }
		}

		if(matches[0] && matches[1]){
		    grid[y][x] = pieceName;
		    return true;
		}
	    }
	    return false;
	}
}

function fillInMap(grid: string[][]): [string[][], boolean] {
    let gridCopy = structuredClone(grid);
    let changed = false;
    for(let y = 0; y < grid.length; y++){
	    for(let x = 0; x < grid[y].length; x++){
		    if(fillInSpace(gridCopy, x, y)){
			    changed = true;
		    }
	    }
    }
    return [gridCopy, changed];
}

while(true){
	const [newGrid, changed] = fillInMap(grid);
	console.log(newGrid);
	if(!changed){
		console.log("All done!");
		break;
	}
	grid = newGrid;
	console.log();
}
