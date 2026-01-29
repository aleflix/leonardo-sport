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
- User (1) -> (N) SportChampionCandidacy (requests to become Sport Champion)
- Event (1) -> (N) Booking
- Category (1) -> (N) Event
- Site (1) -> (N) Event
- Site (1) -> (N) User (primary site)
- Event (1) -> (N) EventUpdate (aggiornamenti/galleria)
- Event (1) -> (N) EventPhoto (galleria fotografica)
- Booking (1) -> (N) Guest (accompagnatori/ospiti esterni)
- User has roles: 'user' | 'sport_champion' | 'admin'
- User has types: 'dipendente' | 'somministrato' | 'personale_esterno' | 'tirocinante' | 'consulente' | 'accompagnatore'
- Booking has status: 'pending' | 'confirmed' | 'cancelled'
- Booking has paymentStatus: 'pending' | 'completed' | 'refunded'
- SportChampionCandidacy has status: 'pending' | 'approved' | 'rejected'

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
- Sport Champion routes use role-based guards for event management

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
- **Brand Colors (Gradient)**: Navy Blue (#003366) → Teal (#00A3A3) → Lime Green (#7CB342)
- **Logo**: SPORT NETWORK with gradient wordmark (see [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md))
- Refer to [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md) for complete design specifications

## Gotchas

1. **CORS**: Backend must enable CORS for frontend origin (http://localhost:5173)
2. **Environment Variables**:
   - Backend needs `JWT_SECRET`, `STRIPE_SECRET_KEY`, `SMTP_*` for emails
   - Frontend needs `VITE_API_URL`, `VITE_STRIPE_PUBLIC_KEY`
3. **TypeORM Sync**: Only use `synchronize: true` in development
4. **Password Hashing**: Use bcrypt, never store plain passwords
5. **Booking Validation**: Check event capacity before creating booking AND check user type eligibility
6. **Payment Flow**: Create booking first, then process payment, update status on success
7. **Refunds**: Automatic refunds via Stripe when booking/event cancelled
8. **Roles**: Three roles - 'user' (default), 'sport_champion' (can edit specific events), 'admin' (full access)
9. **User Types**: Six types - dipendente, somministrato, personale_esterno, tirocinante, consulente, accompagnatore
10. **Guests/Accompaniers**: External guests must be linked to a registered user (sponsor)
11. **Email Notifications**: All transactional emails must include calendar invite (.ics) and be sent from sportnetwork_cc@leonardo.com
12. **PWA**: Service worker caching strategy for offline support
13. **Push Notifications**: Web Push only works on installed PWAs (especially iOS)
14. **Multi-Site**: Events can be associated with multiple sites, users have a primary site
15. **Terms Acceptance**: Users must accept Regolamento + Liberatoria + Privacy Policy on registration
16. **Sport Champion Candidacy**: Users can self-apply to become Sport Champions, admin approves
17. **Historical Data**: Migration must include past events WITH their photo galleries intact

## Testing

- Backend tests use Jest (configured but not yet implemented)
- Frontend tests use Vitest (configured but not yet implemented)
- For now, manual testing via browser required
- Document browser verification in progress.txt

## Commercial Offer Requirements

This project is based on the commercial offer "Leonardo - Sviluppo Community Sport.pdf" from L45 Srl.

**Key Deliverables from Offer:**
- Frontend: Web + PWA (Progressive Web App) for app-like experience
- Backoffice: Admin panel for users, categories, events, gallery management
- Backend: API REST with Stripe payments (Card, Apple Pay, Google Pay, PayPal)
- Email notifications: Transactional + digest + calendar invites (.ics)
- Web Push notifications for PWA
- Data migration from legacy system
- Documentation: User Manual + Admin Manual
- Training: Key-User materials + train-the-trainer program
- UAT Testing and Go-Live support

**Timeline:** 8 weeks from kick-off (W1-W8)
**Budget:** €7,000 development + €4,680/year hosting

## Additional Requirements from Client Email (2026-01-29)

**Geographic Expansion:**
- Current sites: Cascina Costa, Vergiate, Sesto Calende (Varesotto)
- Priority expansion: Brindisi, Frosinone, Anagni
- Future consideration: Benevento, Tessera, Pisa

**Sport Categories (from flyer):**
- Trekking
- Beach Volley
- Padel
- Calcetto
- Running
- Sci/Snowboard

**User Types Extended:**
Not only Leonardo Elicotteri employees, but also:
- Somministrati (temporary workers)
- Personale esterno (external staff)
- Tirocinanti (interns)
- Consulenti (consultants)
- Accompagnatori/ospiti (external guests/accompaniers of registered users)

**Sport Champion Self-Candidacy:**
- Users can apply to become Sport Champions
- Admin approval workflow required
- Sport Champions manage event galleries and updates

**Legal & Compliance:**
- Regolamento Sport Network (terms of service)
- Liberatoria (liability waiver)
- Privacy Policy (GDPR)
- Must be reviewed with Legal and HR teams
- Mandatory acceptance on registration

**Email:**
- System email: sportnetwork_cc@leonardo.com

## Next Steps (User Stories Order)

**Phase 0: Foundation Verification (US-001 to US-004)** - START HERE
- Verify and complete backend auth foundation
- Verify and complete core modules (users, events, categories)
- Verify and complete frontend foundation with brand colors
- Verify and complete bookings module + seeding

**Phase 1: Core User Features (US-005 to US-010)**
- User profile (view/edit)
- My bookings (list/cancel)
- Event browsing and registration

**Phase 2: Payments & Notifications (US-011, US-012, US-017, US-018, US-019, US-020)** (priorities 11-20)
- Stripe integration (frontend + backend)
- Calendar invites (.ics)
- Email digest and reminders
- Web Push notifications
- Automated refunds

**Phase 3: Admin & Sport Champions (US-013, US-014, US-015, US-016, US-022)** (priorities 13-16, 22)
- Admin dashboard and user management
- Event management
- Gallery & updates (Sport Champions)
- Basic reporting

**Phase 4: Multi-Site, External Users, Terms (US-026, US-027, US-028, US-029, US-030)** (priorities 26-30)
- Multi-site support
- External participants & guests
- Terms, privacy, waiver acceptance
- Category seeding
- Email configuration

**Phase 5: PWA & Finalization (US-021, US-023, US-024, US-025)** (priorities 21, 23-25)
- Data migration tools
- PWA configuration
- Documentation and training materials

Keep changes focused on one user story at a time.
