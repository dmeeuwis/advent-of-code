type Segment = { low: number, high: number, count: number };

function mergeOverlaps(segments: Segment[]): Segment[] {
    const cuts = [...new Set(segments.flatMap(s => [s.low, s.high + 1]))].sort((a, b) => a - b);
    const merged: Segment[] = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
        const low = cuts[i], high = cuts[i + 1] - 1;
        const count = segments.filter(s => s.low <= low && high <= s.high).reduce((sum, s) => sum + s.count, 0);
        if (count > 0) merged.push({ low, high, count });
    }
    return merged;
}

const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

let segments: Segment[] = [{ low: -Infinity, high: Infinity, count: 1 }];

for (const line of lines) {
    const match = line.match(/^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/);
    if (!match) throw "Unrecognized line: " + line;
    const [, addValue, subtractFrom, comparison, limitText] = match;
    const limit = Number(limitText);

    const applyInstruction = (segment: Segment): Segment => {
        if (addValue !== undefined) {
            const x = Number(addValue);
            return { low: segment.low + x, high: segment.high + x, count: segment.count };
        }
        const x = Number(subtractFrom);
        return { low: x - segment.high, high: x - segment.low, count: segment.count };
    };

    const conditionHolds = (acc: number): boolean => {
        return comparison === undefined              // no "if" clause
            || (comparison === '<' && acc < limit)
            || (comparison === '>' && acc > limit);
    };

    const cut = comparison === '<' ? limit : limit + 1;
    const pieces: Segment[] = [];
    for (const segment of segments) {
        const crossesCut = segment.low < cut && cut <= segment.high;
        if (crossesCut) {
            pieces.push({ low: segment.low, high: cut - 1, count: segment.count });
            pieces.push({ low: cut, high: segment.high, count: segment.count });
        } else {
            pieces.push(segment);
        }
    }

    const movedPieces = pieces.map(piece =>
        conditionHolds(piece.low) ? applyInstruction(piece) : piece
    );
    segments = mergeOverlaps(movedPieces);
}

const target = segments.find(s => s.low <= 2026 && 2026 <= s.high);
console.log("Locations producing 2026: " + (target?.count ?? 0));
