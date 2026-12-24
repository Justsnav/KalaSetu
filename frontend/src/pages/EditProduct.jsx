import { useNavigate, useParams } from "react-router-dom";
import { Save } from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import ProductForm from "../components/ProductForm";
import { Alert, ErrorState, Loader } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import api from "../api/axios";

const EditProduct = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const { data, loading, error, reload } = useApi(`/products/${id}`, "Failed to load product details.");
  const product = data?.product;
  const isOwner = product?.artistId?._id === user._id;

  const updateProduct = async (payload) => {
    await api.put(`/products/${id}`, payload);
    showToast("Your changes have been saved.");
    navigate("/artisan/dashboard");
  };

  return (
    <Page title="Edit Product" tone="dark" width="max-w-[1000px]">
      <BackLink to="/artisan/dashboard" tone="dark">Back to Artisan Dashboard</BackLink>
      <PageHeader eyebrow="Edit Mode" title="Update Creation Details" tone="dark" />

      {loading && <Loader tone="dark">Loading creation details...</Loader>}
      {error && <ErrorState tone="dark" message={error} onRetry={reload} />}
      {product && !isOwner && <Alert>Only the artisan who listed this creation can edit it.</Alert>}
      {product && isOwner && (
        <ProductForm
          key={id}
          product={product}
          onSubmit={updateProduct}
          submitLabel="Save Changes"
          submittingLabel="Saving Changes..."
          submitIcon={Save}
        />
      )}
    </Page>
  );
};

export default EditProduct;
