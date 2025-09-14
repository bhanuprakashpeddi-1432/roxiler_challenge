# Testing Guide

## Manual Testing Checklist

### 1. Authentication Tests

#### Registration
- [ ] Register new user with valid data
- [ ] Try registration with duplicate email (should fail)
- [ ] Try registration with weak password (should fail)
- [ ] Try registration with invalid email format (should fail)

#### Login
- [ ] Login with valid credentials
- [ ] Try login with wrong password (should fail)
- [ ] Try login with non-existent email (should fail)
- [ ] Verify JWT token is stored and used for subsequent requests

### 2. Public Store Browsing

#### Store List
- [ ] View stores without authentication
- [ ] Search stores by name
- [ ] Filter stores by various criteria
- [ ] Verify pagination works
- [ ] Sort stores by name, rating, date

#### Store Details
- [ ] View individual store details
- [ ] See store ratings and reviews
- [ ] Verify average rating calculation
- [ ] Check store information display

### 3. User Role Tests

#### Normal User
- [ ] Login as normal user (john@customer.com / User123!)
- [ ] Rate stores (1-5 stars)
- [ ] Update existing rating
- [ ] Cannot rate same store twice
- [ ] View own rating history
- [ ] Cannot access admin/owner areas

#### Store Owner
- [ ] Login as store owner (sarah@boutique.com / Owner123!)
- [ ] View owner dashboard
- [ ] See owned stores list
- [ ] View ratings for owned stores
- [ ] See detailed rating analytics
- [ ] Cannot access admin areas
- [ ] Cannot rate own stores

#### System Administrator
- [ ] Login as admin (admin@storerating.com / Admin123!)
- [ ] Access admin dashboard
- [ ] View system statistics
- [ ] Manage users (create, view, update)
- [ ] Manage stores (create, view, assign owners)
- [ ] View all ratings across system
- [ ] Create users with different roles

### 4. Security Tests

#### Authentication
- [ ] Access protected routes without token (should fail)
- [ ] Access admin routes as normal user (should fail)
- [ ] Access owner routes as normal user (should fail)
- [ ] Token expiration handling
- [ ] Password change functionality

#### Authorization
- [ ] Users can only rate stores they don't own
- [ ] Owners can only view their own store data
- [ ] Admins can access all data
- [ ] Proper error messages for unauthorized access

### 5. Data Validation Tests

#### Input Validation
- [ ] Rating must be 1-5 (test edge cases)
- [ ] Email format validation
- [ ] Required field validation
- [ ] SQL injection prevention
- [ ] XSS prevention

#### Business Logic
- [ ] Users cannot rate same store multiple times
- [ ] Store owners cannot rate their own stores
- [ ] Average rating calculation accuracy
- [ ] Rating count accuracy

### 6. API Testing with Postman

#### Setup
1. Import `Store_Rating_API.postman_collection.json`
2. Set base URL to `http://localhost:5000/api`
3. Test each endpoint

#### Authentication Flow
1. Register new user → should return user data
2. Login → should return JWT token
3. Use token for authenticated requests
4. Test token expiration

#### Endpoints to Test
- [ ] `POST /auth/register`
- [ ] `POST /auth/login`
- [ ] `GET /auth/me`
- [ ] `POST /auth/change-password`
- [ ] `GET /stores`
- [ ] `GET /stores/:id`
- [ ] `POST /stores/:id/rate`
- [ ] `GET /admin/dashboard`
- [ ] `GET /admin/users`
- [ ] `POST /admin/users`
- [ ] `GET /admin/stores`
- [ ] `POST /admin/stores`
- [ ] `GET /owner/dashboard`
- [ ] `GET /owner/stores`
- [ ] `GET /owner/stores/:id/ratings`

### 7. Frontend UI Tests

#### Responsive Design
- [ ] Test on mobile (< 768px)
- [ ] Test on tablet (768px - 1024px)
- [ ] Test on desktop (> 1024px)
- [ ] Verify Bootstrap components work correctly

#### Navigation
- [ ] Navbar updates based on user role
- [ ] Protected routes redirect to login
- [ ] Logout functionality works
- [ ] Breadcrumbs and navigation flow

#### Forms
- [ ] Form validation displays errors
- [ ] Success messages display correctly
- [ ] Loading states during API calls
- [ ] Form reset after submission

### 8. Performance Tests

#### Database
- [ ] Test with large number of stores (100+)
- [ ] Test with large number of ratings (1000+)
- [ ] Query performance for search/filtering
- [ ] Pagination performance

#### Frontend
- [ ] Page load times
- [ ] API response times
- [ ] Image loading performance
- [ ] Component rendering performance

### 9. Error Handling Tests

#### Network Errors
- [ ] API server down (frontend should show error)
- [ ] Database connection failed
- [ ] Timeout handling

#### Application Errors
- [ ] Invalid data handling
- [ ] Graceful error display
- [ ] Error logging functionality

## Demo Account Testing

Use these accounts for comprehensive testing:

### Admin Account
- Email: `admin@storerating.com`
- Password: `Admin123!`
- Test: All admin functions, user management, store management

### Store Owner Account
- Email: `sarah@boutique.com`
- Password: `Owner123!`
- Test: Store management, rating analytics, owner dashboard

### Normal User Account
- Email: `john@customer.com`
- Password: `User123!`
- Test: Store browsing, rating submission, user features

## Browser Compatibility

Test in multiple browsers:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (if available)
- [ ] Edge (latest)

## Mobile Testing

Test on various devices:
- [ ] iPhone (iOS Safari)
- [ ] Android (Chrome)
- [ ] Tablet (iPad/Android)

## Automated Testing Setup

For future development, consider adding:
- Jest for unit tests
- React Testing Library for component tests
- Supertest for API integration tests
- Cypress for end-to-end tests

## Performance Benchmarks

Target metrics:
- Page load time: < 2 seconds
- API response time: < 500ms
- Database query time: < 100ms
- Rating submission: < 1 second

## Bug Reporting Template

When finding issues, report:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Browser/device information
5. Screenshots/error messages
6. Severity level (Critical/High/Medium/Low)