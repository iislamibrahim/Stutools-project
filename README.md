# StudentTools - Graduation Project

StudentTools is a comprehensive web platform designed to help university students, graduates, and freelancers easily swap, rent, and buy academic tools, equipment, and materials. The platform aims to reduce financial burdens on students, foster a collaborative academic community, and promote sustainability through the reuse of academic resources.

## 🚀 Features

### For Users (Students & Graduates)
*   **Dual Registration System:** Users can sign up as Students (using a university ID) or Graduates/Freelancers (using a National ID).
*   **Virtual Economy & Points System:** An integrated points system allows users to swap items without spending real money. Points can be earned, bought, or traded.
*   **Flexible Transactions:** Users can pay using Cash, Visa, Points, or through direct Item-for-Item Swaps.
*   **Real-time Chat:** An integrated messaging system allows users to communicate securely regarding their swap requests.
*   **Identity Verification:** A robust verification process ensures that users are legitimate students or professionals, adding a layer of trust.
*   **Reviews & Ratings:** Users can rate their swap experiences and review others, building a trusted community.
*   **Premium Memberships:** Users can subscribe to premium plans for benefits like reduced commission rates and featured listings.

### For Administrators
*   **Comprehensive Dashboard:** Live analytics and statistics on total swaps, commission revenue, active users, and platform growth.
*   **User Management:** Admins can view, suspend, activate, and permanently remove users, as well as manage their points and verification statuses.
*   **Listings & Swap Moderation:** Full control over all tool listings and active swap requests, including the ability to force complete or cancel transactions.
*   **Dispute Resolution:** A dedicated interface to review user complaints and evidence, and resolve disputes fairly.
*   **System Settings:** Dynamic control over system parameters like commission rates, point values (EGP), and auto-cancellation timers.

## 🛠️ Technology Stack

### Backend
*   **Framework:** ASP.NET Core Web API (.NET 8)
*   **Database ORM:** Entity Framework Core
*   **Database:** SQL Server
*   **Architecture:** RESTful API architecture with a structured Service Layer and Endpoints.

### Frontend
*   **Framework:** React.js (built with Vite)
*   **Styling:** Tailwind CSS for a modern, highly responsive, and dynamic UI.
*   **State Management:** React Hooks (useState, useEffect).

## 📂 Project Structure

*   `StudentsTools/`: The ASP.NET Core backend solution.
    *   `Models/`: Entity definitions and database schemas.
    *   `Endpoints/`: API route definitions (User, Admin, Tools, Swaps, Auth).
    *   `Services/`: Business logic handling transactions, matches, and analytics.
    *   `Data/`: Entity Framework `AppDbContext`.
*   `students front/`: The React.js frontend application.
    *   `src/components/`: Reusable UI components (Modals, Dashboards, Cards).
    *   `src/api/`: Centralized API service for communicating with the backend.

## 💡 How to Introduce This Project (Presentation Tips)

When presenting this project to your graduation committee, focus on these key selling points:

1.  **The Problem it Solves:** Highlight the high cost of academic tools (e.g., engineering tools, medical kits, art supplies) and how they often sit unused after a semester. Your platform actively solves this real-world economic problem.
2.  **Sustainability:** Emphasize how swapping and reusing tools reduces waste and promotes a circular economy on campus.
3.  **The Virtual Economy:** Present the Points System as an innovative feature that bypasses the need for students to have cash on hand, allowing them to extract value from items they no longer need.
4.  **Security & Trust:** Show off the ID Verification system and the "Double Confirmation" requirement for swaps to prove you have considered edge cases and user safety.
5.  **Admin Capabilities:** Demonstrate the Admin Dashboard live. Committees love seeing that a project is not just a user-facing facade, but a fully manageable system with analytics, moderation tools, and dynamic settings.

## ⚙️ Running Locally

### Backend
1. Navigate to the backend directory: `cd StudentsTools`
2. Update the `appsettings.json` with your local database connection string if necessary.
3. Run the application: `dotnet run` (Runs on `http://localhost:5000`)

### Frontend
1. Navigate to the frontend directory: `cd "students front"`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
