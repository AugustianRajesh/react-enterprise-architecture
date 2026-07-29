# React Enterprise Architecture - Interview Guide

## Senior React Developer Questions

### Q1: Why use React Query (TanStack Query) instead of Redux?

**Answer**: React Query solves a different problem than Redux. Redux manages client state (like UI state, form data), while React Query manages server state (API data, caching, synchronization).

React Query benefits:
- Automatic caching and deduplication of requests
- Built-in retry logic and error handling
- Background refetching to keep data fresh
- Pagination and infinite queries out of box
- Reduces boilerplate compared to Redux + Redux-Thunk/Saga

Example comparison:
```typescript
// Redux approach (verbose)
useEffect(() => {
  dispatch(fetchUsers());
}, [dispatch]);

// React Query approach (simple)
const { data: users } = useQuery({
  queryKey: ['users'],
  queryFn: () => api.getUsers(),
});
```

**Why this approach is enterprise-ready**: Large teams benefit from predictable server state management without Redux boilerplate.

---

### Q2: How do you prevent memory leaks in React?

**Answer**: Memory leaks occur when:
1. Subscriptions aren't unsubscribed
2. Timers aren't cleared
3. Event listeners aren't removed
4. Async operations aren't cancelled

Prevention:

```typescript
// ✅ GOOD: Cleanup function
useEffect(() => {
  const subscription = Observable.subscribe();
  const timer = setTimeout(() => {}, 1000);
  const listener = () => {};

  element.addEventListener('click', listener);

  return () => {
    subscription.unsubscribe();
    clearTimeout(timer);
    element.removeEventListener('click', listener);
  };
}, []);

// ❌ BAD: No cleanup
useEffect(() => {
  Observable.subscribe(); // Memory leak
  setTimeout(() => {}, 1000); // Timer not cleared
  element.addEventListener('click', () => {}); // Listener not removed
}, []);
```

**Enterprise relevance**: Long-running applications accumulate memory leaks. Proper cleanup is critical for performance.

---

### Q3: Explain the difference between Context API and Props Drilling

**Answer**: Context API solves prop drilling (passing props through multiple levels).

```typescript
// ❌ PROP DRILLING: Props passed through intermediate components
<GrandParent user={user}>
  <Parent user={user}>
    <Child user={user} />
  </Parent>
</GrandParent>

// ✅ CONTEXT API: Data available at any level
export const UserContext = createContext<User | null>(null);

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be in UserProvider');
  return context;
}

<UserProvider>
  <GrandParent>
    <Parent>
      <Child /> {/* useUser() accesses data directly */}
    </Parent>
  </GrandParent>
</UserProvider>
```

**When to use each**:
- Props: Passing data to direct children, component composition
- Context: Global data (auth, theme, permissions), deep nesting

**Enterprise pattern**: Split contexts by concern to avoid unnecessary re-renders.

```typescript
// ✅ Split contexts - each updates independently
<AuthProvider> {/* Updates on login */}
  <ThemeProvider> {/* Updates on theme change */}
    <PermissionProvider> {/* Updates on role change */}
      <App />
    </PermissionProvider>
  </ThemeProvider>
</AuthProvider>
```

---

### Q4: How do you handle authentication token refresh?

**Answer**: Implement automatic token refresh using axios interceptor:

```typescript
// Request interceptor: Add token to headers
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle 401 and refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest.retry) {
      originalRequest.retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post('/auth/refresh', { refreshToken });
        const { accessToken } = response.data;

        localStorage.setItem('accessToken', accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        return apiClient(originalRequest); // Retry original request
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
```

**Security considerations**:
- Don't store JWT in localStorage (vulnerable to XSS) - prefer secure cookies
- Implement token expiry checks
- Add retry limit to prevent infinite loops
- Clear storage on refresh failure

**Enterprise pattern**: Centralize in axios config, not in components.

---

### Q5: What are the performance impacts of useCallback and useMemo?

**Answer**: They're optimizations, not always beneficial. Cost-benefit analysis:

```typescript
// ❌ UNNECESSARY: Simple callback costs more than recreating it
const handleClick = useCallback(() => {
  dispatch(simpleAction());
}, [dispatch]); // Memoization cost > benefit

// ✅ NECESSARY: Expensive dependency or passed to memoized component
const expensiveCalc = useMemo(() => {
  return veryExpensiveOperation(data);
}, [data]);

// ✅ NECESSARY: Callback passed to memoized component
const handleSubmit = useCallback(async (formData) => {
  return api.post('/submit', formData);
}, []); // Stable reference for <MemoizedForm />

// Enterprise pattern: Measure before optimizing
const ProfileCard = React.memo(({ data, onUpdate }) => {
  // Only memoize if re-renders cause performance issues
  return <div>{data.name}</div>;
});
```

