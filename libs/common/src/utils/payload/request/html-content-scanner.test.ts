import { scanHtmlContent, getFlatHeadersList } from './html-content-scanner';

// Test HTML content with various header levels
const testHtmlContent = `
<div>
  <h1>Main Title</h1>
  <p>Some content here</p>
  <h2>Section 1</h2>
  <p>More content</p>
  <h3>Subsection 1.1</h3>
  <p>Detailed content</p>
  <h3>Subsection 1.2</h3>
  <p>More detailed content</p>
  <h2>Section 2</h2>
  <p>Another section content</p>
  <h3>Subsection 2.1</h3>
  <p>More subsection content</p>
  <h4>Subsubsection 2.1.1</h4>
  <p>Very detailed content</p>
</div>
`;

// Run the test
function runTest() {
  console.log('Testing HTML Content Scanner...');

  // Scan the HTML content
  const { modifiedContent, headers } = scanHtmlContent(testHtmlContent);

  // Check if IDs were added to headers
  console.log('\nChecking if IDs were added to headers:');
  const hasIds = modifiedContent.includes('id="header-');
  console.log(`IDs added to headers: ${hasIds ? 'Yes' : 'No'}`);

  // Print the hierarchical structure
  console.log('\nHierarchical Headers Structure:');
  console.log(JSON.stringify(headers, null, 2));

  // Get flat list of headers
  const flatHeaders = getFlatHeadersList(headers);
  console.log('\nFlat Headers List:');
  console.log(flatHeaders);

  // Verify the number of headers
  console.log('\nVerification:');
  console.log(`Total headers found: ${flatHeaders.length}`);
  console.log(`Expected headers: 7`);

  // Verify the hierarchy
  const h1Count = flatHeaders.filter((h) => h.level === 1).length;
  const h2Count = flatHeaders.filter((h) => h.level === 2).length;
  const h3Count = flatHeaders.filter((h) => h.level === 3).length;
  const h4Count = flatHeaders.filter((h) => h.level === 4).length;

  console.log(`H1 headers: ${h1Count} (Expected: 1)`);
  console.log(`H2 headers: ${h2Count} (Expected: 2)`);
  console.log(`H3 headers: ${h3Count} (Expected: 3)`);
  console.log(`H4 headers: ${h4Count} (Expected: 1)`);

  // Check if the modified content contains all the headers with IDs
  console.log('\nModified Content (first 200 chars):');
  console.log(modifiedContent.substring(0, 200) + '...');
}

// Run the test
runTest();

// Export the test function for potential use in other tests
export { runTest };
