import { ChallengeProblem } from '../types';

export const CODING_CHALLENGES: ChallengeProblem[] = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Arrays',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

**Example:**
\`\`\`python
Input: nums = [2, 7, 11, 15], target = 9
Output: [0, 1] (because nums[0] + nums[1] == 9)
\`\`\``,
    starterCode: `def two_sum(nums: list[int], target: int) -> list[int]:
    # Write your O(n) solution here
    seen = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in seen:
            return [seen[diff], i]
        seen[n] = i
    return []

# Test runner
print("Testing Two Sum:")
print("Result 1:", two_sum([2, 7, 11, 15], 9), "Expected: [0, 1]")
print("Result 2:", two_sum([3, 2, 4], 6), "Expected: [1, 2]")
`,
    testCases: [
      { input: 'two_sum([2,7,11,15], 9)', expected: '[0, 1]' },
      { input: 'two_sum([3,2,4], 6)', expected: '[1, 2]' },
      { input: 'two_sum([3,3], 6)', expected: '[0, 1]' },
    ],
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    category: 'Data Structures',
    description: `Given a string \`s\` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

Open brackets must be closed by the same type of brackets in the correct order.`,
    starterCode: `def is_valid_parentheses(s: str) -> bool:
    stack = []
    mapping = {")": "(", "}": "{", "]": "["}
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack

print("Testing Valid Parentheses:")
print("()[]{} ->", is_valid_parentheses("()[]{}"), "(Expected: True)")
print("(]     ->", is_valid_parentheses("(]"), "(Expected: False)")
`,
    testCases: [
      { input: 'is_valid_parentheses("()")', expected: 'True' },
      { input: 'is_valid_parentheses("()[]{}")', expected: 'True' },
      { input: 'is_valid_parentheses("(]")', expected: 'False' },
    ],
  },
  {
    id: 'reverse-string',
    title: 'Reverse String In-Place',
    difficulty: 'Easy',
    category: 'Strings',
    description: `Write a function that reverses a string. The input string is given as an array of characters. You must do this by modifying the input array in-place with O(1) extra memory.`,
    starterCode: `def reverse_string(s: list[str]) -> list[str]:
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1
    return s

chars = ["h","e","l","l","o"]
print("Reversed:", reverse_string(chars), "Expected: ['o','l','l','e','h']")
`,
    testCases: [
      { input: 'reverse_string(["h","e","l","l","o"])', expected: "['o', 'l', 'l', 'e', 'h']" },
      { input: 'reverse_string(["H","a","n","n","a","h"])', expected: "['h', 'a', 'n', 'n', 'a', 'H']" },
    ],
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    category: 'Algorithms',
    description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search \`target\` in \`nums\`. If target exists, return its index. Otherwise, return -1 in O(log n) runtime complexity.`,
    starterCode: `def binary_search(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

print("Search for 9 in [-1,0,3,5,9,12]:", binary_search([-1,0,3,5,9,12], 9), "Expected: 4")
print("Search for 2 in [-1,0,3,5,9,12]:", binary_search([-1,0,3,5,9,12], 2), "Expected: -1")
`,
    testCases: [
      { input: 'binary_search([-1,0,3,5,9,12], 9)', expected: '4' },
      { input: 'binary_search([-1,0,3,5,9,12], 2)', expected: '-1' },
    ],
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs (Dynamic Programming)',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    description: `You are climbing a staircase. It takes \`n\` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    starterCode: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    first, second = 1, 2
    for _ in range(3, n + 1):
        first, second = second, first + second
    return second

print("Ways for n=4:", climb_stairs(4), "Expected: 5")
print("Ways for n=5:", climb_stairs(5), "Expected: 8")
`,
    testCases: [
      { input: 'climb_stairs(2)', expected: '2' },
      { input: 'climb_stairs(3)', expected: '3' },
      { input: 'climb_stairs(5)', expected: '8' },
    ],
  },
];
