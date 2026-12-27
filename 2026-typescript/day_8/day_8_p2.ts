// input.txt values:
const seed:string = "hgvrmpqj";
const passwordStart:number = 100000000001557;
const passwordLength:number = 16;

// example.txt values:
//const seed:string = "abcde";
//const passwordStart:number = 60;
//const passwordLength:number = 8;

// Length of the string after step n: the seed plus 1 + 2 + ... + n letters.
function lengthAfter(S:number, n:number):number {
    return S + n * (n + 1) / 2;
}

// Find the step that created `pos`, by walking forward one step at a time
function findStepLoop(pos:number, S:number):number {
    let n = 1;
    let length = S + 1;          // length after step 1
    while (length < pos) {
        n++;
        length += n;             // step n adds n letters
    }
    return n;
}

function letterAt(seed:string, pos:number):string {
    const S = seed.length;
    while (pos > S) {
        // find n, the step that created the  letter at `pos`
        // (swap in findStepLoop to try the other version)
        const n = findStepLoop(pos, S);

        // Now find wherE in step n's block pos sits        
	const k = pos - (S + (n - 1) * n / 2);

        // Jump to the earlier position this letter was copied from.
        pos = 2 * n - k;
    }
    return seed[pos - 1];
}

let password = "";
for (let i = 0; i < passwordLength; i++) {
    password += letterAt(seed, passwordStart + i);
}
console.log("Password: " + password);
