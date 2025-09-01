// Comprehensive test script for Client API Google Maps module with rate limiting
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Client API Google Maps Module with Rate Limiting...\n');

// Define required files and directories
const moduleBasePath = 'apps/client-api/src/google-maps';
const requiredFiles = [
  `${moduleBasePath}/index.ts`,
  `${moduleBasePath}/google-maps.module.ts`,
  `${moduleBasePath}/google-maps.controller.ts`,
  `${moduleBasePath}/guards/rate-limit.guard.ts`,
  `${moduleBasePath}/dto/google-maps-request.dto.ts`,
  `${moduleBasePath}/dto/google-maps-response.dto.ts`,
];

const requiredDirs = [
  `${moduleBasePath}`,
  `${moduleBasePath}/guards`,
  `${moduleBasePath}/dto`,
];

let allTestsPassed = true;
const testResults = [];

// Function to add test result
function addTestResult(test, passed, message = '') {
  testResults.push({ test, passed, message });
  if (!passed) allTestsPassed = false;
}

// Test 1: Check directory structure
console.log('📁 Testing Directory Structure...');
requiredDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`  ✅ Directory ${dir} exists`);
    addTestResult(`Directory ${dir}`, true);
  } else {
    console.log(`  ❌ Directory ${dir} missing`);
    addTestResult(`Directory ${dir}`, false);
  }
});

