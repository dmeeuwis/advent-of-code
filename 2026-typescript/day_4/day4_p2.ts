const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const lines: string[] = input.trimEnd().split("\n");

const barcode: string = lines.join('');

console.log(barcode.length);

function check(line:string, length:number): boolean {
    const slots: string[] = []; // slots[i % length] = the color that slot must be (undefined = not seen yet)

    for(let i = 0; i < line.length; i++){
        if(line[i] == '?'){
            continue;
        }

        const slot:number = i % length;
	if(slots[slot] == undefined){
	    slots[slot] = line[i];
	} else if(slots[slot] == line[i]){
            continue;

	} else {
            return false;
	}
    }
    return true;
}

// Same shape as part 1, but looping over lengths instead of EVERY_COMBINATION
function findShortestMatch(line:string):number{
    for(let length = 1; length <= line.length; length++){
        if(check(line, length)){
	    return length;
	}
    }
    return -1;
}

console.log(findShortestMatch(barcode));
