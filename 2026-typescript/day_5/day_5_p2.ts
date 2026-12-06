const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const line: string = input.trimEnd();
const buttons = line.split(" ").map((btn) => btn.slice(1, -1) );

console.log(buttons);

function press(display:number, button:string):number{
	const original = display;
	let m: RegExpMatchArray | null;

	// set directly to number
        if(/^\d+$/.test(button)){
	    display = Number(String(display) + button);

	// multiple by number in button
	} else if((m = button.match(/^\*(\d+)$/))){
	    const factor = Number(m[1]);
	    display = display * factor;
            
	// divide by number in button
	} else if((m = button.match(/^\/(\d+)$/))){
	    const divisor = Number(m[1]);
	    display = Math.floor(display / divisor);

	// convert individual characters in display
	} else if((m = button.match(/^(\d+)->(\d+)$/))){
	    const [, from, to] = m;
	    const displayStr = String(display);
	    display = Number(displayStr.replaceAll(from, to));

	// convert display to octal
	} else if(button == 'oct'){
	    display = Number(display.toString(8));

	// remove last char in display
	} else if(button == 'bksp'){
	    display = Number(display.toString().slice(0, -1));
	}

    if(display > 9999){
        return original;
    }

    return display;
}

const visited = new Set<number>([0]);
const queue: number[] = [0];

let head = 0;
while(head < queue.length){
    const current = queue[head++];

    for(const button of buttons){
        const next = press(current, button);
        if(!visited.has(next)){
            visited.add(next);
            queue.push(next);
        }
    }
}

const sum = [...visited].reduce((a, b) => a + b, 0);
console.log(sum);
