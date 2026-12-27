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
console.log("SHOVEL: " + locations.get('SHOVEL'));
console.log("X: " + locations.get('X'));
console.log("CD: " + locations.get('CD'));
console.log("PVDV: " + locations.get('PVDV'));

// Part 2: hand the whole system to z3 to solve
const target = Deno.args[1] ?? 'X';

const num = (n: number) => (n < 0 ? `(- ${-n})` : `${n}`);
const names = new Set<string>();
const asserts: string[] = [];
for (const l of lines) {
    let m: RegExpMatchArray | null;
    if ((m = l.match(/^([A-Z]+) is at (-?\d+),(-?\d+)$/))) {
        names.add(m[1]);
        asserts.push(`(assert (= ${m[1]}_x ${num(Number(m[2]))}))`);
        asserts.push(`(assert (= ${m[1]}_y ${num(Number(m[3]))}))`);
    } else if ((m = l.match(/^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/))) {
        names.add(m[1]).add(m[4]);
        asserts.push(`(assert (= ${m[1]}_x (+ ${m[4]}_x ${num(Number(m[2]))})))`);
        asserts.push(`(assert (= ${m[1]}_y (+ ${m[4]}_y ${num(Number(m[3]))})))`);
    } else if ((m = l.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/))) {
        names.add(m[1]).add(m[2]).add(m[3]);
        asserts.push(`(assert (= (* 2 ${m[1]}_x) (+ ${m[2]}_x ${m[3]}_x)))`);
        asserts.push(`(assert (= (* 2 ${m[1]}_y) (+ ${m[2]}_y ${m[3]}_y)))`);
    }
}

const declares = [...names].flatMap((n) => [
    `(declare-const ${n}_x Real)`,
    `(declare-const ${n}_y Real)`,
]);

async function runZ3(path: string, extraAsserts: string[], queries: string[] = []): Promise<string> {
    const smt = [...declares, ...asserts, ...extraAsserts, '(check-sat)', ...queries].join("\n") + "\n";
    await Deno.writeTextFile(path, smt);
    const { stdout, stderr } = await new Deno.Command('z3', { args: [path] }).output();
    return new TextDecoder().decode(stdout) + new TextDecoder().decode(stderr);
}

const solved = await runZ3('day7.smt2', [], [`(get-value (${target}_x ${target}_y))`]);
console.log(`z3 says:\n${solved}`);

const valueOf = (axis: string) =>
    solved.match(new RegExp(`\\(${target}_${axis} ([^()]+|\\([^()]*\\))\\)`))?.[1];
const [vx, vy] = [valueOf('x'), valueOf('y')];
console.log(`${target}: ${vx},${vy}`);

if (vx && vy) {
    const check = await runZ3('day7_unique.smt2', [
        `(assert (not (and (= ${target}_x ${vx}) (= ${target}_y ${vy}))))`,
    ]);
    console.log(`Could ${target} be anywhere else? z3: ${check.trim()} (unsat = no, answer is forced)`);
}
