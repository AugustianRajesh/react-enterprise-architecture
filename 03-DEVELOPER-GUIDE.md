# React Enterprise Architecture - Developer Guide

## Initial Setup

### Prerequisites
- Node.js 18+ 
- npm 9+
- Git

### First Time Setup

```bash
# Clone repository
git clone https://your-repo-url
cd react-app

# Install dependencies
npm install

# Install Husky hooks
npx husky install

# Create environment files
cp .env.example .env.development
cp .env.example .env.production

# Start development server
npm run dev
```

## Development Workflow

### File Naming Convention

```
Components:     MyComponent.tsx
Hooks:          useMyHook.ts
Services:       myService.ts
Constants:      MY_CONSTANT (in constants/index.ts)
Types:          MyType.ts (in types/)
Utils:          myUtil.ts
Tests:          Component.test.tsx
```

### Creating a New Feature

1. Create feature folder: `src/features/myFeature/`
2. Create subfolders: `pages/`, `components/`, `hooks/`, `services/`, `types.ts`
3. Create types first: `src/features/myFeature/types.ts`
4. Create service layer: `src/features/myFeature/services.ts`
5. Create components: `src/features/myFeature/components/`
6. Create pages: `src/features/myFeature/pages/`
7. Create tests: `*.test.tsx` files
8. Export from `src/features/myFeature/index.ts`

### Example: Creating a Todo Feature

```typescript
// src/features/todo/types.ts
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface TodoFilters {
  search?: string;
  completed?: boolean;
  page?: number;
  limit?: number;
}

// src/features/todo/services.ts
import { createApiCall } from '@utils/axios-config';
import type { Todo, TodoFilters } from './types';

export const todoService = {
  getAll: (filters: TodoFilters) =>
    createApiCall<Todo[]>('get', '/todos', { params: filters }),
  
  getById: (id: string) =>
    createApiCall<Todo>('get', `/todos/${id}`),
  
  create: (data: Omit<Todo, 'id' | 'createdAt'>) =>
    createApiCall<Todo>('post', '/todos', { data }),
  
  update: (id: string, data: Partial<Todo>) =>
    createApiCall<Todo>('put', `/todos/${id}`, { data }),
  
  delete: (id: string) =>
    createApiCall('delete', `/todos/${id}`),
};

// src/features/todo/hooks/useTodos.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { todoService } from '../services';
import type { Todo, TodoFilters } from '../types';

const QUERY_KEY = 'todos';

export function useTodos(filters: TodoFilters) {
  return useQuery({
    queryKey: [QUERY_KEY, filters],
    queryFn: () => todoService.getAll(filters),
  });
}

export function useTodo(id: string) {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => todoService.getById(id),
  });
}

export function useCreateTodo() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Omit<Todo, 'id' | 'createdAt'>) =>
      todoService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useUpdateTodo(id: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Partial<Todo>) =>
      todoService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useDeleteTodo(id: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => todoService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

// src/features/todo/components/TodoList.tsx
import { useState } from 'react';
import { 
  List, 
  ListItem, 
  ListItemText, 
  Checkbox, 
  IconButton,
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

import { useTodos, useDeleteTodo, useUpdateTodo } from '../hooks/useTodos';
import { usePagination } from '@hooks/usePagination';
import type { TodoFilters } from '../types';

interface TodoListProps {
  filters?: TodoFilters;
}

export function TodoList({ filters = {} }: TodoListProps) {
  const { page, limit, goToNextPage, goToPreviousPage } = usePagination();
  
  const { data: todos, isLoading, error } = useTodos({
    ...filters,
    page,
    limit,
  });
  
  const { mutate: deleteTodo } = useDeleteTodo('');
  const { mutate: updateTodo } = useUpdateTodo('');

  if (isLoading) return <CircularProgress />;
  if (error) return <Alert severity="error">Failed to load todos</Alert>;

  return (
    <Paper>
      <List>
        {todos?.map((todo) => (
          <ListItem
            key={todo.id}
            secondaryAction={
              <IconButton
                edge="end"
                onClick={() => deleteTodo(undefined)}
              >
                <DeleteIcon />
              </IconButton>
            }
          >
            <Checkbox
              checked={todo.completed}
              onChange={(e) =>
                updateTodo({
                  id: todo.id,
                  completed: e.target.checked,
                } as any)
              }
            />
            <ListItemText primary={todo.title} />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}

// src/features/todo/pages/TodoPage.tsx
import { useState } from 'react';
import { Container, Box, Button, TextField } from '@mui/material';

import { TodoList } from '../components/TodoList';
import { useCreateTodo } from '../hooks/useTodos';

export function TodoPage() {
  const [title, setTitle] = useState('');
  const { mutate: createTodo, isPending } = useCreateTodo();

  const handleCreate = () => {
    if (title.trim()) {
      createTodo(
        { title, completed: false },
        {
          onSuccess: () => setTitle(''),
        },
      );
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
          <TextField
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new todo..."
            fullWidth
          />
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={isPending}
          >
            Add
          </Button>
        </Box>

        <TodoList />
      </Box>
    </Container>
  );
}
```

