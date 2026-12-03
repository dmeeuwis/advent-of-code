const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");
const grid: string[][] = lines.map( (line) => line.split(""));

function checkGrids(grid:string[][]){
  let count = 0;
  for(let x = 0; x < grid.length; x++){
    for(let y = 0; y < grid[x].length; y++){
      count += checkGridFrom(grid, x, y);
    }
  }
  return count;
}

function checkGridFrom(grid:string[][], x:number, y:number){
  if(grid[x][y] != '#') return 0;

  let count = 0;
  for(let size = 1; x + size < grid.length && y + size < grid[x].length; size++){
    if(checkGrid(grid, x, y, x + size, y + size)){
      count++;
    }
  }
  return count;
}


function checkGrid(grid:string[][], x1:number, y1:number, x2:number, y2:number){
  return grid[x1][y1] == '#' &&
	 grid[x1][y2] == '#' &&
	 grid[x2][y1] == '#' &&
	 grid[x2][y2] == '#';

}

console.log("Part 1: " + checkGrids(grid));
