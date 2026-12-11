import { lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import store from "./store/store";

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

import MainLayout from "./components/Layout/MainLayout";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { TrimesterPage } from "./pages/pregnancyTrimester/trimesterPage";
import { TrimesterAddEdit } from "./pages/pregnancyTrimester/trimesterAddEdit";
import { NutritionPlanPage } from "./pages/nutritions/nutritionPlanPage";
import { NutritionPlanAddEdit } from "./pages/nutritions/nutritionPlanAddEdit";
import { MealPlanPage } from "./pages/mealPlans/mealPlanPage";
import { MealPlanAddEdit } from "./pages/mealPlans/mealPlanAddEdit";
/* ===================== NEW PAGES ===================== */
const FAQPage = lazy(() =>
  import("./pages/faq/faqPage").then((m) => ({ default: m.FAQPage })),
);
const MusicPage = lazy(() =>
  import("./pages/musics/musicPage").then((m) => ({ default: m.MusicPage })),
);
const AppointmentPage = lazy(() =>
  import("./pages/appointments/appointmentPage").then((m) => ({
    default: m.AppointmentPage,
  })),
);
const DailyMotivationPage = lazy(() =>
  import("./pages/daily-motivation/dailyMotivationPage").then((m) => ({
    default: m.DailyMotivationPage,
  })),
);
const PackagesPage = lazy(() =>
  import("./pages/packages/packagesPage").then((m) => ({
    default: m.PackagesPage,
  })),
);
const PatientPlansPage = lazy(() =>
  import("./pages/patientPlans/PatientPlansPage").then((m) => ({
    default: m.PatientPlansPage,
  })),
);
const NotificationsPage = lazy(() =>
  import("./pages/notifications/notificationsPage").then((m) => ({
    default: m.NotificationsPage,
  })),
);
/* ===================== PATIENTS & DOCTORS ===================== */
const PatientsPage = lazy(() =>
  import("./pages/patients/patientsPage").then((m) => ({
    default: m.PatientsPage,
  })),
);
const PatientDetailPage = lazy(() =>
  import("./pages/patients/patientDetailPage").then((m) => ({
    default: m.PatientDetailPage,
  })),
);
const DoctorsPage = lazy(() =>
  import("./pages/doctors/doctorsPage").then((m) => ({
    default: m.DoctorsPage,
  })),
);
const DoctorDetailPage = lazy(() =>
  import("./pages/doctors/doctorDetailPage").then((m) => ({
    default: m.DoctorDetailPage,
  })),
);
const HospitalsPage = lazy(() => import("./pages/hospitals/hospitalsPage"));
const LabsPage = lazy(() => import("./pages/labs/labsPage"));
/* ===================== AUTH & DASHBOARD ===================== */
const Login = lazy(() =>
  import("./pages/Login").then((m) => ({ default: m.Login })),
);
const Profile = lazy(() =>
  import("./pages/Profile").then((m) => ({ default: m.Profile })),
);
const Dashboard = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.AdminDashboard })),
);
/* ===================== TIPS ===================== */
const TipsPage = lazy(() =>
  import("./pages/tips/tipsPage").then((m) => ({ default: m.TipsPage })),
);
const TipsAddEdit = lazy(() =>
  import("./pages/tips/tipsAddEdit").then((m) => ({
    default: m.TipsAddEdit,
  })),
);
/* ===================== USERS ===================== */
const UserPage = lazy(() =>
  import("./pages/users/userPage").then((m) => ({ default: m.UserPage })),
);
const UserAddEdit = lazy(() =>
  import("./pages/users/userAddEdit").then((m) => ({
    default: m.UserAddEdit,
  })),
);
/* ===================== EXPERTS ===================== */
const ExpertPage = lazy(() =>
  import("./pages/experts/expertPage").then((m) => ({
    default: m.ExpertPage,
  })),
);
const ExpertAddEdit = lazy(() =>
  import("./pages/experts/expertAddEdit").then((m) => ({
    default: m.ExpertAddEdit,
  })),
);
/* ===================== PRENATAL SERVICES ===================== */
const PrenatalServicesPage = lazy(() =>
  import("./pages/prenatalServices/prenatalServicePage").then((m) => ({
    default: m.PrenatalServicesPage,
  })),
);
const PrenatalServicesAddEdit = lazy(() =>
  import("./pages/prenatalServices/prenatalServiceAddEdit").then((m) => ({
    default: m.PrenatalServicesAddEdit,
  })),
);
/* ===================== CATEGORY ===================== */
const CategoryPage = lazy(() =>
  import("./pages/category/categoryPage").then((m) => ({
    default: m.CategoryPage,
  })),
);
const CategoryAddEdit = lazy(() =>
  import("./pages/category/CategoryAddEdit").then((m) => ({
    default: m.CategoryAddEdit,
  })),
);

