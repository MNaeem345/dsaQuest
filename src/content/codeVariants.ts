import type { LanguageId } from './languages';

/**
 * The challenges in curriculum.ts are written in JavaScript.
 * For any challenge that shows code, this file swaps in the same challenge for
 * the other languages. Only the fields listed here change; the rest stay the same.
 * Challenges that show no code (concept questions) need no entry.
 */
export type ChallengeOverride = Partial<{
  prompt: string;
  explain: string;
  hint: string;
  code: string;
  options: string[];
  answer: number | string;
  lines: string[];
}>;

type Variants = Partial<Record<Exclude<LanguageId, 'javascript'>, ChallengeOverride>>;

const SLOW_FRONT_OPTIONS = [
  'Every other item moves over one slot',
  'It sorts the items first',
  'It copies everything twice',
  'It is never slow',
];

export const CODE_VARIANTS: Record<string, Variants> = {
  // ---------------- Arrays ----------------
  'arr-2-3': {
    python: {
      code: 'total = 0\nfor i in range(___(arr)):\n    total += arr[i]',
      options: ['len', 'size', 'count', 'length'],
      answer: 'len',
      explain: 'Python’s built-in len() tells you how many items a list holds.',
    },
    java: {
      code: 'int total = 0;\nfor (int i = 0; i < arr.___; i++) {\n    total += arr[i];\n}',
      options: ['length', 'size()', 'count', 'length()'],
      answer: 'length',
      explain: 'Java arrays have a length field with no parentheses. An ArrayList uses size() instead.',
    },
    cpp: {
      code: 'int total = 0;\nfor (size_t i = 0; i < arr.___; i++) {\n    total += arr[i];\n}',
      options: ['size()', 'length', 'count()', 'len()'],
      answer: 'size()',
      explain: 'A std::vector reports how many items it holds with .size().',
    },
    csharp: {
      code: 'int total = 0;\nfor (int i = 0; i < arr.___; i++) {\n    total += arr[i];\n}',
      options: ['Length', 'Count', 'Size', 'length'],
      answer: 'Length',
      explain: 'C# arrays use .Length. A List<T> uses .Count instead.',
    },
  },
  'arr-3-1': {
    python: {
      lines: ['best = arr[0]', 'for x in arr[1:]:', '    if x > best:', '        best = x', 'return best'],
    },
    java: {
      lines: [
        'int max = arr[0];',
        'for (int i = 1; i < arr.length; i++) {',
        '    if (arr[i] > max) max = arr[i];',
        '}',
        'return max;',
      ],
    },
    cpp: {
      lines: [
        'int mx = arr[0];',
        'for (size_t i = 1; i < arr.size(); i++) {',
        '    if (arr[i] > mx) mx = arr[i];',
        '}',
        'return mx;',
      ],
    },
    csharp: {
      lines: [
        'int max = arr[0];',
        'for (int i = 1; i < arr.Length; i++) {',
        '    if (arr[i] > max) max = arr[i];',
        '}',
        'return max;',
      ],
    },
  },
  'arr-3-2': {
    python: {
      prompt: 'This loop uses range(len(arr) + 1). What goes wrong?',
      code: 'for i in range(len(arr) + 1):\n    print(arr[i])',
      explain: 'The last valid index is len(arr) - 1, so arr[len(arr)] raises an IndexError.',
    },
    java: {
      code: 'for (int i = 0; i <= arr.length; i++) {\n    System.out.println(arr[i]);\n}',
      explain: 'The last valid index is length - 1, so arr[arr.length] throws ArrayIndexOutOfBoundsException.',
    },
    cpp: {
      prompt: 'A loop uses i <= arr.size(). What goes wrong?',
      code: 'for (size_t i = 0; i <= arr.size(); i++) {\n    std::cout << arr[i];\n}',
      explain: 'arr[arr.size()] reads memory past the end. That is undefined behavior: it may crash or print garbage.',
    },
    csharp: {
      prompt: 'A loop uses i <= arr.Length. What goes wrong?',
      code: 'for (int i = 0; i <= arr.Length; i++) {\n    Console.WriteLine(arr[i]);\n}',
      explain: 'The last valid index is Length - 1, so arr[arr.Length] throws IndexOutOfRangeException.',
    },
  },

  // ---------------- Stacks ----------------
  'stk-1-2': {
    python: {
      code: 'stack.append(1)\nstack.append(2)\nstack.append(3)\nstack.pop()',
      options: ['1', '2', '3', 'None'],
    },
    java: {
      code: 'stack.push(1);\nstack.push(2);\nstack.push(3);\nstack.pop();',
      options: ['1', '2', '3', 'null'],
    },
    cpp: {
      prompt: 'What does this print?',
      code: 's.push(1);\ns.push(2);\ns.push(3);\nstd::cout << s.top();',
      options: ['1', '2', '3', 'Nothing'],
      explain: '3 was pushed last, so it is on top. In C++, top() reads it and pop() removes it without returning it.',
    },
    csharp: {
      code: 'stack.Push(1);\nstack.Push(2);\nstack.Push(3);\nstack.Pop();',
      options: ['1', '2', '3', 'An exception'],
    },
  },
  'stk-2-1': {
    python: {
      code: 'stack.___(item)  # add to the top',
      options: ['append', 'push', 'add', 'insert'],
      answer: 'append',
      explain: 'Python lists use append() to add to the end, which we treat as the top.',
    },
    java: {
      code: 'Deque<Integer> stack = new ArrayDeque<>();\nstack.___(item);',
      options: ['push', 'add', 'poll', 'pop'],
      answer: 'push',
      explain: 'On a Deque, push() adds to the end that pop() takes from. add() would put it at the other end.',
    },
    cpp: {
      code: 'std::stack<int> s;\ns.___(item);',
      options: ['push', 'push_back', 'insert', 'pop'],
      answer: 'push',
      explain: 'std::stack adds to the top with push(). It has no push_back.',
    },
    csharp: {
      code: 'var stack = new Stack<int>();\nstack.___(item);',
      options: ['Push', 'Add', 'Enqueue', 'Pop'],
      answer: 'Push',
      explain: 'Stack<T>.Push() adds to the top.',
    },
  },
  'stk-2-3': {
    python: {
      lines: ['stack = []', 'for ch in word:', '    stack.append(ch)', "out = ''", 'while stack:', '    out += stack.pop()', 'return out'],
    },
    java: {
      lines: [
        'Deque<Character> stack = new ArrayDeque<>();',
        'for (char ch : word.toCharArray()) stack.push(ch);',
        'StringBuilder out = new StringBuilder();',
        'while (!stack.isEmpty()) out.append(stack.pop());',
        'return out.toString();',
      ],
    },
    cpp: {
      lines: [
        'std::stack<char> s;',
        'for (char ch : word) s.push(ch);',
        'std::string out;',
        'while (!s.empty()) { out += s.top(); s.pop(); }',
        'return out;',
      ],
    },
    csharp: {
      lines: [
        'var stack = new Stack<char>();',
        'foreach (char ch in word) stack.Push(ch);',
        'var result = new StringBuilder();',
        'while (stack.Count > 0) result.Append(stack.Pop());',
        'return result.ToString();',
      ],
    },
  },
  'stk-3-3': {
    python: { code: 'return len(stack) == ___', options: ['0', '1', '-1', 'None'], answer: '0' },
    java: { code: 'return stack.size() == ___;', options: ['0', '1', '-1', 'null'], answer: '0' },
    cpp: { code: 'return s.size() == ___;', options: ['0', '1', '-1', 'nullptr'], answer: '0' },
    csharp: { code: 'return stack.Count == ___;', options: ['0', '1', '-1', 'null'], answer: '0' },
  },

  // ---------------- Queues ----------------
  'que-2-1': {
    python: {
      prompt: 'Remove the person at the front of the queue.',
      code: 'from collections import deque\nqueue = deque(["Ana", "Ben"])\nnext_up = queue.___()',
      options: ['popleft', 'pop', 'append', 'remove'],
      answer: 'popleft',
      explain: 'deque.popleft() removes from the front in O(1). Plain pop() takes from the back.',
    },
    java: {
      prompt: 'Remove the person at the front of the queue.',
      code: 'Queue<String> queue = new ArrayDeque<>();\nString next = queue.___();',
      options: ['poll', 'push', 'add', 'peek'],
      answer: 'poll',
      explain: 'poll() removes and returns the front (or null if empty). peek() only looks.',
    },
    cpp: {
      prompt: 'Read the front of the queue, then remove it.',
      code: 'std::string next = q.front();\nq.___();',
      options: ['pop', 'pop_front', 'push', 'back'],
      answer: 'pop',
      explain: 'std::queue reads the front with front() and removes it with pop().',
    },
    csharp: {
      prompt: 'Remove the person at the front of the queue.',
      code: 'var queue = new Queue<string>();\nstring next = queue.___();',
      options: ['Dequeue', 'Pop', 'Enqueue', 'Peek'],
      answer: 'Dequeue',
      explain: 'Queue<T>.Dequeue() removes and returns the front. Peek() only looks.',
    },
  },
  'que-2-2': {
    python: {
      prompt: 'Why is list.pop(0) slow on a huge Python list?',
      options: SLOW_FRONT_OPTIONS,
      explain: 'Removing index 0 shifts n-1 items: O(n). collections.deque.popleft() is O(1).',
    },
    java: {
      prompt: 'Why is list.remove(0) slow on a huge ArrayList?',
      options: SLOW_FRONT_OPTIONS,
      explain: 'Removing index 0 shifts n-1 items: O(n). ArrayDeque.poll() is O(1).',
    },
    cpp: {
      prompt: 'Why is v.erase(v.begin()) slow on a huge vector?',
      options: SLOW_FRONT_OPTIONS,
      explain: 'Erasing the first item shifts n-1 items: O(n). std::queue removes the front in O(1).',
    },
    csharp: {
      prompt: 'Why is list.RemoveAt(0) slow on a huge List<T>?',
      options: SLOW_FRONT_OPTIONS,
      explain: 'Removing index 0 shifts n-1 items: O(n). Queue<T>.Dequeue() is O(1).',
    },
  },
  'que-2-3': {
    python: {
      lines: [
        'from collections import deque',
        'queue = deque(["doc1", "doc2"])',
        'queue.append("doc3")',
        'while queue:',
        '    job = queue.popleft()',
        '    print_job(job)',
      ],
      explain: 'append() adds to the back and popleft() takes from the front, so jobs print oldest first.',
    },
    java: {
      lines: [
        'Queue<String> queue = new ArrayDeque<>(List.of("doc1", "doc2"));',
        'queue.add("doc3");',
        'while (!queue.isEmpty()) {',
        '    String job = queue.poll();',
        '    print(job);',
        '}',
      ],
      explain: 'add() puts jobs at the back and poll() takes from the front, so they print oldest first.',
    },
    cpp: {
      lines: [
        'std::queue<std::string> q;',
        'q.push("doc1");',
        'q.push("doc2");',
        'while (!q.empty()) {',
        '    print(q.front());',
        '    q.pop();',
        '}',
      ],
      explain: 'Read the front, then pop it. Doing it the other way round would skip a job.',
    },
    csharp: {
      lines: [
        'var queue = new Queue<string>();',
        'queue.Enqueue("doc1");',
        'queue.Enqueue("doc2");',
        'while (queue.Count > 0) {',
        '    string job = queue.Dequeue();',
        '    Print(job);',
        '}',
      ],
      explain: 'Enqueue adds to the back and Dequeue takes from the front, so jobs print oldest first.',
    },
  },

  // ---------------- Binary search ----------------
  'bs-2-1': {
    python: { code: 'if arr[mid] < target:\n    low = ___' },
  },
  'bs-3-1': {
    python: {
      lines: [
        'low, high = 0, len(arr) - 1',
        'while low <= high:',
        '    mid = (low + high) // 2',
        '    if arr[mid] == target:',
        '        return mid',
        '    if arr[mid] < target:',
        '        low = mid + 1',
        '    else:',
        '        high = mid - 1',
        'return -1',
      ],
    },
    java: {
      lines: [
        'int low = 0, high = arr.length - 1;',
        'while (low <= high) {',
        '    int mid = low + (high - low) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    if (arr[mid] < target) low = mid + 1;',
        '    else high = mid - 1;',
        '}',
        'return -1;',
      ],
    },
    cpp: {
      lines: [
        'int low = 0, high = (int)arr.size() - 1;',
        'while (low <= high) {',
        '    int mid = low + (high - low) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    if (arr[mid] < target) low = mid + 1;',
        '    else high = mid - 1;',
        '}',
        'return -1;',
      ],
    },
    csharp: {
      lines: [
        'int low = 0, high = arr.Length - 1;',
        'while (low <= high) {',
        '    int mid = low + (high - low) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    if (arr[mid] < target) low = mid + 1;',
        '    else high = mid - 1;',
        '}',
        'return -1;',
      ],
    },
  },
  'bs-3-2': {
    python: { code: 'while low < high:\n    ...' },
  },
};