import { Link } from "react-router";
import { Container } from "../components/Layout";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-medium text-accent-700">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <Link to="/" className="mt-6 inline-block text-sm text-slate-600 hover:text-slate-900">
        ← Back home
      </Link>
    </Container>
  );
}
