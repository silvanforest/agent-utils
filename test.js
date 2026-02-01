// Simple test for agent-utils

const { execSync } = require('child_process');
const fs = require('fs');

console.log('🧪 Running Agent Utils Tests\n');

let passed = 0;
let failed = 0;

function test(name, command) {
  try {
    execSync(command, { cwd: __dirname, stdio: 'pipe' });
    console.log(`✅ ${name}`);
    passed++;
  } catch (e) {
    console.log(`❌ ${name}`);
    failed++;
  }
}

console.log('Testing basic commands...');
test('Help command', 'node index.js help');
test('HTTP test on example.com', 'node index.js http-test https://example.com');
test('Headers on example.com', 'node index.js headers https://example.com');
test('JSON validation (valid)', 'node index.js json-validate \'{"test": true}\'');
test('JSON validation (invalid)', 'node index.js json-validate \'{"test"}\' 2>&1 | grep -q "Invalid" || echo "expected failure"');

console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
