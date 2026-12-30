export type Tile = '|' | '-' | 'F' | '7' | 'L' | 'J';
export type Dir = 'up' | 'down' | 'left' | 'right';

export const TIMES: Record<Tile, number> = {
	'|': 2,
	'-': 3,
	'F': 5,
	'7': 7,
	'L': 11,
	'J': 13,
}

export const DIRS: Record<Dir, [dx: number, dy: number, opposite: Dir]> = {
	up:    [0, -1, 'down'],
	down:  [0,  1, 'up'],
	left:  [-1, 0, 'right'],
	right: [1,  0, 'left'],
};

export const pieces: Record<Tile, Dir[]> = {
	'|': ['up', 'down'],    '-': ['left', 'right'],
	'F': ['down', 'right'], '7': ['down', 'left'],
	'L': ['up', 'right'],   'J': ['up', 'left'],
};

export function isTile(c: string | undefined): c is Tile {
	return c !== undefined && c in pieces;
}

export function fits(grid: string[][], x: number, y: number, shape: Tile): boolean {
	for(const [dir, [dx, dy, opposite]] of Object.entries(DIRS) as [Dir, [number, number, Dir]][]){
		const neighbour = grid[y + dy]?.[x + dx];
		const wantsToConnect = pieces[shape].includes(dir);
		if(wantsToConnect){
			// Can't connect to the board edge, an obstruction, or a trace that doesn't point back.
			if(neighbour === undefined || neighbour === '#') return false;
			if(isTile(neighbour) && !pieces[neighbour].includes(opposite)) return false;
		} else {
			// A known trace pointing at us needs us to connect back.
			if(isTile(neighbour) && pieces[neighbour].includes(opposite)) return false;
		}
	}
	return true;
}

export function possibleShapes(grid: string[][], x: number, y: number): Tile[] {
	return (Object.keys(pieces) as Tile[]).filter((shape) => fits(grid, x, y, shape));
}

export function fillInSpace(grid:string[][], x:number, y:number): boolean {
	if(grid[y][x] != '.'){
		return false;
	}

	const possible = possibleShapes(grid, x, y);
	if(possible.length === 1){
		grid[y][x] = possible[0];
		return true;
	}
	return false;
}

export function fillInMap(grid: string[][]): [string[][], boolean] {
    const gridCopy = structuredClone(grid);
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

export function calculateTime(grid: string[][]): number {
    let totalTime = 0;
    for(let y = 0; y < grid.length; y++){
        for(let x = 0; x < grid[y].length; x++){
	    const piece = grid[y][x];
	    if(isTile(piece)){
		const time = TIMES[piece] * (1 + y + 1000 * x);
		totalTime += time;
	    }
	}
    }
    return totalTime;
}

// Only runs when this file is launched directly, not when it's imported.
if(import.meta.main){
	const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
	const lines: string[] = input.trimEnd().split("\n");
	let grid: string[][] = lines.map( (line) => line.split(''));

	while(true){
		const [newGrid, changed] = fillInMap(grid);
		if(!changed){
			console.log("All done!");
			const time = calculateTime(grid);
			console.log("Total time: " + time);
			break;
		}
		grid = newGrid;
	}
}
