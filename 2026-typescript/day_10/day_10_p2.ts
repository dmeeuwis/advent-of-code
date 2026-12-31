const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const regionLines: string[] = input.trimEnd().split("\n\n");

const regions: string[][][] = [];
for (const region of regionLines) {
    const lines: string[] = region.split("\n");
    const grid: string[][] = lines.map((line) => line.split(''));
    regions.push(grid);
}

// A visited map split into shards, because one Map tops out around 16.7M entries
const SHARD_COUNT = 256;
class BigMap {
    shards: Map<number, number>[] = Array.from({ length: SHARD_COUNT }, () => new Map<number, number>());
    size = 0;
    get(key: number): number | undefined { return this.shards[key % SHARD_COUNT].get(key); }
    has(key: number): boolean { return this.shards[key % SHARD_COUNT].has(key); }
    set(key: number, value: number) { this.shards[key % SHARD_COUNT].set(key, value); this.size++; }
}

// Each robot lives in its own walled-off compartment. Number that compartment's
// cells 0..n-1 (the robot's start is cell 0) and work out, for every cell and
// direction, which cell the robot ends up in.
type Compartment = {
    cellCount: number,
    moveTable: number[][],   // moveTable[cellIndex][directionIndex] = cell index after moving
    shelterIndex: number,
};

function exploreCompartment(region: string[][], robot: number[]): Compartment {
    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const isOpen = (y: number, x: number) => region[y][x] !== '#';

    const cells: number[][] = [robot];
    const cellIndexByPosition = new Map<string, number>([[robot.join(','), 0]]);
    for (const [y, x] of cells) {
        for (const [dy, dx] of directions) {
            const neighbourKey = [y + dy, x + dx].join(',');
            if (isOpen(y + dy, x + dx) && !cellIndexByPosition.has(neighbourKey)) {
                cellIndexByPosition.set(neighbourKey, cells.length);
                cells.push([y + dy, x + dx]);
            }
        }
    }

    const moveTable = cells.map(([y, x]) => directions.map(([dy, dx]) => {
        const destination = isOpen(y + dy, x + dx) ? [y + dy, x + dx] : [y, x];
        return cellIndexByPosition.get(destination.join(','))!;
    }));
    const shelterIndex = cells.findIndex(([y, x]) => region[y][x] === 'S');

    return { cellCount: cells.length, moveTable, shelterIndex };
}

function encodeState(robotCellIndexes: number[], compartments: Compartment[]): number {
    let stateKey = 0;
    for (let robotNumber = compartments.length - 1; robotNumber >= 0; robotNumber--) {
        stateKey = stateKey * compartments[robotNumber].cellCount + robotCellIndexes[robotNumber];
    }
    return stateKey;
}

function decodeState(stateKey: number, compartments: Compartment[]): number[] {
    const robotCellIndexes: number[] = [];
    for (const compartment of compartments) {
        robotCellIndexes.push(stateKey % compartment.cellCount);
        stateKey = Math.floor(stateKey / compartment.cellCount);
    }
    return robotCellIndexes;
}

// Broadcast one instruction to every robot: each moves if it can, otherwise stays put.
function nextStates(stateKey: number, compartments: Compartment[]): number[] {
    const robotCellIndexes = decodeState(stateKey, compartments);
    const results: number[] = [];
    for (let directionIndex = 0; directionIndex < 4; directionIndex++) {
        const movedCellIndexes = robotCellIndexes.map((cellIndex, robotNumber) =>
            compartments[robotNumber].moveTable[cellIndex][directionIndex]);
        results.push(encodeState(movedCellIndexes, compartments));
    }
    return results;
}

// Breadth-first search over group states, stopping when every robot is on its shelter.
function findFewestBroadcastInstructions(region: string[][]): number {
    const robots: number[][] = [];
    region.forEach((row, y) => row.forEach((character, x) => { if (character === '@') robots.push([y, x]); }));

    const compartments = robots.map((robot) => exploreCompartment(region, robot));
    const startState = encodeState(compartments.map(() => 0), compartments);
    const goalState = encodeState(compartments.map((compartment) => compartment.shelterIndex), compartments);
    if (startState === goalState) return 0;

    const visited = new BigMap();
    visited.set(startState, 0);
    let currentLevel: number[] = [startState];
    let instructionCount = 0;

    while (currentLevel.length > 0) {
        instructionCount++;
        const nextLevel: number[] = [];
        for (const stateKey of currentLevel) {
            for (const nextState of nextStates(stateKey, compartments)) {
                if (visited.has(nextState)) continue;
                if (nextState === goalState) {
                    console.log(`Robots: ${robots.length}  instructions: ${instructionCount}  states visited: ${visited.size}`);
                    return instructionCount;
                }
                visited.set(nextState, instructionCount);
                nextLevel.push(nextState);
            }
        }
        currentLevel = nextLevel;
    }
    throw new Error("No way to get every robot into a shelter");
}

const fewestInstructionsPerRegion: number[] = [];
for (const region of regions) {
    fewestInstructionsPerRegion.push(findFewestBroadcastInstructions(region));
}

const product = fewestInstructionsPerRegion.reduce((acc, current) => acc * current, 1);
console.log("Product of instructions is: " + product);
