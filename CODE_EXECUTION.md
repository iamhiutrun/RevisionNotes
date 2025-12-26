# Code Execution - Backend Integration Guide

The application includes client-side JavaScript execution. To support other languages like Python, Java, C++, etc., you'll need to integrate a code execution API.

## Recommended Solutions

### 1. **Judge0 API** (Recommended)
- **URL**: https://judge0.com/
- **Free Tier**: Yes (with limits)
- **Languages**: 60+ languages
- **Features**: Execution, compilation, security sandbox

#### Quick Integration:

```typescript
const executeCode = async (code: string, language: string) => {
  const languageIds: { [key: string]: number } = {
    'JavaScript': 63,
    'Python': 71,
    'Java': 62,
    'C++': 54,
    'Go': 60,
    'Ruby': 72
  };

  const response = await fetch('https://judge0-ce.p.rapidapi.com/submissions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-RapidAPI-Key': 'YOUR_API_KEY',
      'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
    },
    body: JSON.stringify({
      source_code: code,
      language_id: languageIds[language],
      stdin: ''
    })
  });

  const { token } = await response.json();
  
  // Poll for results
  const result = await fetch(
    `https://judge0-ce.p.rapidapi.com/submissions/${token}`,
    {
      headers: {
        'X-RapidAPI-Key': 'YOUR_API_KEY',
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      }
    }
  );
  
  return await result.json();
};
```

### 2. **Piston API** (Open Source)
- **URL**: https://github.com/engineer-man/piston
- **Self-Hosted**: Yes
- **Free**: Yes
- **Languages**: 50+ languages

#### Example:

```typescript
const executeCode = async (code: string, language: string) => {
  const response = await fetch('https://emkc.org/api/v2/piston/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: language.toLowerCase(),
      version: '*',
      files: [{ content: code }]
    })
  });

  return await response.json();
};
```

### 3. **Pyodide** (Python in Browser)
For Python-only execution without a backend:

```bash
npm install pyodide
```

```typescript
import { loadPyodide } from 'pyodide';

const runPython = async (code: string) => {
  const pyodide = await loadPyodide();
  try {
    const result = await pyodide.runPythonAsync(code);
    return String(result);
  } catch (error) {
    return `Error: ${error}`;
  }
};
```

## Update CodeEditorWithRunner Component

Replace the `handleRunCode` function in `/src/components/CodeEditorWithRunner.tsx`:

```typescript
const handleRunCode = async () => {
  setIsRunning(true);
  setShowOutput(true);
  setOutput('Running code...');

  try {
    if (language.toLowerCase() === 'javascript') {
      // Client-side execution (current implementation)
      // ... existing code
    } else {
      // Backend execution via Judge0/Piston
      const result = await executeWithBackend(code, language);
      setOutput(result.stdout || result.output || 'No output');
    }
  } catch (error: any) {
    setOutput(`Execution Error: ${error.message}`);
  } finally {
    setIsRunning(false);
  }
};

const executeWithBackend = async (code: string, lang: string) => {
  // Integrate Judge0 or Piston API here
  // See examples above
};
```

## Security Considerations

⚠️ **Important**: Client-side JavaScript execution using `eval()` should only be used for:
- Demo purposes
- Trusted content
- Sandboxed environments

For production:
1. Always use backend execution APIs
2. Implement rate limiting
3. Add timeout mechanisms
4. Validate and sanitize code
5. Use containerized execution environments

## Environment Variables

Create a `.env` file:

```env
VITE_JUDGE0_API_KEY=your_api_key_here
VITE_JUDGE0_HOST=judge0-ce.p.rapidapi.com
# or
VITE_PISTON_API_URL=https://emkc.org/api/v2/piston
```

Access in code:

```typescript
const API_KEY = import.meta.env.VITE_JUDGE0_API_KEY;
```

## Testing Different Languages

Once integrated, you can test:

### Python
```python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print(fibonacci(10))
```

### Java
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}
```

### C++
```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello from C++!" << endl;
    return 0;
}
```
