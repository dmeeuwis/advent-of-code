const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");
const grid: string[][] = lines.map( (line) => line.split(""));

function checkGrids(grid:string[][], rotate:boolean){
  let count = 0;
  for(let x = 0; x < grid.length; x++){
    for(let y = 0; y < grid[x].length; y++){
      count += checkGridFrom(grid, x, y, rotate);
    }
  }
  return count;
}

function checkGridFrom(grid:string[][], x:number, y:number, rotate:boolean){
  if(grid[x][y] != '#') return 0;

  const maxB = rotate ? x : 0;
  let count = 0;
  for(let a = 1; x + a < grid.length; a++){
    for(let b = 0; b <= maxB && y + a + b < grid[x].length; b++){
      if(checkGrid(grid, x, y, a, b)){
        count++;
      }
    }
  }
  return count;
}

function checkGrid(grid:string[][], x:number, y:number, a:number, b:number){
  return grid[x][y] == '#' &&
	 grid[x + a][y + b] == '#' &&
	 grid[x + a - b][y + b + a] == '#' &&
	 grid[x - b][y + a] == '#';

}

console.log("Part 1: " + checkGrids(grid, false));
console.log("Part 2: " + checkGrids(grid, true));
