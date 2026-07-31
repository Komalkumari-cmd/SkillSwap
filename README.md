# SkillSwap - Student Knowledge Exchange Platform

A desktop application for students to ask doubts, share video explanations, and book in-person doubt clarification sessions.

## Technology Stack

### Backend (Server)
- **Framework**: Spring Boot 3.2.1 (MVC Architecture)
- **Database**: H2 (development) / PostgreSQL (production)
- **ORM**: JPA/Hibernate
- **Security**: Spring Security + JWT
- **Build Tool**: Maven

### Frontend (Client)
- **Framework**: JavaFX 21
- **HTTP Client**: Java 17 HttpClient
- **JSON**: Gson
- **Build Tool**: Maven

## Project Structure

```
skillSwap/
├── server/                    # Spring Boot REST API
│   └── src/main/java/com/skillswap/server/
│       ├── domain/
│       │   ├── entity/       # JPA Entities (User, Doubt, Answer, Slot, Booking)
│       │   └── repository/   # Spring Data JPA Repositories
│       ├── service/          # Service interfaces and implementations
│       ├── controller/       # REST Controllers
│       ├── dto/              # Data Transfer Objects
│       └── config/           # Spring Configuration
│
└── client/                   # JavaFX Desktop Application
    └── src/main/java/com/skillswap/client/
        ├── view/             # JavaFX Views (Login, Doubt List, Booking)
        ├── model/            # Client-side DTOs
        └── api/              # REST API Client

```

## Features

### Major Features (4)
1. **Doubt Management** - Post doubts with tags, course info; view, upvote, filter by course/status
2. **Video Answers** - Submit video explanations (URL or file upload), upvote answers
3. **Session Booking** - Book in-person sessions with mentors, view available slots
4. **Slot Management** - Mentors publish availability with conflict detection

### Minor Features (4)
1. **Search & Filter** - Search doubts by course, tags, status
2. **Notifications** - Alerts for new answers, booking confirmations
3. **Reputation System** - Karma points from upvotes, badges
4. **Moderation** - Close/resolve doubts, flag spam

## Setup & Run

### Prerequisites
- JDK 17 or higher
- Maven 3.8+
- PostgreSQL (optional, for production)

### 1. Build the Project

```powershell
# From root directory
mvn clean install
```

### 2. Run the Server

```powershell
cd server
mvn spring-boot:run
```

Server will start at `http://localhost:8080`
- H2 Console: `http://localhost:8080/h2-console`
- API Docs: `http://localhost:8080/api/*`

### 3. Run the Client

```powershell
cd client
mvn javafx:run
```

JavaFX application will launch.

## Database Configuration

### Development (H2 - In-Memory)
Already configured in `application.properties`. No additional setup needed.

### Production (PostgreSQL)

1. Create database:
```sql
CREATE DATABASE skillswap;
```

2. Update `server/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/skillswap
spring.datasource.username=your_username
spring.datasource.password=your_password
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Doubts
- `GET /api/doubts` - Get all doubts
- `GET /api/doubts/{id}` - Get doubt by ID
- `POST /api/doubts` - Create new doubt
- `PUT /api/doubts/{id}/upvote` - Upvote doubt
- `PUT /api/doubts/{id}/status` - Update doubt status

### Answers
- `GET /api/answers/doubt/{doubtId}` - Get answers for doubt
- `POST /api/answers` - Submit answer

### Slots
- `GET /api/slots` - Get available slots
- `POST /api/slots` - Create slot (mentor)

### Bookings
- `POST /api/bookings` - Book a slot
- `GET /api/bookings/student/{id}` - Get student's bookings

## Design Patterns to Implement

### Required Patterns (per rubrics)
- **Creational**: Factory/Builder for Notification, Slot creation
- **Structural**: Adapter for video storage (local/cloud)
- **Behavioral**: Strategy for notifications, Observer for events

### MVC Architecture
- **Model**: JPA Entities + Domain logic
- **View**: JavaFX UI components
- **Controller**: Spring REST Controllers + JavaFX Controllers

## Design Principles Applied

1. **SRP** - Service classes have single responsibilities
2. **OCP** - Strategy pattern allows extension without modification
3. **LSP** - Interface implementations are substitutable
4. **ISP** - Separate interfaces for Upvotable, Commentable
5. **DIP** - Depend on abstractions (service interfaces)

## Team Collaboration

- Use feature branches: `feature/doubt-management`, `feature/booking-system`
- Each member owns 1 major + 1 minor use case
- Merge all features into `main` branch
- Push to public GitHub repository

## Submission Checklist

- [ ] UML Diagrams (Use Case, Class, 4 Activity, 4 State)
- [ ] Design patterns implemented and documented
- [ ] MVC architecture enforced
- [ ] Database with sample data
- [ ] Screenshots with white background
- [ ] GitHub repository (public)
- [ ] Individual contributions documented
- [ ] PDF report with PESU template

## Current Status

✅ Project structure created  
✅ Spring Boot server configured  
✅ JavaFX client configured  
✅ Basic entities and DTOs defined  
✅ REST controllers with stub endpoints  
✅ Sample UI views (Login, Doubt List, Booking)  

🔄 **Next Steps**: Implement service logic, add design patterns, create diagrams, populate sample data

## License

Academic project for Object-Oriented Analysis & Design course.