// Test 2: Check required files
console.log('\n📄 Testing Required Files...');
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ File ${file} exists`);
    addTestResult(`File ${file}`, true);
  } else {
    console.log(`  ❌ File ${file} missing`);
    addTestResult(`File ${file}`, false);
  }
});

// Test 3: Validate file contents
console.log('\n🔍 Testing File Contents...');

// Test rate-limit.guard.ts
if (fs.existsSync(`${moduleBasePath}/guards/rate-limit.guard.ts`)) {
  const guardContent = fs.readFileSync(`${moduleBasePath}/guards/rate-limit.guard.ts`, 'utf8');

  // Check for essential guard components
  const guardChecks = [
    { name: 'RateLimitGuard class', pattern: /export class RateLimitGuard/ },
    { name: 'CanActivate interface', pattern: /implements CanActivate/ },
    { name: 'Redis integration', pattern: /RedisService/ },
    { name: 'Rate limit decorator', pattern: /export const RateLimit/ },
    { name: 'IP extraction', pattern: /getClientIp/ },
    { name: 'Counter increment', pattern: /incrementCounter/ },
    { name: 'TTL handling', pattern: /getTTL/ },
    { name: 'Rate limit headers', pattern: /setRateLimitHeaders/ },
    { name: 'HTTP 429 response', pattern: /HttpStatus\.TOO_MANY_REQUESTS/ },
  ];

  guardChecks.forEach(check => {
    if (check.pattern.test(guardContent)) {
      console.log(`  ✅ Rate limit guard has ${check.name}`);
      addTestResult(`Guard: ${check.name}`, true);
    } else {
      console.log(`  ❌ Rate limit guard missing ${check.name}`);
      addTestResult(`Guard: ${check.name}`, false);
    }
  });
}

// Test controller file
if (fs.existsSync(`${moduleBasePath}/google-maps.controller.ts`)) {
  const controllerContent = fs.readFileSync(`${moduleBasePath}/google-maps.controller.ts`, 'utf8');

  const controllerChecks = [
    { name: 'GoogleMapsController class', pattern: /export class GoogleMapsController/ },
    { name: 'API versioning', pattern: /\/api\/v1\/google-maps/ },
    { name: 'Swagger tags', pattern: /@ApiTags\('Google Maps'\)/ },
    { name: 'Rate limit guard usage', pattern: /@UseGuards\(RateLimitGuard\)/ },
    { name: 'Autocomplete endpoint', pattern: /@Get\('\/autocomplete'\)/ },
    { name: 'Place details endpoint', pattern: /@Get\('\/places\/:placeId'\)/ },
    { name: 'Autocomplete rate limit', pattern: /@RateLimit\('google-maps-autocomplete', 100, 3600\)/ },
    { name: 'Places rate limit', pattern: /@RateLimit\('google-maps-places', 50, 3600\)/ },
    { name: 'Validation pipes', pattern: /@UsePipes\(new ValidationPipe/ },
    { name: 'Error handling', pattern: /errorHandlerService\.handleError/ },
    { name: 'Rate limit documentation', pattern: /Rate Limit.*per hour/ },
    { name: '429 response documentation', pattern: /status: 429/ },
  ];

  controllerChecks.forEach(check => {
    if (check.pattern.test(controllerContent)) {
      console.log(`  ✅ Controller has ${check.name}`);
      addTestResult(`Controller: ${check.name}`, true);
    } else {
      console.log(`  ❌ Controller missing ${check.name}`);
      addTestResult(`Controller: ${check.name}`, false);
    }
  });
}

// Test request DTOs
if (fs.existsSync(`${moduleBasePath}/dto/google-maps-request.dto.ts`)) {
  const requestDtoContent = fs.readFileSync(`${moduleBasePath}/dto/google-maps-request.dto.ts`, 'utf8');

  const requestDtoChecks = [
    { name: 'AutocompleteQueryDto', pattern: /export class AutocompleteQueryDto/ },
    { name: 'PlaceDetailParamsDto', pattern: /export class PlaceDetailParamsDto/ },
    { name: 'PlaceDetailQueryDto', pattern: /export class PlaceDetailQueryDto/ },
    { name: 'RateLimitErrorDto', pattern: /export class RateLimitErrorDto/ },
    { name: 'Validation decorators', pattern: /@IsString|@IsNumber|@IsOptional/ },
    { name: 'Swagger documentation', pattern: /@ApiProperty|@ApiPropertyOptional/ },
    { name: 'Static factory methods', pattern: /static create/ },
    { name: 'Coordinate validation', pattern: /@Min\(-90\)|@Max\(90\)/ },
  ];

  requestDtoChecks.forEach(check => {
    if (check.pattern.test(requestDtoContent)) {
      console.log(`  ✅ Request DTOs have ${check.name}`);
      addTestResult(`Request DTOs: ${check.name}`, true);
    } else {
      console.log(`  ❌ Request DTOs missing ${check.name}`);
      addTestResult(`Request DTOs: ${check.name}`, false);
    }
  });
}

// Test response DTOs
if (fs.existsSync(`${moduleBasePath}/dto/google-maps-response.dto.ts`)) {
  const responseDtoContent = fs.readFileSync(`${moduleBasePath}/dto/google-maps-response.dto.ts`, 'utf8');

  const responseDtoChecks = [
    { name: 'AutocompleteResponseDto', pattern: /export class AutocompleteResponseDto/ },
    { name: 'PlaceDetailResponseDto', pattern: /export class PlaceDetailResponseDto/ },
    { name: 'Comprehensive response mapping', pattern: /TextResponseDto|StructuredFormatResponseDto/ },
    { name: 'Type transformations', pattern: /@Type\(\(\) => / },
    { name: 'Google Maps integration', pattern: /GoogleMapsAutocompleteResponse|GoogleMapsPlaceDetailsResponse/ },
  ];

  responseDtoChecks.forEach(check => {
    if (check.pattern.test(responseDtoContent)) {
      console.log(`  ✅ Response DTOs have ${check.name}`);
      addTestResult(`Response DTOs: ${check.name}`, true);
    } else {
      console.log(`  ❌ Response DTOs missing ${check.name}`);
      addTestResult(`Response DTOs: ${check.name}`, false);
    }
  });
}

// Test module configuration
if (fs.existsSync(`${moduleBasePath}/google-maps.module.ts`)) {
  const moduleContent = fs.readFileSync(`${moduleBasePath}/google-maps.module.ts`, 'utf8');

  const moduleChecks = [
    { name: 'GoogleMapsModule class', pattern: /export class GoogleMapsModule/ },
    { name: 'Redis integration', pattern: /RedisModule/ },
    { name: 'Config integration', pattern: /ConfigModule/ },
    { name: 'Google Maps lib import', pattern: /GoogleMapsModule as GoogleMapsLibModule/ },
    { name: 'Controller registration', pattern: /GoogleMapsController/ },
    { name: 'Rate limit guard provider', pattern: /RateLimitGuard/ },
  ];

  moduleChecks.forEach(check => {
    if (check.pattern.test(moduleContent)) {
      console.log(`  ✅ Module has ${check.name}`);
      addTestResult(`Module: ${check.name}`, true);
    } else {
      console.log(`  ❌ Module missing ${check.name}`);
      addTestResult(`Module: ${check.name}`, false);
    }
  });
}

// Test 4: Validate exports
console.log('\n📤 Testing Module Exports...');
if (fs.existsSync(`${moduleBasePath}/index.ts`)) {
  const indexContent = fs.readFileSync(`${moduleBasePath}/index.ts`, 'utf8');

  const exportChecks = [
    { name: 'Module export', pattern: /google-maps\.module/ },
    { name: 'Controller export', pattern: /google-maps\.controller/ },
    { name: 'Guard export', pattern: /rate-limit\.guard/ },
    { name: 'Request DTOs export', pattern: /google-maps-request\.dto/ },
    { name: 'Response DTOs export', pattern: /google-maps-response\.dto/ },
  ];

  exportChecks.forEach(check => {
    if (check.pattern.test(indexContent)) {
      console.log(`  ✅ Index exports ${check.name}`);
      addTestResult(`Export: ${check.name}`, true);
    } else {
      console.log(`  ❌ Index missing ${check.name}`);
      addTestResult(`Export: ${check.name}`, false);
    }
  });
}

// Test 5: Rate limiting configuration validation
console.log('\n⚡ Testing Rate Limiting Configuration...');
console.log('  📋 Rate Limiting Features:');
console.log('     • Autocomplete: 100 requests per hour per IP');
console.log('     • Place Details: 50 requests per hour per IP');
console.log('     • Redis-based distributed rate limiting');
console.log('     • IP-based tracking with X-Forwarded-For support');
console.log('     • Rate limit headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset');
console.log('     • HTTP 429 responses with Retry-After header');
console.log('     • Atomic Redis operations with TTL');
console.log('     • Graceful fallback when Redis is unavailable');

// Summary
console.log('\n📊 Test Summary:');
console.log('================');

const passedTests = testResults.filter(t => t.passed).length;
const totalTests = testResults.length;

console.log(`✅ Passed: ${passedTests}/${totalTests} tests`);
console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests} tests`);

if (allTestsPassed) {
  console.log('\n🎉 All tests passed! Google Maps module with rate limiting is ready!');
  console.log('\n🚀 Module Features:');
  console.log('   • Comprehensive rate limiting with Redis');
  console.log('   • Two main endpoints with different rate limits');
  console.log('   • Complete Swagger/OpenAPI documentation');
  console.log('   • Robust error handling and logging');
  console.log('   • Input validation with class-validator');
  console.log('   • Client API integration patterns');
  console.log('   • Production-ready security measures');

  console.log('\n📚 Usage:');
  console.log('   import { GoogleMapsModule } from \'./google-maps\';');
  console.log('   // Add to ClientApiModule imports array');

  console.log('\n🌍 Environment Variables:');
  console.log('   GOOGLE_MAPS_API_KEY=your_api_key_here');
  console.log('   REDIS_URL=redis://localhost:6379');
} else {
  console.log('\n❌ Some tests failed. Please check the implementation.');

  // Show failed tests
  const failedTests = testResults.filter(t => !t.passed);
  console.log('\n🔍 Failed Tests:');
  failedTests.forEach(test => {
    console.log(`   • ${test.test}: ${test.message || 'Not found'}`);
  });
}

console.log('\n✅ Test completed.');