/* ===================== SUBCATEGORY ===================== */
const SubCategoryPage = lazy(() =>
  import("./pages/subcategory/subCategoryPage").then((m) => ({
    default: m.SubCategoryPage,
  })),
);
const SubCategoryAddEdit = lazy(() =>
  import("./pages/subcategory/SubCategoryAddEdit").then((m) => ({
    default: m.SubCategoryAddEdit,
  })),
);

/* ===================== GALLERY ===================== */
const GalleryPage = lazy(() =>
  import("./pages/gallery/GalleryPage").then((m) => ({
    default: m.GalleryPage,
  })),
);

/* ===================== SUBSCRIPTIONS ===================== */
const SubscriptionPage = lazy(() =>
  import("./pages/subscriptions/SubscriptionPage").then((m) => ({
    default: m.SubscriptionPage,
  })),
);
const SubscriptionAddEdit = lazy(() =>
  import("./pages/subscriptions/SubscriptionAddEdit").then((m) => ({
    default: m.SubscriptionAddEdit,
  })),
);

const GalleryDetails = lazy(() =>
  import("./pages/gallery/GalleryDetails").then((m) => ({
    default: m.GalleryDetails,
  })),
);
const PlanVideosPage = lazy(() =>
  import("./pages/gallery/PlanVideosPage").then((m) => ({
    default: m.PlanVideosPage,
  })),
);
const PlanVideoDetails = lazy(() =>
  import("./pages/gallery/PlanVideoDetails").then((m) => ({
    default: m.PlanVideoDetails,
  })),
);

/* ===================== CONTACT INQUIRIES ===================== */
const ContactInquiriesPage = lazy(() =>
  import("./pages/contactInquiries/ContactInquiriesPage").then((m) => ({
    default: m.ContactInquiriesPage,
  })),
);