## Code Standards

### TypeScript

```typescript
// ✅ GOOD: Proper typing
interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

function getUserName(user: User): string {
  return user.email.split('@')[0];
}

// ❌ BAD: Using any type
function getUserName(user: any): any {
  return user.email.split('@')[0];
}
```

### Components

```typescript
// ✅ GOOD: Properly typed props, memoized
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  isLoading?: boolean;
}

const MyButton = React.memo(({
  variant = 'primary',
  size = 'medium',
  isLoading = false,
  ...props
}: ButtonProps) => (
  <button
    className={`btn btn-${variant} btn-${size}`}
    disabled={isLoading}
    {...props}
  >
    {isLoading ? '...' : props.children}
  </button>
));

MyButton.displayName = 'MyButton';

// ❌ BAD: No typing, no memoization, no fallbacks
const MyButton = (props) => (
  <button {...props}>{props.children}</button>
);
```

### Error Handling

```typescript
// ✅ GOOD: Comprehensive error handling
async function fetchUser(id: string) {
  try {
    const user = await apiClient.get(`/users/${id}`);
    return user.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('User not found');
      }
      if (error.response?.status === 401) {
        // Redirect to login
        window.location.href = '/login';
      }
    }
    logger.error('Failed to fetch user', error);
    throw error;
  }
}

// ❌ BAD: Ignoring errors
async function fetchUser(id: string) {
  const user = await apiClient.get(`/users/${id}`);
  return user.data;
}
```

### React Hooks

```typescript
// ✅ GOOD: Proper dependency array, custom hooks
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const { data } = useUser(userId); // Custom hook handles fetching

  return <div>{user?.name}</div>;
}

// ❌ BAD: Missing dependencies, fetching in useEffect
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    apiClient.get(`/users/${userId}`).then(res => setUser(res.data));
    // Missing dependency: userId causes infinite refetch
  }, []);

  return <div>{user?.name}</div>;
}
```

## Testing Guidelines

### Unit Tests

```typescript
// src/utils/__tests__/string.utils.test.ts
import { describe, it, expect } from 'vitest';
import { capitalize, isValidEmail } from '@utils/string.utils';

describe('String Utils', () => {
  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
    });

    it('should handle empty string', () => {
      expect(capitalize('')).toBe('');
    });

    it('should handle already capitalized string', () => {
      expect(capitalize('Hello')).toBe('Hello');
    });
  });

  describe('isValidEmail', () => {
    it('should validate valid email', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
    });

    it('should reject invalid email', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
    });

    it('should reject empty string', () => {
      expect(isValidEmail('')).toBe(false);
    });
  });
});
```

### Component Tests

```typescript
// src/components/__tests__/Button.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MyButton } from '@components/MyButton';

describe('MyButton', () => {
  it('should render button with text', () => {
    render(<MyButton>Click me</MyButton>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick handler', async () => {
    const handleClick = vi.fn();
    render(<MyButton onClick={handleClick}>Click me</MyButton>);

    await userEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('should show loading state', () => {
    render(<MyButton isLoading>Click me</MyButton>);
    expect(screen.getByText('...')).toBeInTheDocument();
  });

  it('should be disabled when loading', () => {
    render(<MyButton isLoading>Click me</MyButton>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Integration Tests

```typescript
// src/features/auth/__tests__/login.integration.test.ts
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { server } from '@mocks/server';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@constants';

import { LoginPage } from '../pages/LoginPage';

