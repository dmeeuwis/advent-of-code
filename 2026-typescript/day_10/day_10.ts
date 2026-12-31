const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const regionLines: string[] = input.trimEnd().split("\n\n");

const regions:string[][][] = [];
for(const region of regionLines){
    const lines: string[] = region.split("\n");
    const grid: string[][] = lines.map( (line) => line.split('') );
    regions.push(grid);
}

function printRegions(grid:string[][]){
    for(let y = 0; y < grid.length; y++){
        console.log(grid[y].join(''));
    }
}

function findSomething(something:string, region:string[][]):number[][]{
    const matches:number[][] = [];
    for(let y = 0; y < region.length; y++){
	for(let x = 0; x < region[y].length; x++){
	    if(region[y][x] == something){
	        matches.push([y,x]);
	    }
	}
    }
    return matches;
}
function findRobots(region:string[][]):number[][]{
    return findSomething('@', region);
}

function findShelters(region:string[][]):number[][]{
    return findSomething('S', region);
}

function findDistancesFromRobot(region:string[][], robot:number[]):number[][] {
    const distances = region.map(row => [...row].map(ch => ch === '#' ? -1 : Infinity));
    distances[robot[0]][robot[1]] = 0;

    const queue:number[][] = [ [robot[0], robot[1]] ];

    for(const [y,x] of queue){
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
	    const ny = y + dy;

	    if(distances[ny]?.[nx] === Infinity){
                distances[ny][nx] = distances[y][x] + 1;
		queue.push([ny, nx]);
	    }
	}
    }
    return distances;
}


function getBijections<T, U>(arr1: readonly T[], arr2: readonly U[]): [T, U][][] {
  if (arr1.length !== arr2.length) {
    throw new Error("Arrays must be of equal length for a 1-to-1 bijection.");
  }

  // Helper to generate all permutations of the second array
  const permute = (items: readonly U[]): U[][] => {
    if (items.length <= 1) return [[...items]];

    const result: U[][] = [];
    for (let i = 0; i < items.length; i++) {
      const current = items[i];
      const remaining = [...items.slice(0, i), ...items.slice(i + 1)];

      for (const perm of permute(remaining)) {
        result.push([current, ...perm]);
      }
    }
    return result;
  };

  // Zip the fixed first array with each permutation of the second array
  return permute(arr2).map(perm =>
    arr1.map((item, index): [T, U] => [item, perm[index]])
  );
}
function findShortestCombinationOfRoutes(robotRoutes: Map<number[], Map<number[], number>>, robots: number[][], shelters: number[][]): number {
   const allCombinations = getBijections(robots, shelters);

   let minCost = 999999999;
   for(const bijection of allCombinations){
       let cost = 0;
       for(const robotShelter of bijection){
           cost += robotRoutes.get(robotShelter[0])!.get(robotShelter[1])!;
       }
	   if(cost < minCost){
	       minCost = cost;
	   }
   }

   return minCost;
}

const shortestRoutesPerRegion: number[] = [];
for(const region of regions){
    console.log("Region:");
    printRegions(region);

    const robots = findRobots(region);
    const shelters = findShelters(region);
    console.log("Robots: " + robots);
    console.log("Shelters: " + shelters);

    const robotRoutes = new Map<number[], Map<number[], number>>();

    for(const robot of robots){
	const robotDistances = findDistancesFromRobot(region, robot);
	const routes = new Map<number[], number>();
        for(const shelter of shelters){
	    const distance = robotDistances[shelter[0]][shelter[1]];
	    routes.set(shelter, distance);
	}
	robotRoutes.set(robot, routes);
    }

    const shortest = findShortestCombinationOfRoutes(robotRoutes, robots, shelters);
    shortestRoutesPerRegion.push(shortest);
}

const product = shortestRoutesPerRegion.reduce((acc, current) => acc * current, 1);
console.log("Product of routes is: " + product);