**Profiling with React DevTools**:
```typescript
// Only memoize if profiler shows wasted renders
Profiler.printWasted(); // Check DevTools Profiler tab
```

---

### Q6: How do you test async operations?

**Answer**: Use Vitest + React Testing Library + MSW:

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@mocks/server';

describe('Async User Fetch', () => {
  it('should fetch and display user', async () => {
    // Mock API response
    server.use(
      http.get('/api/users/1', () => {
        return HttpResponse.json({ id: 1, name: 'John' });
      }),
    );

    render(<UserProfile userId="1" />);

    // Wait for async operation
    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
    });
  });

  it('should handle errors', async () => {
    // Mock error response
    server.use(
      http.get('/api/users/1', () => {
        return HttpResponse.json(
          { error: 'Not found' },
          { status: 404 },
        );
      }),
    );

    render(<UserProfile userId="1" />);

    await waitFor(() => {
      expect(screen.getByText(/not found/i)).toBeInTheDocument();
    });
  });

  it('should show loading state', () => {
    render(<UserProfile userId="1" />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });
});
```

**Best practices**:
- Use MSW for API mocking, not jest.mock()
- Test loading, success, and error states
- Use waitFor() for async operations
- Don't test setTimeout directly, test behavior instead

---

### Q7: Explain TypeScript strict mode benefits

**Answer**: Strict mode catches errors at compile time:

```typescript
// tsconfig.json: "strict": true enables all strict checks

// ✅ STRICT: Catches null reference
interface User {
  name: string; // Required
  age?: number; // Optional
}

const user: User = { name: 'John' }; // OK
const name: string = user.name; // OK - never null
const age: number = user.age; // ERROR: possibly undefined

// ❌ NON-STRICT: Allows undefined
const age: number = user.age; // OK (wrong!)

// Strict also catches:
// - No implicit any
function getName(obj: any) {} // ERROR
function getName(obj: unknown) {
  if (typeof obj === 'string') return obj; // OK
}

// - No implicit this
class MyClass {
  name = 'test';
  getName() {
    const fn = function() {
      return this.name; // ERROR: this is any
    };
  }
}
```

**Enterprise value**: Prevents runtime errors, improves refactoring safety, better IDE support, team consistency.

---

### Q8: How do you handle environment-specific configuration?

**Answer**: Use .env files for each environment:

```bash
# .env.development
VITE_API_URL=http://localhost:3000
VITE_LOG_LEVEL=debug

# .env.production
VITE_API_URL=https://api.production.com
VITE_LOG_LEVEL=warn
```

Access in code:
```typescript
// src/config/environment.ts
export const API_URL = process.env.VITE_API_URL ?? 'http://localhost:3000';
export const IS_PRODUCTION = process.env.VITE_ENVIRONMENT === 'production';
export const LOG_LEVEL = process.env.VITE_LOG_LEVEL ?? 'info';

// Never expose secrets
// ✅ GOOD: Public API key in .env
VITE_PUBLIC_MAPS_API_KEY=pk_xxx

// ❌ BAD: Secret in .env (still exposed in browser)
VITE_SECRET_KEY=sk_xxx

// ✅ GOOD: Use backend proxy for secrets
// Frontend calls /api/call-stripe
// Backend calls stripe with secret key
```

Build-time substitution:
```bash
# .env is loaded at build time
npm run build # Uses .env.production
npm run dev   # Uses .env.development
```

---

### Q9: What's the difference between controlled and uncontrolled components?

**Answer**: 

```typescript
// ✅ CONTROLLED: React manages state
function ControlledInput() {
  const [value, setValue] = useState('');

  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}

// ❌ UNCONTROLLED: DOM manages state
function UncontrolledInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <input ref={inputRef} />
  );
}

// Comparison:
// Controlled:  Pros: Predictable, easy validation. Cons: Verbose
// Uncontrolled: Pros: Concise. Cons: Harder to validate, integrate with frameworks

// Enterprise: Use controlled for forms, uncontrolled for file inputs, etc.
function FileUpload() {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = () => {
    const file = fileRef.current?.files?.[0];
    // Use file
  };

  return (
    <>
      <input type="file" ref={fileRef} />
      <button onClick={handleUpload}>Upload</button>
    </>
  );
}
```

---

### Q10: How do you implement role-based access control?

**Answer**:

```typescript
// src/types/auth.types.ts
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum Permission {
  CREATE_USER = 'CREATE_USER',
  DELETE_USER = 'DELETE_USER',
  EDIT_SETTINGS = 'EDIT_SETTINGS',
}

