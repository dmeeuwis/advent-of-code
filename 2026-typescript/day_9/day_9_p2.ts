import {
    type Dir,
    type Tile,
    DIRS,
    pieces,
    isTile,
    possibleShapes,
    fillInMap,
    calculateTime,
} from './day_9.ts';

function part1(grid: string[][]): string[][] {
    while(true){
        const [newGrid, changed] = fillInMap(grid);
        if(!changed){
            return newGrid;
        }
        grid = newGrid;
    }
}

function walk(
    grid: string[][], visited: boolean[][],
    startX: number, startY: number, dir: Dir,
): [steps: number, closed: boolean] {
    let x = startX;
    let y = startY;
    let steps = 0;
    while(true){
        const [dx, dy, opposite] = DIRS[dir];
        x += dx;
        y += dy;
        steps++;
        if(x === startX && y === startY){
            return [steps, true];
        }
        const piece = grid[y][x];
        if(!isTile(piece)){
            return [steps, false]; // reached a '.', so the path is still open
        }
        visited[y][x] = true;
        // Leave by whichever of the piece's two directions we didn't come in from.
        dir = pieces[piece].find((d) => d !== opposite)!;
    }
}

function checkForSmallLoop(grid: string[][], totalCells: number): boolean {
    const visited: boolean[][] = grid.map((row) => row.map(() => false));
    for(let y = 0; y < grid.length; y++){
        for(let x = 0; x < grid[y].length; x++){
            const piece = grid[y][x];
            if(!isTile(piece) || visited[y][x]) continue;
            visited[y][x] = true;

            const [firstDir, secondDir] = pieces[piece];
            const [steps, closed] = walk(grid, visited, x, y, firstDir);
            if(closed){
                if(steps < totalCells) return true;
            } else {
                // Open path: walk the other way too, just to mark those cells visited.
                walk(grid, visited, x, y, secondDir);
            }
        }
    }
    return false;
}
function solve(grid: string[][], totalCells: number): string[][] | null {
    grid = part1(grid);

    if(checkForSmallLoop(grid, totalCells)){
        return null;
    }

    let bestX = -1;
    let bestY = -1;
    let bestOptions: Tile[] | null = null;
    for(let y = 0; y < grid.length; y++){
        for(let x = 0; x < grid[y].length; x++){
            if(grid[y][x] !== '.') continue;
            const options = possibleShapes(grid, x, y);
            if(options.length === 0){
                return null; // contradiction: an earlier guess was wrong
            }
            if(bestOptions === null || options.length < bestOptions.length){
                bestX = x;
                bestY = y;
                bestOptions = options;
            }
        }
    }

    if(bestOptions === null){
        return grid;
    }

    for(const shape of bestOptions){
        const copy = structuredClone(grid);
        copy[bestY][bestX] = shape;
        const result = solve(copy, totalCells);
        if(result !== null){
            return result;
        }
    }
    return null;
}

const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const grid: string[][] = input.trimEnd().split("\n").map((line) => line.split(''));
const totalCells = grid.flat().filter((c) => c !== '#').length;

const solved = solve(grid, totalCells);
if(solved === null){
    console.log("No solution found");
} else {
    console.log(solved.map((row) => row.join('')).join('\n'));
    console.log("Total time: " + calculateTime(solved));
}
