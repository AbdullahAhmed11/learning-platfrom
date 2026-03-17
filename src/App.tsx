import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import StudentLogin from './pages/StudentLogin';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Users from './pages/Users';
import Countries from './pages/Countries';
import Cities from './pages/Cities';
import EducationalStages from './pages/EducationalStages';
import EducationalMaterials from './pages/EducationalMaterials';
import SubMaterials from './pages/SubMaterials';
import Chapters from './pages/Chapters';
import QualityOfEducations from './pages/QualityOfEducations';
import Teachers from './pages/Teachers';
import Students from './pages/Students';
import StudentExams from './pages/StudentExams';
import StudentMistakes from './pages/StudentMistakes';
import StudentPointsHistory from './pages/StudentPointsHistory';
import StudentTeachers from './pages/StudentTeachers';
import Theme from './pages/Theme';
import Invoices from './pages/Invoices';
import Lectures from './pages/Lectures';
import LectureForm from './pages/LectureForm';
import SubMaterialLectures from './pages/SubMaterialLectures';
import Exams from './pages/Exams';
import ExamForm from './pages/ExamForm';
import ExamBuildForm from './pages/ExamBuildForm';
import SolveExam from './pages/SolveExam';
import Questions from './pages/Questions';
import QuestionForm from './pages/QuestionForm';
import QuestionBank from './pages/QuestionBank';
import ExamBuilds from './pages/ExamBuilds';
import BuildExamRequests from './pages/BuildExamRequests';
import RequestBuildExam from './pages/RequestBuildExam';
import MyBuiltExams from './pages/MyBuiltExams';
import ExamPurchases from './pages/ExamPurchases';
import BuyExam from './pages/BuyExam';
import Plans from './pages/Plans';
import PlanPurchases from './pages/PlanPurchases';
import BuyPlan from './pages/BuyPlan';
import MyPlanPurchases from './pages/MyPlanPurchases';
import TabsConfig from './pages/TabsConfig';
import News from './pages/News';
import CommonExamMistakes from './pages/CommonExamMistakes';
import ReferralUses from './pages/ReferralUses';
import Challenges from './pages/Challenges';
import ChallengePlay from './pages/ChallengePlay';
import PaymentWallets from './pages/PaymentWallets';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: { maxWidth: 500 },
        }}
      />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Home />} />
          <Route path="users" element={<Users />} />
          <Route path="countries" element={<Countries />} />
          <Route path="cities" element={<Cities />} />
          <Route path="educational-stages" element={<EducationalStages />} />
          <Route path="educational-materials" element={<EducationalMaterials />} />
          <Route path="sub-materials" element={<SubMaterials />} />
          <Route path="chapters" element={<Chapters />} />
          <Route path="quality-of-educations" element={<QualityOfEducations />} />
          <Route path="teachers" element={<Teachers />} />
          <Route path="students" element={<Students />} />
          <Route path="students/:id/exams" element={<StudentExams />} />
          <Route path="students/:id/mistakes" element={<StudentMistakes />} />
          <Route path="students/:id/points-history" element={<StudentPointsHistory />} />
          <Route path="student-teachers" element={<StudentTeachers />} />
          <Route path="theme" element={<Theme />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="lectures" element={<Lectures />} />
          <Route path="lectures/new" element={<LectureForm />} />
          <Route path="lectures/:id/edit" element={<LectureForm />} />
          <Route path="sub-materials/:subMaterialId/lectures" element={<SubMaterialLectures />} />
          <Route path="exams" element={<Exams />} />
          <Route path="exams/new" element={<ExamForm />} />
          <Route path="exams/:id/edit" element={<ExamForm />} />
          <Route path="exams/:id/solve" element={<SolveExam />} />
          <Route path="exams/:examId/buy" element={<BuyExam />} />
          <Route path="exam-builds" element={<ExamBuilds />} />
          <Route path="exam-builds/new" element={<ExamBuildForm />} />
          <Route path="exam-builds/:id/edit" element={<ExamBuildForm />} />
          <Route path="build-exam-requests" element={<BuildExamRequests />} />
          <Route path="request-build-exam" element={<RequestBuildExam />} />
          <Route path="my-built-exams" element={<MyBuiltExams />} />
          <Route path="question-bank" element={<QuestionBank />} />
          <Route path="questions" element={<Questions />} />
          <Route path="questions/new" element={<QuestionForm />} />
          <Route path="questions/:id/edit" element={<QuestionForm />} />
          <Route path="exam-purchases" element={<ExamPurchases />} />
          <Route path="plans" element={<Plans />} />
          <Route path="plan-purchases" element={<PlanPurchases />} />
          <Route path="buy-plan" element={<BuyPlan />} />
          <Route path="my-plan-purchases" element={<MyPlanPurchases />} />
          <Route path="tabs-config" element={<TabsConfig />} />
          <Route path="news" element={<News />} />
          <Route path="common-exam-mistakes" element={<CommonExamMistakes />} />
          <Route path="referral-uses" element={<ReferralUses />} />
          <Route path="challenges" element={<Challenges />} />
          <Route path="challenges/play/:id" element={<ChallengePlay />} />
          <Route path="payment-wallets" element={<PaymentWallets />} />
        </Route>
        
        {/* Redirect unknown routes to home (will redirect to login if not authenticated) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