/* ===================== SETTINGS ===================== */
const SettingsPage = lazy(() =>
  import("./pages/settings/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

/* ===================== TERMS & PRIVACY ===================== */
const TermsPage = lazy(() =>
  import("./pages/terms/TermsPage").then((m) => ({ default: m.TermsPage })),
);
const TermsAddEdit = lazy(() =>
  import("./pages/terms/TermsAddEdit").then((m) => ({
    default: m.TermsAddEdit,
  })),
);
const PrivaciesPage = lazy(() =>
  import("./pages/privacies/PrivaciesPage").then((m) => ({
    default: m.PrivaciesPage,
  })),
);
const PrivaciesAddEdit = lazy(() =>
  import("./pages/privacies/PrivaciesAddEdit").then((m) => ({
    default: m.PrivaciesAddEdit,
  })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <Toaster position="top-right" />
        <Router>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              {/* Protected routes */}
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/users" element={<UserPage />} />
                <Route path="/users/add" element={<UserAddEdit />} />
                <Route path="/users/update/:id" element={<UserAddEdit />} />
                <Route path="/category" element={<CategoryPage />} />
                <Route path="/category/add" element={<CategoryAddEdit />} />
                <Route
                  path="/category/update/:id"
                  element={<CategoryAddEdit />}
                />
                <Route path="/subcategories" element={<SubCategoryPage />} />
                <Route
                  path="/subcategories/add"
                  element={<SubCategoryAddEdit />}
                />
                <Route
                  path="/subcategories/update/:id"
                  element={<SubCategoryAddEdit />}
                />
                <Route path="/tips" element={<TipsPage />} />
                <Route path="/tips/add" element={<TipsAddEdit />} />
                <Route path="/tips/update/:id" element={<TipsAddEdit />} />
                <Route path="/experts" element={<ExpertPage />} />
                <Route path="/experts/add" element={<ExpertAddEdit />} />
                <Route path="/experts/update/:id" element={<ExpertAddEdit />} />
                <Route
                  path="/prenatal-cares"
                  element={<PrenatalServicesPage />}
                />
                <Route
                  path="/prenatal-cares/add"
                  element={<PrenatalServicesAddEdit />}
                />
                <Route
                  path="/prenatal-cares/update/:id"
                  element={<PrenatalServicesAddEdit />}
                />
                <Route path="/trimester" element={<TrimesterPage />} />
                <Route path="/trimester/add" element={<TrimesterAddEdit />} />
                <Route
                  path="/trimester/update/:id"
                  element={<TrimesterAddEdit />}
                />
                <Route path="/nutritions" element={<NutritionPlanPage />} />
                <Route
                  path="/nutritions/add"
                  element={<NutritionPlanAddEdit />}
                />
                <Route
                  path="/nutritions/update/:id"
                  element={<NutritionPlanAddEdit />}
                />
                <Route path="/meal-plans" element={<MealPlanPage />} />
                <Route path="/meal-plans/add" element={<MealPlanAddEdit />} />
                <Route
                  path="/meal-plans/update/:id"
                  element={<MealPlanAddEdit />}
                />
                <Route
                  path="/products"
                  element={<PlaceholderPage title="Products" />}
                />
                <Route
                  path="/contact-inquiries"
                  element={<ContactInquiriesPage />}
                />
                <Route
                  path="/wellness-mindfulness"
                  element={<PlaceholderPage title="Wellness & Mindfulness" />}
                />
                <Route path="/privacies" element={<PrivaciesPage />} />
                <Route path="/privacies/add" element={<PrivaciesAddEdit />} />
                <Route
                  path="/privacies/update/:id"
                  element={<PrivaciesAddEdit />}
                />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/terms/add" element={<TermsAddEdit />} />
                <Route path="/terms/update/:id" element={<TermsAddEdit />} />
                <Route path="/subscriptions" element={<SubscriptionPage />} />
                <Route
                  path="/subscriptions/add"
                  element={<SubscriptionAddEdit />}
                />
                <Route
                  path="/subscriptions/update/:id"
                  element={<SubscriptionAddEdit />}
                />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/gallery/videos" element={<PlanVideosPage />} />
                <Route
                  path="/gallery/videos/:id"
                  element={<PlanVideoDetails />}
                />
                <Route path="/gallery/:id" element={<GalleryDetails />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/musics" element={<MusicPage />} />
                <Route path="/appointments" element={<AppointmentPage />} />
                <Route
                  path="/daily-motivation"
                  element={<DailyMotivationPage />}
                />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/patient-plans" element={<PatientPlansPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/patients" element={<PatientsPage />} />
                <Route
                  path="/patients/:userId"
                  element={<PatientDetailPage />}
                />
                {/* Legacy link kept working after the /patients rename */}
                <Route
                  path="/patient-profile"
                  element={<Navigate to="/patients" replace />}
                />
                <Route path="/doctors" element={<DoctorsPage />} />
                <Route path="/doctors/:userId" element={<DoctorDetailPage />} />
                <Route path="/hospitals" element={<HospitalsPage />} />
                <Route path="/labs" element={<LabsPage />} />
                {/* Default redirect to dashboard */}
                <Route
                  path="/"
                  element={<Navigate to="/dashboard" replace />}
                />
                <Route
                  path="*"
                  element={<Navigate to="/dashboard" replace />}
                />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </QueryClientProvider>
    </Provider>
  );
};

export default App;
