# Enterprise React Application Architecture

A production-ready React + TypeScript application following Fortune 500 coding standards. This architecture is designed for large teams, long-term maintenance, and enterprise-scale applications.

## 🎯 Key Features

- ✅ **React 18+** with TypeScript in strict mode
- ✅ **Vite** for fast builds and dev experience
- ✅ **Type-Safe APIs** with Axios interceptors and automatic token refresh
- ✅ **State Management** with Context API + TanStack Query
- ✅ **Comprehensive Testing** with Vitest + React Testing Library + MSW
- ✅ **Error Handling** with Error Boundary, fallback UI, global error handling
- ✅ **Code Quality** with ESLint, Prettier, Commitlint, Husky
- ✅ **Security** with XSS prevention, CSRF protection, input validation
- ✅ **Performance** with code splitting, lazy loading, memoization
- ✅ **Accessibility** with ARIA labels, semantic HTML, keyboard navigation
- ✅ **Logging** with centralized, environment-aware logging
- ✅ **Git Standards** with conventional commits and pre-commit hooks

## 📁 Project Structure

```
src/
├── app/                 # Application root
├── components/          # Reusable UI components
├── context/            # Global state (Auth, Theme, etc)
├── features/           # Feature modules (Auth, Dashboard, Users)
├── hooks/              # Custom React hooks
├── services/           # API layer and utilities
├── styles/             # Global styles and theme
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── constants/          # Application constants
├── mocks/              # MSW mock handlers
└── test/               # Test setup and utilities
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://your-repo-url
cd react-app

# Install dependencies
npm install

# Setup git hooks
npx husky install

# Create environment files
cp .env.example .env.development

# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

## 📝 Available Scripts

```bash
# Development
npm run dev              # Start dev server with HMR

# Building
npm run build            # Build for production
npm run preview          # Preview production build locally

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
npm run format           # Format with Prettier
npm run format:check     # Check Prettier formatting
npm run type-check       # Run TypeScript type checking

# Testing
npm run test             # Run tests in watch mode
npm run test:ui          # Run tests with Vitest UI
npm run test:coverage    # Run tests with coverage report

# Git Hooks
npm run prepare          # Setup Husky (run after install)
```

## 🔧 Configuration

### Environment Variables

Create `.env.development` and `.env.production` from `.env.example`:

```env
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=Enterprise React App
VITE_ENVIRONMENT=development
```

### TypeScript

Strict mode enabled. All files use strict type checking:

```typescript
import type { User } from '@types';

function getUserName(user: User): string {
  return user.email;
}
```

### ESLint & Prettier

Configuration files included:
- `eslint.config.js` - Linting rules
- `prettier.config.js` - Code formatting
- `.eslintignore` - Files to ignore
- `.prettierignore` - Files to ignore

Run before committing:
```bash
npm run lint:fix
npm run format
```

## 🧪 Testing

### Unit Tests

```typescript
// src/utils/__tests__/example.test.ts
import { describe, it, expect } from 'vitest';

describe('example', () => {
  it('should work', () => {
    expect(true).toBe(true);
  });
});
```

### Component Tests

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('MyComponent', () => {
  it('should render and handle click', async () => {
    const { getByRole } = render(<MyComponent />);
    const button = getByRole('button');
    
    await userEvent.click(button);
    expect(screen.getByText('clicked')).toBeInTheDocument();
  });
});
```

### Run Tests

```bash
npm run test              # Run in watch mode
npm run test:coverage    # Generate coverage report
npm run test:ui          # Open Vitest UI
```

Coverage requirements: **90%** for lines, functions, branches, statements.

## 🔐 Security

### XSS Prevention

Use utility functions for HTML escaping:

```typescript
import { escapeHtml, sanitizeHtml } from '@utils/string.utils';

// Escape user input
const safe = escapeHtml(userInput);

// Sanitize HTML
const clean = sanitizeHtml(htmlContent);
```

### Authentication

JWT token management with automatic refresh:

