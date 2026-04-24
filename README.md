# Bethesda Schedule - Project Management Tool

A comprehensive project management application inspired by Trello, featuring all the core functionalities of modern task management platforms.

## 🔥 Features Implemented

### ✅ **Project Management Core**
- **Drag & Drop Between Lists + Reorder Smooth**
- **Real-time Position Saving**
- **Checklists with Strikethrough**
- **User Assignment & Avatars**
- **Add Multiple Lists Dynamically**

### ✅ **User Management**
- **Administrator User Invitations** - Send email invitations to team members
- **User Authentication** - Login/signup system
- **User Profiles** - Avatar display with initials

### ✅ **Customization**
- **Custom Background Images** - Upload and set custom background photos
- **Background Reset** - Return to default gradient background
- **Responsive Design** - Works on desktop and mobile devices

### ✅ **UI/UX**
- **Bethesda Branding** - Professional Bethesda Schedule logo and colors
- **Trello-inspired Interface** - Clean, intuitive design
- **Smooth Animations** - Professional drag and drop interactions

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

## 📱 Usage

### Authentication
1. Visit the login page (automatically redirected if not logged in)
2. Enter any email/password combination (mock authentication)
3. Click "Sign In" to access the board

### Board Navigation
- **View cards**: Click on any card to open its details
- **Drag cards**: Click and drag cards between lists or reorder within lists
- **Drag lists**: Click and drag list headers to reorder lists
- **Add lists**: Click "+ Add another list" to create new lists

### User Management (Admin)
- **Invite users**: Click "Invite User" in the header
- **Send invitations**: Enter email addresses to invite team members

### Customization
- **Change background**: Click "Change Background" to upload a custom image
- **Reset background**: Click "Reset Background" to return to default

## 🛠️ Technical Implementation

### Technologies Used
- **Next.js 16**: React framework with pages router
- **React 19**: Latest React with concurrent features
- **@dnd-kit/core & @dnd-kit/sortable**: Modern drag-and-drop library
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API calls

### Key Components
- **Board.js**: Main board component with drag-and-drop logic
- **Card Modal**: Detailed card editing interface
- **Authentication**: Login/signup system
- **Mock Data**: Sample data for demonstration

### Drag & Drop Architecture
- **Sensors**: Pointer and keyboard sensors for accessibility
- **Collision Detection**: Closest corners algorithm for precise dropping
- **Overlay**: Visual feedback during drag operations
- **State Management**: Immediate local state updates

## 🔧 API Endpoints (Expected)

The frontend is designed to work with a backend API. Expected endpoints:

```
POST   /auth/login
POST   /auth/register
GET    /lists
GET    /cards
PUT    /cards/:id
PUT    /cards/reorder
PUT    /lists/reorder
POST   /cards
DELETE /cards/:id
```

## 🎨 Styling

The application uses Trello's official color palette:
- **Primary Blue**: `#0079bf`
- **Dark Blue**: `#026aa7`
- **Light Gray**: `#ebecf0`
- **White Cards**: Clean white backgrounds
- **Subtle Shadows**: Professional depth and hierarchy

## 🚀 Future Enhancements

- Real backend integration
- User registration
- Board management (create/edit boards)
- Due dates and notifications
- Comments and activity feed
- File attachments
- Labels and tags
- Search functionality
- Mobile responsiveness improvements

## 📝 Notes

- **Mock Data**: Currently uses mock data for demonstration
- **No Backend Required**: App works standalone with local state
- **Real-time**: Position changes are saved immediately to localStorage
- **Responsive**: Designed for desktop, mobile optimization pending

---

Built with ❤️ using Next.js and modern React patterns.
