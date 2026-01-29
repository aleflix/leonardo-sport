# Leonardo Sport Community Platform - Agent Instructions

## Project Overview

Full-stack web application for managing sport community events at Leonardo. Built with NestJS backend and React frontend.

## Tech Stack

**Backend:**
- NestJS (Node.js framework)
- TypeORM for database operations
- PostgreSQL (production) / SQLite (development)
- Passport + JWT for authentication
- Stripe for payments

**Frontend:**
- React 19 with TypeScript
- Vite as build tool
- TailwindCSS for styling
- React Router for navigation
- Zustand for state management
- Axios for API calls

## Architecture Patterns

### Backend Structure
```
backend/src/
├── auth/          # Authentication (JWT strategy, guards)
├── users/         # User management
├── events/        # Event management
├── categories/    # Sport categories
├── bookings/      # Event registrations
└── app.module.ts  # Root module with all imports
```

### Frontend Structure
```
frontend/src/
├── pages/         # Route components
├── api/           # Axios configuration
├── store/         # Zustand stores
└── App.tsx        # Main router
```

### Entity Relationships
- User (1) -> (N) Booking
- Event (1) -> (N) Booking
- Category (1) -> (N) Event
- User has roles: 'user' | 'sport_champion' | 'admin'
- Booking has status: 'pending' | 'confirmed' | 'cancelled'

## Development Commands

```bash
# Backend
cd backend
npm install
npm run start:dev    # Runs on http://localhost:3000

# Frontend
cd frontend
npm install
npm run dev          # Runs on http://localhost:5173

# Type checking
cd backend && npm run build
cd frontend && npm run build
```

## Important Conventions

### API Endpoints
- Follow REST conventions: GET, POST, PATCH, DELETE
- All endpoints prefixed with module name (e.g., `/users`, `/events`, `/bookings`)
- Protected routes use `@UseGuards(JwtAuthGuard)`
- Admin routes should use role-based guards

### Authentication
- Login returns JWT token
- Frontend stores token in Zustand authStore
- All authenticated requests include `Authorization: Bearer <token>` header
- Token includes user id and role

### Database
- TypeORM entities use `@Entity()` decorator
- Relationships defined with `@ManyToOne`, `@OneToMany` decorators
- Use DTOs for validation with class-validator decorators
- Migrations should be generated and run for schema changes

### Frontend State
- Zustand store in `store/authStore.ts` manages auth state
- API calls centralized in `api/axios.ts` with interceptors
- Use Axios for all HTTP requests
- Error handling shows user-friendly messages

### Styling
- TailwindCSS utility classes
- Responsive design with mobile-first approach
- Lucide React for icons

## Gotchas

1. **CORS**: Backend must enable CORS for frontend origin (http://localhost:5173)
2. **Environment Variables**:
   - Backend needs `JWT_SECRET`, `STRIPE_SECRET_KEY`
   - Frontend needs `VITE_API_URL`, `VITE_STRIPE_PUBLIC_KEY`
3. **TypeORM Sync**: Only use `synchronize: true` in development
4. **Password Hashing**: Use bcrypt, never store plain passwords
5. **Booking Validation**: Check event capacity before creating booking
6. **Payment Flow**: Create booking first, then process payment, update status on success

## Testing

- Backend tests use Jest (configured but not yet implemented)
- Frontend tests use Vitest (configured but not yet implemented)
- For now, manual testing via browser required
- Document browser verification in progress.txt

## Next Steps (Iteration 5+)

Focus on user-facing features first:
1. User profile page (view/edit)
2. My bookings page (list/cancel)
3. Event registration flow
4. Stripe payment integration
5. Admin dashboard
6. PWA configuration

Keep changes focused on one user story at a time.
