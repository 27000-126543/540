import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from './store/useUserStore';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import CreateProject from './pages/CreateProject';
import Mentors from './pages/Mentors';
import Investors from './pages/Investors';
import UserDetail from './pages/UserDetail';
import Roadshows from './pages/Roadshows';
import BookRoadshow from './pages/BookRoadshow';
import RoadshowDetail from './pages/RoadshowDetail';
import Investment from './pages/Investment';
import Equity from './pages/Equity';
import Community from './pages/Community';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import Points from './pages/Points';
import Admin from './pages/Admin';
import Profile from './pages/Profile';
import Home from './pages/Home';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isLogin = useUserStore(state => state.isLogin);
  if (!isLogin) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="home" element={<Home />} />
          
          <Route path="projects" element={<Projects />} />
          <Route path="projects/create" element={<CreateProject />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          
          <Route path="mentors" element={<Mentors />} />
          <Route path="mentors/:id" element={<UserDetail userType="mentor" />} />
          
          <Route path="investors" element={<Investors />} />
          <Route path="investors/:id" element={<UserDetail userType="investor" />} />
          
          <Route path="roadshows" element={<Roadshows />} />
          <Route path="roadshows/book" element={<BookRoadshow />} />
          <Route path="roadshows/:id" element={<RoadshowDetail />} />
          
          <Route path="investment" element={<Investment />} />
          <Route path="equity" element={<Equity />} />
          
          <Route path="community" element={<Community />} />
          <Route path="community/post/new" element={<CreatePost />} />
          <Route path="community/post/:id" element={<PostDetail />} />
          
          <Route path="points" element={<Points />} />
          
          <Route path="admin" element={<Admin />} />
          
          <Route path="profile" element={<Profile />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
