const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

const locations: Map<string, [number, number]> = new Map();
const queue: string[] = [...lines];

console.log(lines);

// Number of lines re-queued in a row without placing anything new.
// Once it exceeds the queue length, nothing left can be resolved.
let stalled = 0;

let line: string | undefined;
while ((line = queue.shift()) !== undefined) {
    let match: RegExpMatchArray | null;

    if ((match = line.match(/^([A-Z]+) is at (-?\d+),(-?\d+)$/))) {
        const target = match[1];
        const xcoord = Number(match[2]);
        const ycoord = Number(match[3]);

        locations.set(target, [xcoord, ycoord]);
        stalled = 0;

    } else if ((match = line.match(/^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/))) {
        const target = match[1];
        const xoff = Number(match[2]);
        const yoff = Number(match[3]);
        const fromTarget = match[4];

        const fromCoords = locations.get(fromTarget);
        if (fromCoords) {
            locations.set(target, [fromCoords[0] + xoff, fromCoords[1] + yoff]);
            stalled = 0;
        } else {
            queue.push(line);
            stalled++;
        }

    } else if ((match = line.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/))) {
        const target = match[1];
        const first = match[2];
        const second = match[3];
        
        const firstCoords = locations.get(first);
        const secondCoords = locations.get(second);
        if (firstCoords && secondCoords) {
            locations.set(target, [
                (firstCoords[0] + secondCoords[0]) / 2,
                (firstCoords[1] + secondCoords[1]) / 2,
            ]);
            stalled = 0;
        } else {
            queue.push(line);
            stalled++;
        }

    } else {
        console.log("Unrecognised line: " + line);
    }

    if (stalled > queue.length) {
        console.log(`Stuck with ${queue.length} unresolved lines`);
        break;
    }
}

console.log(locations);
console.log(locations.get('SHOVEL'));
console.log(locations.get('X'));
