const input = await Deno.readTextFile(Deno.args[0] ?? 'input.txt');
const line: string = input.trimEnd();
const buttons = line.split(" ").map((btn) => btn.slice(1, -1) );

console.log(buttons);

function generateCombinations(buttons:string[]){
    const combos:string[][] = [];
    for(let i = 0; i < buttons.length; i++){
        for(let j = 0; j < buttons.length; j++){
            for(let k = 0; k < buttons.length; k++){
               combos.push([buttons[i], buttons[j], buttons[k]]);
	    }
	}
    }
    return combos;
}

function process(display:number, buttons:string[]):number{
    for(const button of buttons){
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
    }

    return display;
}

const combos = generateCombinations(["", ...buttons]);
const outputs:number[] = [];
for(const combo of combos){

    const out = process(0, combo);
    outputs.push(out);
}

const unique = new Set(outputs);
const sum = [...unique].reduce((a, b) => a + b, 0);
console.log(sum);

const product = [...unique]
    .filter((n) => n !== 0)
    .reduce((acc, n) => acc * BigInt(n), 1n);
console.log(product.toString());
