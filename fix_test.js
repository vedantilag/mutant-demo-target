const fs = require('fs');

const filePath = './src/inventory.test.ts';
let content = fs.readFileSync(filePath, 'utf8');

// Remove any corrupted end
const cleanMarker = 'test("kills EqualityOperator mutant at line 8 - exact available amount must succeed", () => {\n\texpect(reserveStock(50, 50)).toBe(0);\n});\n});';

const lastCleanIndex = content.lastIndexOf(cleanMarker);
if (lastCleanIndex !== -1) {
    content = content.substring(0, lastCleanIndex + cleanMarker.length);
}

// Add the new test
const newTest = `

// Targeted test to kill ConditionalExpression false mutant at line 8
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
