// /**
//  * Utility functions for scanning HTML content:
//  * - Extract header tags to create an index/table of contents
//  * - Add ID attributes to header tags
//  * - Manage and distinguish multi-level indexes
//  */
// import { ApiProperty } from '@nestjs/swagger';

// export class HeaderItem {
//   @ApiProperty({
//     description: 'Unique identifier for the header',
//     example: 'header-section-1',
//   })
//   id: string;

//   @ApiProperty({
//     description: 'Text content of the header',
//     example: 'Section 1',
//   })
//   text: string;

//   @ApiProperty({
//     description: 'Level of the header (1-6)',
//     example: 1,
//   })
//   level: number;

//   @ApiProperty({
//     description: 'Children headers for nested structure',
//     type: [HeaderItem],
//     required: false,
//   })
//   children: HeaderItem[];
// }

// /**
//  * Scans HTML content to extract header tags, add IDs to them, and create a hierarchical index
//  * @param htmlContent The HTML content to scan
//  * @returns An object containing the modified HTML content and the extracted headers
//  */
// export function scanHtmlContent(htmlContent: string): {
//   modifiedContent: string;
//   headers: HeaderItem[];
// } {
//   if (!htmlContent) {
//     return { modifiedContent: '', headers: [] };
//   }

//   const headerRegex = /<h([1-6])(?:[^>]*)>([\s\S]*?)<\/h\1>/gi;
//   const headers: HeaderItem[] = [];
//   const headerMatches: Array<{
//     tag: string;
//     level: number;
//     content: string;
//     fullMatch: string;
//   }> = [];

//   // Extract all header tags
//   let match;
//   while ((match = headerRegex.exec(htmlContent)) !== null) {
//     const fullMatch = match[0];
//     const level = parseInt(match[1], 10);
//     const content = match[2].replace(/<[^>]*>/g, '').trim(); // Remove any HTML tags inside the header

//     headerMatches.push({
//       tag: `h${level}`,
//       level,
//       content,
//       fullMatch,
//     });
//   }

//   let modifiedContent = htmlContent;

//   // Process headers and add IDs
//   for (let i = 0; i < headerMatches.length; i++) {
//     const { tag, level, content, fullMatch } = headerMatches[i];

//     // Generate a unique ID based on the content
//     const id = generateHeaderId(content, i);

//     // Create a header item for the index
//     const headerItem: HeaderItem = {
//       id,
//       text: content,
//       level,
//       children: [],
//     };

//     // Replace the original header tag with one that includes an ID
//     const newHeader = fullMatch.replace(
//       new RegExp(`<${tag}(?:[^>]*)>`),
//       `<${tag} id="${id}">`,
//     );

//     modifiedContent = modifiedContent.replace(fullMatch, newHeader);

//     // Add the header to the hierarchical structure
//     addHeaderToHierarchy(headers, headerItem);
//   }

//   return { modifiedContent, headers };
// }

// /**
//  * Generates a unique ID for a header based on its content
//  * @param content The text content of the header
//  * @param index The index of the header in the document
//  * @returns A unique ID string
//  */
// function generateHeaderId(content: string, index: number): string {
//   // Convert content to lowercase, replace spaces with hyphens, and remove special characters
//   const baseId = content
//     .toLowerCase()
//     .replace(/\s+/g, '-')
//     .replace(/[^\w\-]/g, '')
//     .replace(/\-+/g, '-')
//     .substring(0, 50); // Limit length

//   return `header-${baseId}-${index}`;
// }

// /**
//  * Adds a header item to the hierarchical structure
//  * @param headers The current headers array
//  * @param headerItem The header item to add
//  */
// function addHeaderToHierarchy(
//   headers: HeaderItem[],
//   headerItem: HeaderItem,
// ): void {
//   if (headers.length === 0 || headerItem.level <= headers[0].level) {
//     // Add as a top-level item if it's the first header or has a level less than or equal to the first header
//     headers.push(headerItem);
//     return;
//   }

//   // Find the last header at each level
//   let currentLevel = headers;
//   let lastHeader = currentLevel[currentLevel.length - 1];

//   while (
//     lastHeader.children.length > 0 &&
//     lastHeader.children[lastHeader.children.length - 1].level < headerItem.level
//   ) {
//     currentLevel = lastHeader.children;
//     lastHeader = currentLevel[currentLevel.length - 1];
//   }

//   if (lastHeader.level < headerItem.level) {
//     // Add as a child of the last header
//     lastHeader.children.push(headerItem);
//   } else {
//     // Add as a sibling of the last header
//     currentLevel.push(headerItem);
//   }
// }

// /**
//  * Extracts a flat list of all headers from the hierarchical structure
//  * @param headers The hierarchical headers structure
//  * @returns A flat array of all headers
//  */
// export function getFlatHeadersList(headers: HeaderItem[]): Array<{
//   id: string;
//   text: string;
//   level: number;
// }> {
//   const result: Array<{ id: string; text: string; level: number }> = [];

//   function traverse(items: HeaderItem[], depth: number = 0) {
//     for (const item of items) {
//       result.push({
//         id: item.id,
//         text: item.text,
//         level: item.level,
//       });

//       if (item.children.length > 0) {
//         traverse(item.children, depth + 1);
//       }
//     }
//   }

//   traverse(headers);
//   return result;
// }
