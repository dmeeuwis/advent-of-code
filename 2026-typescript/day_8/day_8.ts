// input.txt values:
const seed:string = "hgvrmpqj";
const passwordStart:number = 1557;
//const passwordStart:number = 100000000001557;
const passwordLength:number = 16;

// example.txt values:
//const seed:string = "abcde";
//const passwordStart:number = 60;
//const passwordLength:number = 8;

function step(pass:string, n:number):string {
    const sub = pass.substring(n - 1, n - 1 + n);
    const reversed = sub.split('').reverse().join('')
    const newPass = pass + reversed;
    return newPass;
}

console.log(seed, passwordStart, passwordLength);

const needed = passwordStart + passwordLength - 1;

let text:string = seed;
for(let n = 1; text.length < needed; n++){
     text = step(text, n);
     //console.log(n + ": " + text);
}

const password = text.substring(passwordStart - 1, passwordStart - 1 + passwordLength);
console.log("Password: " + password);
