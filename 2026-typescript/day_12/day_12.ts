
function readTheRoom(lines:string[]){
    const nameLine:string = lines.shift();
    const match = nameLine.match(/Room "(\w)":/);

    lines.shift();
    let next = lines.shift();
   
    const recursive = []; 
    while(next != ""){
	recursive.push(next);
	next = lines.shift();
    }

    next = lines.shift();
    const mundane = [];
    while(next != "" && next != undefined){
	mundane.push(next);
	next = lines.shift();
    }

    lines.shift();
    return { "mundane": mundane, "recursive": recursive, name: match[1] };
}

const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

const rooms = {}
while(lines.length > 0){
    const room = readTheRoom(lines);
    rooms[room.name] = room;
}

console.log(rooms);

function inject(targetMap, injecteeMap, y, x){
    // rooms are injected left to right, so each row of the injectee is appended
    // to the matching row of the target map
    for(let r = 0; r < injecteeMap.length; r++){
        const targetRow = y * injecteeMap.length + r;
        if(targetMap[targetRow] == undefined){
            targetMap[targetRow] = "";
        }
        targetMap[targetRow] += injecteeMap[r];
    }
}

function recurseExpand(map, rooms, n){
    const newMap:string[] = [];

    for(let y = 0; y < map.length; y++){
        for(let x = 0; x < map[y].length; x++){
            let mapName = map[y][x];
	    if(n <= 7){
                inject(newMap, rooms[mapName].recursive, y, x);
	    } else {
                inject(newMap, rooms[mapName].mundane, y, x);
	    }
            
	}
    }

    if(n == 8){
	return newMap;
    } else {
        return recurseExpand(newMap, rooms, n+1);
    }
}

function dijkstra(grid, y, x){
    const height = grid.length;
    const width = grid[0].length;

    const queue = [[y, x, 0]];
    let head = 0;

    const seen = new Set<string>();
    seen.add(`${y},${x}`);

    const exitDistances: Record<number, number> = {};

    while(head < queue.length){
        const [cy, cx, distance] = queue[head];
        head++;

        if(cx == width - 1){
            exitDistances[cy] = distance;
        }

        const neighbours = [[cy - 1, cx], [cy + 1, cx], [cy, cx - 1], [cy, cx + 1]];
        for(const [ny, nx] of neighbours){
            if(ny < 0 || ny >= height || nx < 0 || nx >= width){
                continue;
            }
            if(grid[ny][nx] != '.'){
                continue;
            }

            const key = `${ny},${nx}`;
            if(seen.has(key)){
                continue;
            }
            seen.add(key);
            queue.push([ny, nx, distance + 1]);
        }
    }

    return exitDistances;
}

const startMap = rooms["T"].recursive;
const expandedMap = recurseExpand(startMap, rooms, 0);
const rightExits = expandedMap.map( (row, index) => row.at(-1) == '.' ? index : -1).filter( (row) => row != -1);
let minExit = null;
let minDistance = Infinity;
for(let y = 0; y < expandedMap.length; y++){
    if(expandedMap[y][0] != '#'){

	const distances = dijkstra(expandedMap, y, 0);

        for(const exit of rightExits){
           if(distances[exit] < minDistance){
                minExit = exit;
                minDistance = distances[exit];
	   } 
	}
    }
}

console.log(minDistance);