describe('Login Integration', () => {
  beforeEach(() => {
    server.use(
      http.post(`${API_BASE_URL}/auth/login`, () => {
        return HttpResponse.json({
          success: true,
          data: {
            accessToken: 'mock-token',
            user: { id: '1', email: 'test@example.com' },
          },
        });
      }),
    );
  });

  it('should login user successfully', async () => {
    const user = userEvent.setup();

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByText(/welcome/i)).toBeInTheDocument();
    });
  });

  it('should show error on invalid credentials', async () => {
    server.use(
      http.post(`${API_BASE_URL}/auth/login`, () => {
        return HttpResponse.json(
          { success: false, message: 'Invalid credentials' },
          { status: 401 },
        );
      }),
    );

    const user = userEvent.setup();

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'wrong@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });
  });
});
```

## Git Workflow

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Examples

```bash
# Feature
git commit -m "feat(auth): add login functionality"

# Bug Fix
git commit -m "fix(api): handle 401 errors correctly"

# Refactor
git commit -m "refactor(components): extract button component"

# Test
git commit -m "test(auth): add login tests"

# Documentation
git commit -m "docs: update API documentation"

# With body
git commit -m "feat(auth): add JWT token refresh

- Implement automatic token refresh on 401
- Add retry logic to axios interceptor
- Store refresh token in localStorage

Fixes #123"
```

### Branching Strategy (Git Flow)

```bash
# Create feature branch
git checkout -b feature/auth-login

# Create bugfix branch
git checkout -b bugfix/token-expiry

# Create release branch
git checkout -b release/1.0.0

# Create hotfix branch
git checkout -b hotfix/critical-bug

# When done, create PR and merge to develop
```

## Performance Tips

### Image Optimization

```typescript
// ✅ GOOD: Lazy loaded image with fallback
import { lazy, Suspense } from 'react';

const Image = lazy(() => import('./Image'));

export function MyComponent() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Image src="large-image.jpg" alt="..." loading="lazy" />
    </Suspense>
  );
}
```

### Memoization

```typescript
// ✅ GOOD: Memoize expensive calculations
const expensiveValue = useMemo(() => {
  return items.map(item => ({
    ...item,
    derived: expensiveCalculation(item),
  }));
}, [items]);

// ✅ GOOD: Memoize callbacks
const handleClick = useCallback(() => {
  dispatch(someAction(id));
}, [id, dispatch]);

// ❌ BAD: Creating new objects in render
const handleClick = () => {
  dispatch(someAction(id));
};
```

### Bundle Analysis

```bash
# Analyze bundle size
npm run build

# Check what's included
npm install -D rollup-plugin-visualizer
```

## Debugging

### Enable Debug Logging

```typescript
import { logger } from '@utils/logger';

// Set debug level
logger.setLevel('debug');

// Use scoped logger
const moduleLogger = logger.scope('MyModule');
moduleLogger.debug('Debug message', { data });
```

### Browser DevTools

```typescript
// React DevTools
// Redux DevTools (if using Redux)
// Network tab for API calls
// Application tab for storage

// Custom hook for debugging
const useDebugInfo = (label: string, value: unknown) => {
  useEffect(() => {
    console.log(`[${label}]`, value);
  }, [label, value]);
};
```

## Deployment

### Production Build

```bash
# Build for production
npm run build

# Check build size
npm run build -- --analyze

# Preview production build locally
npm run preview
```

### Environment Variables

```bash
# .env.production
VITE_API_URL=https://api.production.com
VITE_APP_NAME=Enterprise App
VITE_ENVIRONMENT=production
```

### Docker Setup (Optional)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "preview"]
```

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Infinite re-renders | Check useEffect dependencies |
| Memory leaks | Unsubscribe from observables, clear timers |
| CORS errors | Check backend CORS headers, proxy config |
| 401 on requests | Token refresh logic, check localStorage |
| Tests failing | Mock API responses, check setup.ts |
| Build errors | Clear node_modules, reinstall deps |
| Type errors | Check tsconfig, use proper types |
| Performance issues | Use React DevTools profiler, check re-renders |

## Resources

- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [TanStack Query](https://tanstack.com/query/latest/)
- [Material-UI](https://mui.com/)
- [Testing Library](https://testing-library.com/)
- [Vitest](https://vitest.dev/)

## Support & Questions

1. Check existing issues/docs
2. Search Stack Overflow
3. Check team Slack channel
4. Create GitHub issue with minimal reproduction
5. Ask during team sync

---

This guide covers day-to-day development. Refer to the architecture document for system design decisions.
