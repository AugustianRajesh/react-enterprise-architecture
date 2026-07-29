/**
 * Prettier Configuration
 *
 * Consistent code formatting across the entire project.
 * Standard: 2 spaces, single quotes, trailing commas
 */
export default {
  // Line width
  printWidth: 100,

  // Indentation
  tabWidth: 2,
  useTabs: false,

  // Semicolons
  semi: true,

  // Quotes
  singleQuote: true,
  jsxSingleQuote: false,

  // Trailing commas
  trailingComma: 'es5',

  // Spaces
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: 'always',

  // JSX
  jsxBracketSameLine: false,

  // Prose wrapping
  proseWrap: 'preserve',

  // HTML whitespace sensitivity
  htmlWhitespaceSensitivity: 'css',

  // End of line
  endOfLine: 'lf',

  // Overrides for specific file types
  overrides: [
    {
      files: '*.json',
      options: {
        parser: 'json',
      },
    },
    {
      files: '*.md',
      options: {
        parser: 'markdown',
        proseWrap: 'always',
      },
    },
    {
      files: ['*.css', '*.scss'],
      options: {
        parser: 'scss',
      },
    },
  ],
};
