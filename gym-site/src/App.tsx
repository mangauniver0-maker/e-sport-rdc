import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/lib/auth';

// Public pages
import Home from '@/pages/Home';
import About from '@/pages/About';
import Programs from '@/pages/Programs';
import Coaches from '@/pages/Coaches';
import Schedule from '@/pages/Schedule';
import Subscriptions from '@/pages/Subscriptions';
import Gallery from '@/pages/Gallery';
import News from '@/pages/News';
import NewsDetail from '@/pages/NewsDetail';
import Contact from '@/pages/Contact';
import Inscription from '@/pages/Inscription';

// Admin pages
import AdminLogin from '@/pages/admin/AdminLogin';
import Dashboard from '@/pages/admin/Dashboard';
import AdminMembers from '@/pages/admin/AdminMembers';
import AdminMemberForm from '@/pages/admin/AdminMemberForm';
import AdminSubscriptions from '@/pages/admin/AdminSubscriptions';
import AdminPayments from '@/pages/admin/AdminPayments';
import AdminCoaches from '@/pages/admin/AdminCoaches';
import AdminPrograms from '@/pages/admin/AdminPrograms';
import AdminSchedule from '@/pages/admin/AdminSchedule';
import AdminGallery from '@/pages/admin/AdminGallery';
import AdminNews from '@/pages/admin/AdminNews';
import AdminMessages from '@/pages/admin/AdminMessages';
import AdminSettings from '@/pages/admin/AdminSettings';

import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/programs" component={Programs} />
      <Route path="/coaches" component={Coaches} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/subscriptions" component={Subscriptions} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/news" component={News} />
      <Route path="/news/:id" component={NewsDetail} />
      <Route path="/contact" component={Contact} />
      <Route path="/inscription" component={Inscription} />

      {/* Admin routes */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={Dashboard} />
      <Route path="/admin/members/new" component={AdminMemberForm} />
      <Route path="/admin/members/:id" component={AdminMemberForm} />
      <Route path="/admin/members" component={AdminMembers} />
      <Route path="/admin/subscriptions" component={AdminSubscriptions} />
      <Route path="/admin/payments" component={AdminPayments} />
      <Route path="/admin/coaches" component={AdminCoaches} />
      <Route path="/admin/programs" component={AdminPrograms} />
      <Route path="/admin/schedule" component={AdminSchedule} />
      <Route path="/admin/gallery" component={AdminGallery} />
      <Route path="/admin/news" component={AdminNews} />
      <Route path="/admin/messages" component={AdminMessages} />
      <Route path="/admin/settings" component={AdminSettings} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
