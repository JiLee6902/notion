# Request Utilities

This directory contains utility functions for handling request payloads.

## HTML Content Scanner

The HTML Content Scanner provides functionality to scan HTML content, extract header tags, add IDs to them, and create a hierarchical index/table of contents.

### Features

- Extract header tags (h1-h6) from HTML content
- Add ID attributes to header tags
- Create a hierarchical index/table of contents based on the headers
- Support for multi-level indexing

### Usage

```typescript
import { scanHtmlContent, getFlatHeadersList } from '@watch/common/utils/payload/request';

// Example HTML content
const htmlContent = `
<div>
  <h1>Main Title</h1>
  <p>Some content here</p>
  <h2>Section 1</h2>
  <p>More content</p>
  <h3>Subsection 1.1</h3>
  <p>Detailed content</p>
</div>
`;

// Scan the HTML content
const { modifiedContent, headers } = scanHtmlContent(htmlContent);

// The modifiedContent now contains the HTML with IDs added to header tags
console.log(modifiedContent);

// The headers variable contains a hierarchical structure of headers
console.log(headers);

// You can also get a flat list of headers
const flatHeaders = getFlatHeadersList(headers);
console.log(flatHeaders);
```

### API Reference

#### `scanHtmlContent(htmlContent: string)`

Scans HTML content to extract header tags, add IDs to them, and create a hierarchical index.

**Parameters:**
- `htmlContent` (string): The HTML content to scan

**Returns:**
- An object containing:
  - `modifiedContent` (string): The modified HTML content with IDs added to header tags
  - `headers` (HeaderItem[]): A hierarchical structure of headers

#### `getFlatHeadersList(headers: HeaderItem[])`

Extracts a flat list of all headers from the hierarchical structure.

**Parameters:**
- `headers` (HeaderItem[]): The hierarchical headers structure

**Returns:**
- An array of header items with the following properties:
  - `id` (string): The ID of the header
  - `text` (string): The text content of the header
  - `level` (number): The level of the header (1-6)

### Types

```typescript
interface HeaderItem {
  id: string;      // The ID of the header
  text: string;    // The text content of the header
  level: number;   // The level of the header (1-6)
  children: HeaderItem[]; // Child headers
}
```

## Other Utilities

- `RequestPaging`: Utility for handling pagination parameters
- `RequestTimeRange`: Utility for handling date range parameters
- `Multiple Language Request`: Utilities for handling multi-language content
