# Store Rating Application - MVP

A full-stack web application for rating and reviewing stores with role-based access control. Built with React.js frontend and Express.js backend.

## 🛠 Tech Stack

- **Frontend**: React.js, Bootstrap 5, Axios
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator

## 🎯 Features

### Core Features (Implemented)
- ✅ **Authentication & Authorization** - JWT-based auth with role-based access
- ✅ **Three User Roles**: System Administrator, Normal User, Store Owner
- ✅ **User Registration** - Public signup for normal users
- ✅ **Store Management** - Admin can add stores, all users can view
- ✅ **Store Search** - Search by name and address
- ✅ **Rating System** - 1-5 star ratings for stores
- ✅ **Admin Dashboard** - User/store management with analytics
- ✅ **Owner Dashboard** - View ratings for owned stores
- ✅ **Form Validation** - Comprehensive client and server-side validation
- ✅ **Password Security** - Bcrypt hashing with strong password requirements

### Validation Rules (Simple Variant)
- **Name**: 3-60 characters
- **Email**: Standard email format
- **Password**: 8-16 chars, at least one uppercase and one special character
- **Address**: Max 400 characters

## 📁 Project Structure

```
roxilier_assignment/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── middleware/     # Auth & validation middleware
│   │   ├── models/         # Sequelize models
│   │   ├── routes/         # API routes
│   │   ├── migrations/     # Database migrations
│   │   ├── seeders/        # Sample data
│   │   └── server.js       # Express server entry
│   ├── package.json
│   └── .sequelizerc
├── frontend/               # React.js client
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context (auth)
│   │   ├── pages/          # Main pages
│   │   ├── services/       # API service layer
│   │   └── App.js          # Main app component
│   └── package.json
└── README.md
```

### 🐳 Using Docker

1. **Clone and start:**
```bash
git clone <repository-url>
cd roxilier_assignment
docker-compose up --build
```

2. **Setup database:**
```bash
# Run migrations
docker-compose exec backend npm run migrate

# Seed demo data
docker-compose exec backend npm run seed
```

3. **Access application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Database: localhost:5432

### 🔄 Reset Database

To reset the database to initial state:
```bash
reset.bat  # Windows
```

Or manually:
```bash
docker-compose down
docker volume rm roxilier_assignment_postgres_data
docker-compose up -d --build
docker-compose exec backend npm run migrate
docker-compose exec backend npm run seed
```

### ⚙️ Manual Setup (No Docker) (recommended)

#### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

#### 1. Database Setup
```bash
# Create PostgreSQL database
createdb store_rating_app

# Or using psql
psql -U postgres
CREATE DATABASE store_rating_app;
\\q
```

#### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create environment file (or use provided .env)
cp .env.example .env

# Edit .env file with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=store_rating_app
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your-super-secret-jwt-key

# Run migrations
npm run migrate

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

Backend will run on http://localhost:5000

#### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on http://localhost:3000

## 👥 Demo Accounts

The seed data includes these demo accounts:

### Admin Account
- **Email**: admin@storerating.com
- **Password**: Admin123!
- **Access**: Full system administration

### Store Owner Account
- **Email**: owner1@stores.com
- **Password**: Owner123!
- **Access**: Manage assigned stores, view ratings

### Normal User Accounts
- **Email**: john@customer.com
- **Password**: User123!
- **Email**: jane@shopper.com
- **Password**: User123!
- **Access**: Rate stores, view store listings

## 📊 Database Schema

### Users Table
```sql
users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  password_hash VARCHAR NOT NULL,
  address TEXT NOT NULL,
  role ENUM('admin', 'user', 'owner') DEFAULT 'user',
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### Stores Table
```sql
stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  email VARCHAR NOT NULL,
  address TEXT NOT NULL,
  owner_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### Ratings Table
```sql
ratings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  store_id INTEGER REFERENCES stores(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, store_id)
)
```

## 🔗 API Endpoints

### Authentication
```http
POST /api/auth/register
Body: { name, email, address, password }
Response: { user, token }

POST /api/auth/login
Body: { email, password }
Response: { user, token }

POST /api/auth/change-password
Headers: { Authorization: "Bearer <token>" }
Body: { currentPassword, password }

GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }
Response: { user }
```

### Stores
```http
GET /api/stores?search=&page=&sort=&order=
Response: { stores, pagination }

GET /api/stores/:id
Response: { store details with ratings }

POST /api/stores/:id/rate
Headers: { Authorization: "Bearer <token>" }
Body: { rating: 1-5 }
```

### Admin (Admin only)
```http
GET /api/admin/dashboard
Response: { totals, usersByRole, recentActivity }

GET /api/admin/users?search=&role=&page=&sort=&order=
Response: { users, pagination }

POST /api/admin/users
Body: { name, email, address, password, role }

GET /api/admin/stores?search=&page=&sort=&order=
Response: { stores, pagination }

POST /api/admin/stores
Body: { name, email, address, owner_id? }

DELETE /api/admin/users/:id
DELETE /api/admin/stores/:id
```

### Owner (Owner/Admin only)
```http
GET /api/owner/dashboard
Response: { summary, stores }

GET /api/owner/stores
Response: { stores owned by current user }

GET /api/owner/stores/:id/ratings?page=&sort=&order=
Response: { store, ratings, statistics, pagination }
```

