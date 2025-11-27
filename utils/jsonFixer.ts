
/**
 * Attempts to parse a potentially incomplete JSON string by auto-closing 
 * open brackets, braces, and quotes.
 * 
 * Includes robustness for Markdown code blocks and preambles.
 */
export const parsePartialJson = <T>(jsonString: string): T | null => {
  if (!jsonString) return null;

  // 1. Locate the actual start of the JSON structure (skip "Here is your JSON:", "```json", etc.)
  const startMatch = jsonString.match(/[{\[]/);
  if (!startMatch) return null; // No JSON object/array start found

  const startIndex = startMatch.index!;
  let candidate = jsonString.substring(startIndex);

  // 2. Aggressively strip Markdown code block endings and text after the JSON
  // This looks for the LAST closing brace/bracket and assumes everything after is garbage/markdown
  const lastIndex = findLastClosingIndex(candidate);
  if (lastIndex !== -1) {
    candidate = candidate.substring(0, lastIndex + 1);
  }

  try {
    // 3. Try parsing as-is (Success case for complete, clean JSON)
    return JSON.parse(candidate);
  } catch (e) {
    // 4. If it fails, try to "fix" the string (Auto-close incomplete JSON)
    const fixedJson = fixJsonString(candidate);
    try {
      return JSON.parse(fixedJson);
    } catch (fixError) {
       // If standard fix fails, it might be due to a really complex nested structure or weird escaping.
       // As a fallback, try to parse purely what we successfully fixed so far.
       return null;
    }
  }
};

const findLastClosingIndex = (str: string): number => {
  let depth = 0;
  let lastZeroDepthIndex = -1;
  let inString = false;
  let isEscaped = false;

  // We scan to find the point where the structure technically "closes" (depth returns to 0)
  for (let i = 0; i < str.length; i++) {
    const char = str[i];

    if (isEscaped) {
      isEscaped = false;
      continue;
    }
    if (char === '\\') {
      isEscaped = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === '{' || char === '[') {
        depth++;
      } else if (char === '}' || char === ']') {
        depth--;
        if (depth === 0) {
          lastZeroDepthIndex = i;
        }
      }
    }
  }

  // If we found a clean closing point, use it. 
  // If depth never reached 0 (incomplete stream), we return -1 and rely on fixJsonString.
  return lastZeroDepthIndex;
};

const fixJsonString = (str: string): string => {
  // Trim whitespace
  let fixed = str.trim();
  
  let inString = false;
  let isEscaped = false;
  const stack: string[] = []; // Stack for { and [

  for (let i = 0; i < fixed.length; i++) {
    const char = fixed[i];

    if (isEscaped) {
      isEscaped = false;
      continue;
    }

    if (char === '\\') {
      isEscaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === '{') stack.push('}');
      else if (char === '[') stack.push(']');
      else if (char === '}' || char === ']') {
        // If we encounter a closing bracket, pop the expected match
        if (stack.length > 0) {
           const expected = stack[stack.length - 1];
           if (char === expected) stack.pop();
        }
      }
    }
  }

  // 1. Close Open String
  if (inString) {
    fixed += '"';
  }

  // 2. Remove trailing comma/colon if it exists before closing
  if (fixed.match(/,\s*$/)) {
    fixed = fixed.replace(/,\s*$/, '');
  }
  
  if (fixed.match(/:\s*$/)) {
    fixed += 'null'; 
  }

  // 3. Close Open Structures in reverse order
  while (stack.length > 0) {
    fixed += stack.pop();
  }

  return fixed;
};
