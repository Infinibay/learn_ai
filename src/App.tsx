import { Routes, Route, Navigate, useParams } from "react-router-dom";
import HomePage from "./pages/HomePage";
import CoursePage from "./pages/CoursePage";
import ChapterPage from "./pages/ChapterPage";

/** Legacy redirect: /chapters/08-que-es-una-matriz.html -> /c/que-es-una-matriz */
function LegacyChapterRedirect() {
  const { file } = useParams<{ file: string }>();
  const slug = (file || "").replace(/^\d+[a-z]?-/i, "").replace(/\.html$/i, "");
  return <Navigate to={slug ? `/c/${slug}` : "/"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="/curso/:courseSlug" element={<CoursePage />} />
      <Route path="/c/:slug" element={<ChapterPage />} />
      <Route path="/chapters/:file" element={<LegacyChapterRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
