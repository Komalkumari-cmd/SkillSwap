# SkillSwap Frontend

A modern React-based frontend for the SkillSwap peer-to-peer learning platform.

## Features

- User authentication (Login/Register)
- Doubt posting and management
- Real-time doubt status updates
- Upvoting system
- Course filtering
- Responsive design

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Running SkillSwap backend server on port 8080

### Installation

```bash
npm install
```

### Running Development Server

```bash
npm start
```

The application will open at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The production files will be generated in the `dist/` directory.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── Doubts/
│   │   │   ├── DoubtList.js
│   │   │   ├── DoubtForm.js
│   │   │   └── DoubtDetail.js
│   │   ├── Layout/
│   │   │   ├── Navbar.js
│   │   │   └── Footer.js
│   │   └── Common/
│   │       └── ProtectedRoute.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── App.css
│   └── index.js
├── package.json
└── webpack.config.js
```

## API Integration

The frontend connects to the backend API at `http://localhost:8080/api`

### Endpoints Used

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/doubts` - Get all doubts
- `POST /api/doubts` - Create a doubt
- `GET /api/doubts/{id}` - Get doubt details
- `PUT /api/doubts/{id}/upvote` - Upvote a doubt
- `PUT /api/doubts/{id}/status` - Update doubt status
- `DELETE /api/doubts/{id}` - Delete a doubt
