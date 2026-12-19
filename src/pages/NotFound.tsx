import { Link } from "react-router";
import { Container } from "../components/Layout";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-wider text-ink-faint">404</p>
      <h1 className="mt-2 font-serif text-3xl text-ink">Page not found</h1>
      <Link to="/" className="mt-6 inline-block text-sm text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
        ← Back home
      </Link>
    </Container>
  );
}
