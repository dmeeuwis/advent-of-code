const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

const connections:Map<number, number[]> = new Map();
for(const line of lines){
    const parts:string[] = line.split('-');
    const start:number = Number(parts[0]);
    const ends:number[] = parts[1].split(',').map((n) => Number(n));

    if(!connections.has(start)){
        connections.set(start, ends);
    } else {
	    connections.set(start, connections.get(start).concat(ends));
    }

    for(const end of ends){
	if (connections.has(end)){
		connections.get(end).push(start);
	} else {
		connections.set(end, [start]);
	}
    }

}

// find the corner nodes
const corners: number[] = [...connections]
    .filter(([_key, ends]) => ends.length == 2)
    .map(([key]) => key);
console.log("Corners are: " + corners);

// build up the distances from each corner node to all other nodes
function distance_from(start:number, connections:Map<number, number[]>):Map<number, number> {
    const queue = [start];
    const distances = new Map<number, number>([[start, 0]]);

    while(queue.length > 0){
	const next = queue.shift()!;
        const neighbours = connections.get(next)!;
	for(const n of neighbours){
	    if(!distances.has(n)){
		distances.set(n, distances.get(next)! + 1);
		queue.push(n);
	    }
	}
    }

    return distances;
}

// find the node (s?) that are the same distance from every corner node
const cornerDistances = new Map<number, Map<number, number>>();
for(const corner of corners){
    const distances = distance_from(corner, connections);
    cornerDistances.set(corner, distances);

    console.log(corner, " => ", distances);
}

const distMaps = [...cornerDistances.values()];
for (const node of connections.keys()) {
    const ds = distMaps.map((m) => m.get(node));
    if (ds.every((d) => d === ds[0])) {
        console.log(node + " is equidistant");
    }
}



// ---------------- Part 2
const adj = new Map<number, Set<number>>();
for (const [k, ends] of connections) {
    if (!adj.has(k)) adj.set(k, new Set());
    for (const e of ends) {
        adj.get(k)!.add(e);
        if (!adj.has(e)) adj.set(e, new Set());
        adj.get(e)!.add(k);
    }
}

const targets = new Map<number, [number, number]>(
    [[1, [47, 30]], [2, [29, 59]], [3, [56, 35]]]);
const targetLight = 2026;

const pos = new Map<number, [number, number]>();
const at = new Map<string, number>();
const key = (x: number, y: number) => `${x},${y}`;
const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let backtracks = 0;

function canPlace(n: number, x: number, y: number): boolean {
    // cell already occupied
    if (at.has(key(x, y))) return false;
    // anchored lights must land on their target
    const t = targets.get(n);
    if (t && (t[0] !== x || t[1] !== y)) return false;
    const nbrs = adj.get(n)!;
    // occupied adjacent cell must hold a wired neighbour
    for (const [dx, dy] of DIRS) {
        const occ = at.get(key(x + dx, y + dy));
        if (occ !== undefined && !nbrs.has(occ)) return false;
    }
    // already-placed wired neighbour must be adjacent
    for (const m of nbrs) {
        const p = pos.get(m);
        if (p && Math.abs(p[0] - x) + Math.abs(p[1] - y) !== 1) return false;
    }
    return true;
}

function place(n: number, x: number, y: number) {
    pos.set(n, [x, y]);
    at.set(key(x, y), n);
}

function unplace(n: number) {
    const [x, y] = pos.get(n)!;
    pos.delete(n);
    at.delete(key(x, y));
}

function solve(): boolean {
    if (pos.size === adj.size) return true;

    // the light with the most placed neighbours gets placed
    let best = -1, bestCount = 0, anchor = -1;
    for (const [n, nbrs] of adj) {
        if (pos.has(n)) continue;
        let count = 0, someNbr = -1;
        for (const m of nbrs) if (pos.has(m)) { count++; someNbr = m; }
        if (count > bestCount) { best = n; bestCount = count; anchor = someNbr; }
    }
    if (best === -1) return false; // nothing reachable from what's placed

    const [ax, ay] = pos.get(anchor)!;
    for (const [dx, dy] of DIRS) {
        const x = ax + dx, y = ay + dy;
        if (!canPlace(best, x, y)) continue;
        place(best, x, y);
        if (solve()) return true;
        unplace(best);
    }
    backtracks++;
    return false;
}

const [sx, sy] = targets.get(1)!;
place(1, sx, sy);
if (solve()) {
    const [qx, qy] = pos.get(targetLight)!;
    console.log(`Part 2: light ${targetLight} is at ${qx},${qy} (backtracks: ${backtracks})`);
} else {
    console.log("Part 2: no consistent placement found");
}
