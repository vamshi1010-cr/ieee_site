import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import { SOCIETIES } from "./data/societies";
import World from "./components/World";
import Nav from "./components/Nav";
import Cursor from "./components/Cursor";
import ScrollManager from "./components/ScrollManager";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import SocietyPage from "./pages/SocietyPage";
import EventPage from "./pages/EventPage";
import GalleryPage from "./pages/GalleryPage";
import LoginPage from "./pages/LoginPage";
import AddEventPage from "./pages/AddEventPage";
import NotFoundPage from "./pages/NotFoundPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <World />
        <Nav />
        <ScrollManager />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            {SOCIETIES.map((society) => (
              <Route
                key={society.slug}
                path={society.slug}
                element={<SocietyPage key={society.slug} society={society} />}
              />
            ))}
            <Route path="events/:id" element={<EventPage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route
              path="add-event"
              element={
                <ProtectedRoute>
                  <AddEventPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Cursor />
      </BrowserRouter>
      <Toaster
        position="top-center"
        gutter={12}
        containerStyle={{ top: 84 }}
        toastOptions={{ className: "toast" }}
      />
    </QueryClientProvider>
  );
}
