/**
 * Commitlint Configuration
 *
 * Enforces conventional commit messages:
 * feat: new feature
 * fix: bug fix
 * refactor: code refactoring
 * test: testing
 * docs: documentation
 * style: formatting
 * build: build system
 * ci: CI/CD
 * chore: maintenance
 * perf: performance
 *
 * Format: <type>(<scope>): <subject>
 * Example: feat(auth): add login functionality
 */
export default {
  extends: ['@commitlint/config-conventional'],

  rules: {
    // Type rules
    'type-enum': [
      'error',
      'always',
      [
        'feat',
        'fix',
        'refactor',
        'perf',
        'test',
        'docs',
        'style',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    'type-case': ['error', 'always', 'lower-case'],
    'type-empty': ['error', 'never'],

    // Scope rules (optional)
    'scope-case': ['error', 'always', 'lower-case'],
    'scope-empty': ['warn', 'never'], // Encourage scopes but don't require

    // Subject rules
    'subject-case': ['error', 'always', 'lower-case'],
    'subject-empty': ['error', 'never'],
    'subject-full-stop': ['error', 'never', '.'],
    'subject-exclamation-mark': ['error', 'never'], // Prefer "!" in header

    // Body rules
    'body-leading-blank': ['error', 'always'],
    'body-empty': ['warn', 'never'], // Encourage body content
    'body-max-line-length': ['error', 'always', 100],

    // Footer rules
    'footer-leading-blank': ['error', 'always'],
    'footer-max-line-length': ['error', 'always', 100],

    // General rules
    'header-max-length': ['error', 'always', 72],
    'signed-off-by': ['off'],
  },

  // Prompt template configuration
  prompt: {
    settings: {
      enableMultipleScopes: false,
    },
    questions: {
      type: {
        description: 'Select the type of change that you are committing',
        enum: {
          feat: {
            description: 'A new feature',
            title: 'Features',
            emoji: '✨',
          },
          fix: {
            description: 'A bug fix',
            title: 'Bug Fixes',
            emoji: '🐛',
          },
          docs: {
            description: 'Documentation only changes',
            title: 'Documentation',
            emoji: '📚',
          },
          style: {
            description: 'Changes that do not affect the meaning of the code',
            title: 'Styles',
            emoji: '💎',
          },
          refactor: {
            description: 'A code change that neither fixes a bug nor adds a feature',
            title: 'Code Refactoring',
            emoji: '📦',
          },
          perf: {
            description: 'A code change that improves performance',
            title: 'Performance Improvements',
            emoji: '🚀',
          },
          test: {
            description: 'Adding missing tests or correcting existing tests',
            title: 'Tests',
            emoji: '🧪',
          },
          build: {
            description: 'Changes that affect the build system or dependencies',
            title: 'Builds',
            emoji: '🛠',
          },
          ci: {
            description: 'Changes to CI configuration files and scripts',
            title: 'Continuous Integration',
            emoji: '⚙️',
          },
          chore: {
            description: 'Other changes that do not modify src or test files',
            title: 'Chores',
            emoji: '♻️',
          },
        },
      },
      scope: {
        description: 'What is the scope of this change (e.g., auth, dashboard)',
        default: 'general',
      },
      subject: {
        description: 'Write a short, imperative tense description of the change',
      },
      body: {
        description: 'Provide a longer description of the changes',
      },
      isBreaking: {
        description: 'Are there any breaking changes?',
        default: false,
      },
      breakingChange: {
        description: 'Describe the breaking changes',
      },
      isIssueAffected: {
        description: 'Does this change affect any open issues?',
        default: true,
      },
      issueNumber: {
        description: 'Add issue references (e.g., #123, #456)',
      },
    },
  },
};
