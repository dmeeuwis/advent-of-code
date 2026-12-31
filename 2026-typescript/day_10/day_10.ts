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


function findShortestCombinationOfRoutes(robotRoutes: Map<number[], Map<number[], number>>, robots: number[][], shelters: number[][]): number {
  const cost = robots.map(r => shelters.map(s => robotRoutes.get(r)!.get(s)!));
  const n = robots.length;
  const used = new Array<boolean>(n).fill(false);
  let best = Infinity;

  // prune to reduce the factorial permutations
  const search = (robot: number, costSoFar: number) => {
    if (robot === n) { best = Math.min(best, costSoFar); return; }

    let bound = costSoFar;
    for (let r = robot; r < n; r++) {
      let m = Infinity;
      for (let s = 0; s < n; s++) if (!used[s]) m = Math.min(m, cost[r][s]);
      bound += m;
    }
    if (bound >= best) return;

    const order = [...Array(n).keys()]
      .filter(s => !used[s])
      .sort((a, b) => cost[robot][a] - cost[robot][b]);
    for (const s of order) {
      used[s] = true;
      search(robot + 1, costSoFar + cost[robot][s]);
      used[s] = false;
    }
  };

  search(0, 0);
  return best;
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
