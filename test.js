const fs = require('fs');

function parseBigIntBase(str, base) {
    if (base < 2 || base > 36) throw new Error("Base must be in range 2..36");
    let chars = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = 0n;
    for (let i = 0; i < str.length; ++i) {
        let ch = str[i].toLowerCase();
        let digit = chars.indexOf(ch);
        if (digit < 0 || digit >= base) throw new Error(`Invalid digit '${ch}' for base ${base}`);
        result = result * BigInt(base) + BigInt(digit);
    }
    return result;
}

const json = JSON.parse(fs.readFileSync('input1.json', 'utf-8'));
const k = json["keys"].k;

let points = [];
for (let key in json) {
    if (key === "keys") continue;
    const x = BigInt(key);
    const base = parseInt(json[key].base, 10);
    const y = parseBigIntBase(json[key].value, base);
    points.push({ x, y });
}

const used = points.slice(0, k);

function gcd(a, b) {
    while (b !== 0n) {
        let t = b;
        b = a % b;
        a = t;
    }
    return a;
}

class Fraction {
    constructor(n, d = 1n) {
        if (d === 0n) throw new Error("Denominator cannot be zero");
        const sign = d < 0n ? -1n : 1n;
        let g = gcd(n, d);
        this.n = (n / g) * sign;
        this.d = (d / g) * sign;
    }

    add(other) {
        return new Fraction(this.n * other.d + other.n * this.d, this.d * other.d);
    }

    mul(other) {
        return new Fraction(this.n * other.n, this.d * other.d);
    }

    value() {
        return this.n / this.d;
    }

    isInteger() {
        return this.n % this.d === 0n;
    }

    toString() {
        return this.isInteger() ? this.value().toString() : `${this.n}/${this.d}`;
    }
}

function lagrangeInterpolateAtZero(pts) {
    let sum = new Fraction(0n);
    for (let i = 0; i < pts.length; i++) {
        let xi = pts[i].x;
        let yi = pts[i].y;
        let num = new Fraction(1n);
        let den = new Fraction(1n);

        for (let j = 0; j < pts.length; j++) {
            if (i === j) continue;
            num = num.mul(new Fraction(-pts[j].x));
            den = den.mul(new Fraction(xi - pts[j].x));
        }

        let term = new Fraction(yi).mul(num).mul(new Fraction(1n, den.n));
        sum = sum.add(term);
    }
    return sum;
}

const resultFraction = lagrangeInterpolateAtZero(used);
console.log("Secret as fraction:", resultFraction.toString());
if (resultFraction.isInteger()) {
    console.log("Secret as integer:", resultFraction.value().toString());
} else {
    console.log("Secret is not an integer.");
}