// src/context/AuthContext.tsx
export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be in AuthProvider');
  return context;
}

// src/hooks/usePermission.ts
export function usePermission(permission: Permission) {
  const { user } = useAuth();
  return user?.permissions.includes(permission) ?? false;
}

// src/components/ProtectedAction.tsx
interface ProtectedActionProps {
  permission: Permission;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function ProtectedAction({
  permission,
  fallback = null,
  children,
}: ProtectedActionProps) {
  const hasPermission = usePermission(permission);
  return hasPermission ? children : fallback;
}

// Usage
export function UserActions() {
  return (
    <div>
      <ProtectedAction
        permission={Permission.DELETE_USER}
        fallback={<span>No permission</span>}
      >
        <button onClick={() => deleteUser()}>Delete</button>
      </ProtectedAction>
    </div>
  );
}

// Route-level protection
export function ProtectedRoute({
  requiredRole,
  children,
}: {
  requiredRole: UserRole;
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Loading />;
  if (!user) return <Navigate to="/login" />;
  if (user.role !== requiredRole) return <Unauthorized />;

  return children;
}
```

---

### Q11: Explain error boundary limitations

**Answer**: Error boundaries only catch render errors, not:

```typescript
// ✅ Error boundary catches these
class MyComponent extends React.Component {
  render() {
    throw new Error('Render error'); // Caught by boundary
  }
}

// ❌ Error boundary doesn't catch:
// 1. Event handlers
function MyComponent() {
  const handleClick = () => {
    throw new Error('Event handler error'); // NOT caught
  };
  return <button onClick={handleClick}>Click</button>;
}

// 2. Async code
function MyComponent() {
  useEffect(() => {
    throw new Error('Async error'); // NOT caught
  }, []);
  return <div />;
}

// 3. Server-side rendering
// 4. Event listeners added outside React

// Solution: Wrap event handlers
function MyComponent() {
  const handleClick = () => {
    try {
      throw new Error('Error');
    } catch (error) {
      logger.error('Event error', error);
      showToast('An error occurred');
    }
  };

  return <button onClick={handleClick}>Click</button>;
}
```

**Enterprise pattern**: Error boundary for render errors, try-catch for event handlers and async operations.

---

### Q12: How do you optimize large lists?

**Answer**:

```typescript
// ❌ SLOW: Renders all 10,000 items
function LargeList({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}

// ✅ FAST: Virtual scrolling (visible items only)
import { FixedSizeList } from 'react-window';

function VirtualizedList({ items }: { items: Item[] }) {
  return (
    <FixedSizeList
      height={600}
      itemCount={items.length}
      itemSize={35}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>
          {items[index].name}
        </div>
      )}
    </FixedSizeList>
  );
}

// ✅ Pagination: Load items on demand
function PaginatedList({ items, pageSize = 20 }: { items: Item[] }) {
  const [page, setPage] = useState(1);
  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  return (
    <>
      <ul>
        {items.slice(start, end).map(item => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <button onClick={() => setPage(p => p + 1)}>Next</button>
    </>
  );
}

// ✅ Memoization: Prevent re-renders
const ListItem = React.memo(({ item, onDelete }: Props) => (
  <li>
    {item.name}
    <button onClick={() => onDelete(item.id)}>Delete</button>
  </li>
));
```

---

### Q13: What are the trade-offs of different caching strategies?

**Answer**:

```typescript
// 1. No cache: Always fresh, but slow
const { data, isLoading } = useQuery({
  queryKey: ['users'],
  queryFn: () => api.getUsers(),
  staleTime: 0, // Always stale
});

// 2. Aggressive cache: Fast, but stale data
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: () => api.getUsers(),
  staleTime: 24 * 60 * 60 * 1000, // 24 hours
});

// 3. Smart cache: Fresh on demand, cached otherwise
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: () => api.getUsers(),
  staleTime: 5 * 60 * 1000, // 5 minutes
  gcTime: 10 * 60 * 1000, // 10 minutes (garbage collection)
});

// 4. Background refetch: Always up-to-date in background
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: () => api.getUsers(),
  staleTime: 1 * 60 * 1000, // 1 minute
  refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
});

