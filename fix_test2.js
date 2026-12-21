const fs = require('fs');

const filePath = './src/inventory.test.ts';
let content = fs.readFileSync(filePath, 'utf8');

// Find the clean ending - the original last test line that was correct
const originalEnd = ' expect(reserveStock(50, 50)).toBe(0);\n\t});\n});\n';

// Find where the corrupted content starts (after the original content)
const lastOriginalIndex = content.lastIndexOf(originalEnd);
if (lastOriginalIndex !== -1) {
    content = content.substring(0, lastOriginalIndex + originalEnd.length);
} else {
    // Try alternative pattern
    const altEnd = 'expect(reserveStock(50, 50)).toBe(0);\n\t});\n});';
    const altIndex = content.indexOf(altEnd);
    if (altIndex !== -1) {
        content = content.substring(0, altIndex + altEnd.length);
    }
}

// Add the new test
const newTest = `\n\n// Targeted test to kill ConditionalExpression false mutant at line 8
// The mutant replaces 'return stock <= threshold;' with 'return false;'
// When stock (1) is below threshold (10), the function must return true
// The false mutant would incorrectly return false
test("kills ConditionalExpression false mutant at line 8 - low stock must return true", () => {
\texpect(needsReorder(1, 10)).toBe(true);
});
`;

content = content + newTest;

fs.writeFileSync(filePath, content, 'utf8');
console.log('Test appended successfully');