```typescript
import { useAuth } from '@hooks/useAuth';

function MyComponent() {
  const { isAuthenticated, user, login, logout } = useAuth();
  
  if (!isAuthenticated) return <LoginPage />;
  
  return <Dashboard user={user} />;
}
```

### Input Validation

Use Zod for schema validation:

```typescript
import { z } from 'zod';

const userSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type User = z.infer<typeof userSchema>;
```

## 🎨 UI Components

Material-UI components ready to use:

```typescript
import { Button, TextField, Box, Container } from '@mui/material';

export function MyForm() {
  return (
    <Container>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <TextField label="Name" />
        <Button variant="contained">Submit</Button>
      </Box>
    </Container>
  );
}
```

## 🌐 API Integration

### Using API Client

```typescript
import { createApiCall } from '@utils/axios-config';

async function getUser(id: string) {
  const user = await createApiCall<User>('get', `/users/${id}`);
  return user;
}
```

### Using React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

function UsersList() {
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers(),
  });

  if (isLoading) return <Loading />;

  return (
    <ul>
      {users?.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

## 📚 Documentation

- [Architecture Document](./02-COMPLETE-ARCHITECTURE.md) - System design and patterns
- [Developer Guide](./03-DEVELOPER-GUIDE.md) - Development workflow and best practices
- [Project Setup](./01-PROJECT-SETUP.md) - Initial configuration

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Use different port
npm run dev -- --port 3000
```

### Clear Cache

```bash
# Remove node_modules and lock file
rm -rf node_modules package-lock.json
npm install
```

### Reset Husky

```bash
npx husky install
```

## 📊 Performance

### Bundle Analysis

```bash
npm run build
# Check dist/assets for bundle size
```

### Code Splitting

Routes and large features are automatically split into separate chunks:
- `vendor-react.js` - React libraries
- `vendor-query.js` - TanStack Query
- `vendor-mui.js` - Material-UI
- `feature-auth.js` - Auth feature
- etc.

### Optimization Checklist

- ✅ Code splitting by route
- ✅ Lazy loading components
- ✅ React.memo for expensive components
- ✅ useMemo and useCallback for calculations
- ✅ Virtual scrolling for large lists
- ✅ Image lazy loading
- ✅ Service worker ready

## 🔄 Git Workflow

### Commit Format

```bash
feat(scope): description       # New feature
fix(scope): description        # Bug fix
refactor(scope): description   # Code refactoring
test(scope): description       # Testing
docs: description              # Documentation
```

Example:
```bash
git commit -m "feat(auth): add login functionality"
git commit -m "fix(api): handle 401 errors"
git commit -m "refactor(components): extract modal component"
```

### Pre-commit Checks

Automatically runs:
1. ESLint - Code quality
2. Prettier - Code formatting
3. TypeScript - Type checking
4. Unit tests - Functionality
5. Commitlint - Commit message format

No errors allowed. Fix and retry:
```bash
npm run lint:fix
npm run format
npm run test
git add .
git commit -m "..."
```

## 🚢 Deployment

### Production Build

```bash
npm run build
# Output: dist/

npm run preview
# Preview production build locally
```

### Environment Configuration

Create `.env.production`:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=Enterprise App
VITE_ENVIRONMENT=production
```

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

Build and run:
```bash
docker build -t react-app .
docker run -p 3000:3000 react-app
```

## 📖 Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev)
- [TanStack Query](https://tanstack.com/query/latest/)
- [Material-UI](https://mui.com)
- [Testing Library](https://testing-library.com)
- [Vitest](https://vitest.dev)

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/something`
2. Make changes and commit: `git commit -m "feat: something"`
3. Push branch: `git push origin feature/something`
4. Create Pull Request
5. Code review and merge

## 📄 License

MIT

## ✉️ Support

For questions or issues:
1. Check existing documentation
2. Search GitHub issues
3. Create new issue with minimal reproduction
4. Ask in team Slack channel

---

**Built with ❤️ for enterprise-scale applications**

This architecture is production-ready and follows industry best practices used by Fortune 500 companies including:
- Google, Netflix, Airbnb patterns
- SOLID principles
- Clean code standards
- Enterprise security practices

Start building! 🚀