// Enterprise choice: Option 3 (smart cache)
// - Users see cached data immediately (good UX)
// - Data refreshes if stale (good accuracy)
// - Memory efficient
```

---

## Architectural Decision Questions

### Q14: Why feature-based architecture over layer-based?

**Layer-based (❌ Not recommended for large teams)**:
```
components/
  Button.tsx
  Modal.tsx
  Card.tsx
features/
  auth/
  dashboard/
  users/
```

Problems: Components shared across features are hard to manage, team conflicts, scaling issues.

**Feature-based (✅ Recommended)**:
```
features/
  auth/
    components/
      LoginForm.tsx
    hooks/
      useLogin.ts
    services/
      authService.ts
    types.ts
    index.ts
  dashboard/
    components/
    hooks/
    services/
    types.ts
  users/
    components/
    hooks/
    services/
    types.ts
```

Benefits: Teams work independently, features are self-contained, easier to maintain, scales with team size.

---

### Q15: When would you use Redux instead of Context API?

**Use Redux when**:
- State is complex with many interconnected pieces
- Multiple reducers needed (users, posts, comments, etc.)
- Need time-travel debugging
- Team is large and needs predictable patterns
- Redux DevTools integration needed

**Use Context API when**:
- State is simple (auth, theme)
- Few updates
- Limited team size
- Performance is not critical

**Hybrid (✅ Best for enterprise)**:
```typescript
// Context for auth (simple, infrequent updates)
<AuthProvider>
  {/* React Query for server state */}
  <QueryClientProvider>
    {/* Redux for complex client state if needed */}
    <StoreProvider>
      <App />
    </StoreProvider>
  </QueryClientProvider>
</AuthProvider>
```

---

## Advanced Patterns

### Q16: Implement a custom hook for API pagination

```typescript
interface UsePaginatedApiOptions<T> {
  queryKey: string[];
  queryFn: (page: number, limit: number) => Promise<{ data: T[]; total: number }>;
  limit?: number;
}

export function usePaginatedApi<T>({
  queryKey,
  queryFn,
  limit = 10,
}: UsePaginatedApiOptions<T>) {
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: [...queryKey, page, limit],
    queryFn: () => queryFn(page, limit),
  });

  const totalPages = Math.ceil((data?.total ?? 0) / limit);

  return {
    data: data?.data ?? [],
    page,
    totalPages,
    isLoading,
    error,
    goToPage: (p: number) => setPage(Math.max(1, Math.min(p, totalPages))),
    goToNextPage: () => setPage(p => Math.min(p + 1, totalPages)),
    goToPreviousPage: () => setPage(p => Math.max(1, p - 1)),
  };
}

// Usage
const { data, page, totalPages, goToNextPage } = usePaginatedApi({
  queryKey: ['users'],
  queryFn: (page, limit) => api.getUsers({ page, limit }),
  limit: 20,
});
```

---

### Q17: Implement error recovery with exponential backoff

```typescript
export function useApiWithRetry<T>(
  url: string,
  maxRetries = 3,
) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchWithRetry = async (retries = 0) => {
      try {
        const response = await apiClient.get<T>(url);
        setData(response.data);
        setError(null);
        setIsLoading(false);
      } catch (err) {
        if (retries < maxRetries) {
          // Exponential backoff: 1s, 2s, 4s, 8s
          const delay = Math.pow(2, retries) * 1000;
          setTimeout(() => fetchWithRetry(retries + 1), delay);
        } else {
          setError(err instanceof Error ? err : new Error('Unknown error'));
          setIsLoading(false);
        }
      }
    };

    fetchWithRetry();
  }, [url, maxRetries]);

  return { data, error, isLoading };
}
```

---

## Behavioral Questions

### Q18: Describe your largest React project

**Expected answers**:
- Team size and organization
- Architectural decisions made
- Challenges overcome
- Lessons learned
- Performance optimizations
- Testing strategy
- Deployment process

---

### Q19: How do you approach debugging a slow React app?

**Process**:
1. Use React DevTools Profiler
2. Check for unnecessary re-renders
3. Measure component render times
4. Analyze bundle size (webpack/vite analyzer)
5. Use performance timeline in DevTools
6. Check network tab for slow API calls
7. Optimize images, code splitting, lazy loading

---

### Q20: How do you handle a breaking change in a library update?

**Process**:
1. Read changelog carefully
2. Create feature branch
3. Update library and run tests
4. Fix breaking changes incrementally
5. Update documentation
6. Create PR for review
7. Communicate changes to team
8. Deploy to staging first

---

This guide covers enterprise-level React architecture concepts and interview preparation.
