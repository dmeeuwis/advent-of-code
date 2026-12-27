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


