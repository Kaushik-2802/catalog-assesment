function parseBigIntBase(str, base) {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = 0n;
    for (let i = 0; i < str.length; ++i) {
        const digit = chars.indexOf(str[i].toLowerCase());
        if (digit < 0 || digit >= base) throw new Error('Invalid digit');
        result = result * BigInt(base) + BigInt(digit);
    }
    return result;
}

console.log(parseBigIntBase("13444211440455345511", 6).toString());