## 🧪 Testing the Application

### Manual Testing Checklist

#### Authentication Flow
- [x] Register new user account
- [x] Login with demo accounts
- [x] Access protected routes
- [x] Change password functionality

#### Store Rating Flow
- [x] View store listings (public)
- [x] Search stores by name/address
- [x] Submit rating (logged-in users)
- [x] Update existing rating
- [x] View average ratings

#### Role-Based Access
- [x] Admin: Create stores and users
- [x] Admin: View dashboard analytics
- [x] Owner: View store ratings
- [x] User: Rate stores only
- [x] Unauthorized access blocked

#### Data Validation
- [x] Email format validation
- [x] Password strength validation
- [x] Required field validation
- [x] Rating range validation (1-5)

## 🔧 Development Commands

### Backend
```bash
npm run dev          # Start development server with nodemon
npm start           # Start production server
npm run migrate     # Run database migrations
npm run seed        # Seed database with sample data
npm run db:reset    # Drop, create, migrate, and seed database
```

### Frontend
```bash
npm start           # Start development server
npm run build       # Build for production
npm test            # Run test suite
```

## 📮 Postman Collection

Import this collection to test the API endpoints:

```json
{
  "info": { "name": "Store Rating API" },
  "variable": [
    { "key": "baseUrl", "value": "http://localhost:5000/api" },
    { "key": "token", "value": "" }
  ],
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"address\": \"123 Test Street\",\n  \"password\": \"Test123!\"\n}"
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"admin@storerating.com\",\n  \"password\": \"Admin123!\"\n}"
            }
          }
        }
      ]
    },
    {
      "name": "Stores",
      "item": [
        {
          "name": "Get Stores",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/stores"
          }
        },
        {
          "name": "Rate Store",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/stores/1/rate",
            "header": [
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"rating\": 5\n}"
            }
          }
        }
      ]
    }
  ]
}
```

## 🔒 Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Server-side validation with express-validator
- **Role-based Access Control**: Middleware for endpoint protection
- **SQL Injection Prevention**: Sequelize ORM parameterized queries
- **XSS Protection**: Input sanitization and validation

## 📋 Testing & Development

### 🧪 Testing Resources

1. **Postman Collection**: Import `Store_Rating_API.postman_collection.json`
   - Complete API endpoint testing
   - Pre-configured requests with examples
   - Environment variables for easy switching

2. **Testing Guide**: See `TESTING.md` for comprehensive testing checklist
   - Manual testing procedures
   - Security testing guidelines
   - Performance benchmarks
   - Browser compatibility matrix

3. **Demo Scripts**:
   - `start.bat` - One-click Windows setup
   - `reset.bat` - Database reset utility

### 🛠 Development Tools

```bash
# Backend development
cd backend
npm run dev          # Start with nodemon
npm run migrate      # Run database migrations
npm run seed         # Seed demo data
npm run migrate:undo # Undo last migration

# Frontend development  
cd frontend
npm start           # Start React development server
npm run build       # Build for production

# Docker management
docker-compose up --build    # Build and start all services
docker-compose down          # Stop all services
docker-compose logs -f       # View live logs
```

## 📦 Additional Files

- **Docker Configuration**: 
  - `docker-compose.yml` - Multi-container orchestration
  - `backend/Dockerfile` - Backend container setup
  - `frontend/Dockerfile` - Frontend container setup
  - `.env` - Environment variables (pre-configured)

- **Database**:
  - Migration files in `backend/src/migrations/`
  - Seed files in `backend/src/seeders/`
  - Model definitions in `backend/src/models/`

- **API Documentation**: 
  - Postman collection with all endpoints
  - Request/response examples
  - Authentication workflows

## 🚀 Production Deployment

For production deployment:

1. **Environment Variables**: Update `.env` with production values
2. **Database**: Use managed PostgreSQL service
3. **Build Frontend**: `npm run build` in frontend directory
4. **Security**: 
   - Enable HTTPS
   - Use strong JWT secrets
   - Configure CORS for production domains
   - Set up proper firewall rules

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
- **SQL Injection Protection**: Sequelize ORM with parameterized queries
- **Rate Limiting**: API rate limiting middleware
- **CORS Configuration**: Controlled cross-origin requests
- **Helmet**: Security headers middleware

## 🌟 Key Implementation Highlights

### Simple Name Validation
This implementation uses **Simple validation** (3-60 characters) instead of the strict 20-60 character requirement for better user experience.

### Role-Based Access Control
- **Middleware-based**: Reusable auth middleware
- **Route Protection**: Different access levels per endpoint
- **Frontend Guards**: React route protection

### Responsive Design
- **Bootstrap 5**: Modern, mobile-first design
- **Adaptive Layout**: Works on desktop and mobile
- **Interactive UI**: Real-time feedback and loading states

## 🚀 Production Deployment

### Environment Variables
```bash
NODE_ENV=production
PORT=5000
DB_HOST=your-db-host
DB_NAME=your-db-name
DB_USER=your-db-user
DB_PASSWORD=your-db-password
JWT_SECRET=your-secure-jwt-secret
CORS_ORIGIN=https://your-frontend-domain.com
```

### Database Migration
```bash
npm run migrate
npm run seed  # Optional: for demo data
```

**Built with ❤️ for the Store Rating MVP Challenge**