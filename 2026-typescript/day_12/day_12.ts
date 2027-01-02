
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

const NORTH = 0;
const EAST = 1;
const SOUTH = 2;
const WEST = 3;

function doorPositions(size){
    const mid = (size - 1) / 2;
    return [[0, mid], [mid, size - 1], [size - 1, mid], [mid, 0]];
}

function dijkstra(grid, y, x){
    // return the distance from the given y,x point to each of the room's four doors,
    // in the order north, east, south, west (Infinity if a door can't be reached)
    const height = grid.length;
    const width = grid[0].length;

    // every step costs 1, so a plain first-in-first-out queue visits cells in order of distance
    const queue = [[y, x, 0]];
    let head = 0;

    const distances = new Map<string, number>();
    distances.set(`${y},${x}`, 0);

    while(head < queue.length){
        const [cy, cx, distance] = queue[head];
        head++;

        const neighbours = [[cy - 1, cx], [cy + 1, cx], [cy, cx - 1], [cy, cx + 1]];
        for(const [ny, nx] of neighbours){
            if(ny < 0 || ny >= height || nx < 0 || nx >= width){
                continue;
            }
            if(grid[ny][nx] != '.'){
                continue;
            }

            const key = `${ny},${nx}`;
            if(distances.has(key)){
                continue;
            }
            distances.set(key, distance + 1);
            queue.push([ny, nx, distance + 1]);
        }
    }

    return doorPositions(height).map( ([dy, dx]) => distances.get(`${dy},${dx}`) ?? Infinity );
}

const memo = {};

function doorTable(name, level){
    const key = name.repeat(level + 1);
    if(memo[key] != undefined){
        return memo[key];
    }

    let table;
    if(level == 0){
        const grid = rooms[name].mundane;
        table = doorPositions(grid.length).map( ([y, x]) => dijkstra(grid, y, x) );
    } else {
        table = blockDoorTable(rooms[name].recursive, level);
    }

    memo[key] = table;
    return table;
}

function blockDoorTable(nameGrid, level){
    // nameGrid is a grid of room names, each of which is a whole block one level down.
    // The block's own doors are the outer doors of its middle edge cells.
    const size = nameGrid.length;
    const mid = (size - 1) / 2;
    const blockDoors = [
        [0, mid, NORTH],
        [mid, size - 1, EAST],
        [size - 1, mid, SOUTH],
        [mid, 0, WEST],
    ];

    return blockDoors.map( (start) => {
        const distances = subBlockDistances(nameGrid, level, start);
        return blockDoors.map( ([y, x, door]) => distances.get(`${y},${x},${door}`) ?? Infinity );
    });
}

function subBlockDistances(nameGrid, level, start){
    // Dijkstra over a graph where each node is one door of one sub-block
    const size = nameGrid.length;
    const [startY, startX, startDoor] = start;

    const distances = new Map<string, number>();
    const done = new Set<string>();
    const queue = [[0, startY, startX, startDoor]];
    distances.set(`${startY},${startX},${startDoor}`, 0);

    while(queue.length > 0){
        // take the closest node out of the queue
        let closest = 0;
        for(let i = 1; i < queue.length; i++){
            if(queue[i][0] < queue[closest][0]){
                closest = i;
            }
        }
        const [distance, y, x, door] = queue.splice(closest, 1)[0];

        const key = `${y},${x},${door}`;
        if(done.has(key)){
            continue;
        }
        done.add(key);

        // walking through this sub-block to one of its other doors
        const neighbours = [];
        const innerTable = doorTable(nameGrid[y][x], level - 1);
        for(let otherDoor = 0; otherDoor < 4; otherDoor++){
            if(otherDoor != door){
                neighbours.push([y, x, otherDoor, innerTable[door][otherDoor]]);
            }
        }

        // stepping through this door into the neighbouring sub-block
        if(door == NORTH && y > 0){
            neighbours.push([y - 1, x, SOUTH, 1]);
        }
        if(door == SOUTH && y < size - 1){
            neighbours.push([y + 1, x, NORTH, 1]);
        }
        if(door == EAST && x < size - 1){
            neighbours.push([y, x + 1, WEST, 1]);
        }
        if(door == WEST && x > 0){
            neighbours.push([y, x - 1, EAST, 1]);
        }

        for(const [ny, nx, nDoor, cost] of neighbours){
            if(cost == Infinity){
                continue;
            }
            const nKey = `${ny},${nx},${nDoor}`;
            const newDistance = distance + cost;
            if(newDistance < (distances.get(nKey) ?? Infinity)){
                distances.set(nKey, newDistance);
                queue.push([newDistance, ny, nx, nDoor]);
            }
        }
    }

    return distances;
}

// 8 recursive expansions, then the mundane deployment, is 9 levels above a single mundane room
const EXPANSIONS = 8;
const table = doorTable("T", EXPANSIONS + 1);
console.log(table[WEST][EAST]);
