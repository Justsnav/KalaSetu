import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import ProductForm from "../components/ProductForm";
import { useToast } from "../context/ToastContext";
import api from "../api/axios";

const AddProduct = () => {
  const navigate = useNavigate();
  const showToast = useToast();

  const createProduct = async (payload) => {
    await api.post("/products", { ...payload, status: "available" });
    showToast(`"${payload.title}" is now live in the marketplace.`);
    navigate("/artisan/dashboard");
  };

  return (
    <Page title="Add Product" tone="dark" width="max-w-[1000px]">
      <BackLink to="/artisan/dashboard" tone="dark">Back to Artisan Dashboard</BackLink>
      <PageHeader eyebrow="Workshop Studio" title="Add New Handcrafted Creation" tone="dark" />
      <ProductForm
        onSubmit={createProduct}
        submitLabel="Publish Handcrafted Creation"
        submittingLabel="Publishing Creation..."
        submitIcon={Plus}
      />
    </Page>
  );
};

export default AddProduct;
