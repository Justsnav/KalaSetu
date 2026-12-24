import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Page from "../components/Page";
import { EmptyState } from "../components/Feedback";

const NotFound = () => (
  <Page title="Page Not Found" tone="dark" width="max-w-3xl">
    <EmptyState
      icon={Compass}
      tone="dark"
      as="h1"
      title="This path leads nowhere."
      action={<Link to="/marketplace" className="btn btn-gold">Explore Marketplace</Link>}
    >
      The page you are looking for does not exist or has moved.
    </EmptyState>
  </Page>
);

export default NotFound;
