const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

console.log(lines);

const conditional = / if acc ([<>]) (-?\d+)/.source;
const accFirst = new RegExp("^acc = acc ([+-]) (-?\\d+)(?:" + conditional + ")?$");
const valueFirst = new RegExp("^acc = (-?\\d+) ([+-]) acc(?:" + conditional + ")?$");

function checkCondition(acc: number, comparison: string | undefined, limit: string | undefined): boolean {
	if (comparison === undefined || limit === undefined) return true;   // no "if" clause
	return comparison === '<' ? acc < Number(limit) : acc > Number(limit);
}

let acc: number = Number(Deno.args[1] ?? 0);

for(const line of lines){
	let group: RegExpMatchArray | null;

	if((group = line.match(accFirst))){
		const operation = group[1];
		const value = Number(group[2]);
		if(!checkCondition(acc, group[3], group[4])) continue;

		if(operation == '+'){
			acc += value;
		} else if (operation == '-'){
			acc -= value;
		} else {
			throw "Invalid operator: " + operation + ' ' + value;
		}
	} else if((group = line.match(valueFirst))){
		const value = Number(group[1]);
		const operation = group[2];
		if(!checkCondition(acc, group[3], group[4])) continue;

		if(operation == '+'){
			acc = value + acc;
		} else if (operation == '-'){
			acc = value - acc;
		} else {
			throw "Invalid operator: " + operation + ' ' + value;
		}
	} else {
		throw "Unrecognized line: " + line;
	}

	if(!Number.isSafeInteger(acc)){
		throw "acc is too large for exact integer math: " + acc;
	}
}

console.log(acc);
