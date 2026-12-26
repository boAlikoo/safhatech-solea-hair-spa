import { readConfig, assetExists } from './validate.js';
import { validateConfig } from '../src/utils/config.js';

try {
  const issues = validateConfig(readConfig(), assetExists);
  if (issues.length) throw new Error(issues.join('\n'));
  console.log('Configuration and local assets passed validation.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
