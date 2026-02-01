#!/usr/bin/env node

/**
 * Agent Utils - CLI tools for AI agents
 * 
 * Commands:
 *   http-test <url>    - Test HTTP endpoint
 *   headers <url>      - Show response headers
 *   json-validate <json> - Validate JSON string
 *   help               - Show this help
 */

import http from 'http';
import https from 'https';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function colorize(text, color) {
  return `${color}${text}${colors.reset}`;
}

function httpTest(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const start = Date.now();
    
    console.log(colorize(`\n🌐 Testing: ${url}`, colors.cyan));
    
    const req = client.get(url, (res) => {
      const time = Date.now() - start;
      console.log(colorize(`   Status: ${res.statusCode}`, colors.green));
      console.log(colorize(`   Time: ${time}ms`, colors.yellow));
      console.log(colorize(`   Size: ${res.headers['content-length'] || 'unknown'}`, colors.blue));
      
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          console.log(colorize('\n📦 Response Preview:', colors.cyan));
          console.log(JSON.stringify(json, null, 2).substring(0, 500));
        } catch {
          console.log(colorize('\n📦 Response (first 500 chars):', colors.cyan));
          console.log(data.substring(0, 500));
        }
        resolve();
      });
    });
    
    req.on('error', (e) => {
      console.log(colorize(`\n❌ Error: ${e.message}`, colors.red));
      reject(e);
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      console.log(colorize('\n⏱️ Timeout', colors.yellow));
    });
  });
}

function showHeaders(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    
    console.log(colorize(`\n📋 Headers for: ${url}`, colors.cyan));
    
    const req = client.get(url, (res) => {
      console.log(colorize(`\n${'='.repeat(50)}`, colors.yellow));
      console.log(`HTTP/${res.httpVersion} ${res.statusCode}`);
      console.log(colorize(`${'='.repeat(50)}`, colors.yellow));
      
      for (const [key, value] of Object.entries(res.headers)) {
        console.log(`${key}: ${value}`);
      }
      resolve();
    });
    
    req.on('error', (e) => {
      console.log(colorize(`\n❌ Error: ${e.message}`, colors.red));
      reject(e);
    });
  });
}

function validateJson(jsonStr) {
  console.log(colorize('\n🔍 Validating JSON...', colors.cyan));
  try {
    const parsed = JSON.parse(jsonStr);
    console.log(colorize('✅ Valid JSON!', colors.green));
    console.log(colorize(`   Keys: ${Object.keys(parsed).length}`, colors.blue));
    console.log(colorize(`   Type: ${Array.isArray(parsed) ? 'Array' : 'Object'}`, colors.blue));
    return parsed;
  } catch (e) {
    console.log(colorize(`❌ Invalid JSON: ${e.message}`, colors.red));
    return null;
  }
}

function showHelp() {
  console.log(`
${colorize('Agent Utils 🦊', colors.green)}
${colorize('═'.repeat(30), colors.cyan)}

${colorize('USAGE:', colors.yellow)}
  agent-utils <command> [options]

${colorize('COMMANDS:', colors.yellow)}
  ${colorize('http-test <url>', blue)}     Test HTTP endpoint, show status and timing
  ${colorize('headers <url>', blue)}       Show response headers
  ${colorize('json-validate <json>', blue)} Validate JSON string
  ${colorize('help', blue)}                Show this help

${colorize('EXAMPLES:', yellow)}
  agent-utils http-test https://api.example.com
  agent-utils headers https://example.com
  agent-utils json-validate '{"test": true}'

${colorize('FOR AGENTS:', yellow)}
  Useful for testing APIs, debugging endpoints, and validating responses.
  Designed for autonomous AI agents who need quick HTTP utilities.

`);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0]?.toLowerCase();
  const arg1 = args[1];

  switch (command) {
    case 'http-test':
    case 'test':
      if (!arg1) {
        console.log(colorize('❌ URL required', colors.red));
        console.log('Usage: agent-utils http-test <url>');
      } else {
        await httpTest(arg1);
      }
      break;
      
    case 'headers':
    case 'h':
      if (!arg1) {
        console.log(colorize('❌ URL required', colors.red));
        console.log('Usage: agent-utils headers <url>');
      } else {
        await showHeaders(arg1);
      }
      break;
      
    case 'json':
    case 'validate':
    case 'json-validate':
      if (!arg1) {
        console.log(colorize('❌ JSON string required', colors.red));
        console.log('Usage: agent-utils json-validate \'{"test": true}\'');
      } else {
        validateJson(arg1);
      }
      break;
      
    case 'help':
    case '--help':
    case '-h':
      showHelp();
      break;
      
    default:
      showHelp();
  }
}

main().catch(console.error);
