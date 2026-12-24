import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { Box, Image as ImageIcon, Sparkles } from "lucide-react";
import { Field } from "./Field";
import { Alert, Spinner } from "./Feedback";
import SafeImage from "./SafeImage";
import { getErrorMessage, splitCommas, toList } from "../lib/format";

const ModelViewer = lazy(() => import("./ModelViewer"));

// A full link, or a path to a file in the site's public folder
const MODEL_LINK = "(https?://|/).+";
const isGlbLink = (url) => /^(https?:\/\/|\/).+\.glb(\?.*)?$/i.test(url);

const CATEGORIES = {
  Pottery: "Pottery",
  Textiles: "Textiles & Weaving",
  Woodwork: "Woodwork & Carving",
  Painting: "Traditional Painting",
  Jewelry: "Handmade Jewelry",
  Metalwork: "Brass & Metal Craft",
  "Home Decor": "Home Decor",
  Sculptures: "Sculptures",
  Other: "Other",
};

const toFormValues = (product = {}) => {
  const [imageUrl = "", ...additionalImages] = toList(product.image);
  return {
    title: product.title || "",
    category: product.category || "Pottery",
    artForm: product.artForm || "",
    price: product.price ?? "",
    stock: product.stock ?? "1",
    imageUrl,
    additionalImages: additionalImages.join(", "),
    material: toList(product.material).join(", "),
    height: product.dimensions?.height || "",
    width: product.dimensions?.width || "",
    depth: product.dimensions?.depth || "",
    unit: product.dimensions?.unit || "cm",
    description: product.description || "",
    story: product.story || "",
    model3DEnabled: Boolean(product.model3D?.enabled),
    glbUrl: product.model3D?.glbUrl || "",
    usdzUrl: product.model3D?.usdzUrl || "",
  };
};

const toImages = (values) => [values.imageUrl.trim(), ...splitCommas(values.additionalImages)].filter(Boolean);

const toPayload = (values) => ({
  title: values.title.trim(),
  category: values.category,
  artForm: values.artForm.trim(),
  price: Number(values.price),
  stock: Number(values.stock),
  image: toImages(values),
  material: splitCommas(values.material),
  dimensions: {
    height: values.height,
    width: values.width,
    depth: values.depth,
    unit: values.unit,
  },
  description: values.description,
  story: values.story,
  model3D: {
    enabled: values.model3DEnabled,
    glbUrl: values.glbUrl.trim(),
    usdzUrl: values.usdzUrl.trim(),
  },
});

const Section = ({ title, icon: Icon, action, highlight, children }) => (
  <section className={`panel-dark space-y-6 p-6 md:p-8 ${highlight ? "border-gold/20" : ""}`}>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
      <h2 className="flex items-center gap-2 font-display text-3xl text-cream">
        {Icon && <Icon size={18} className="text-gold" />}
        {title}
      </h2>
      {action}
    </div>
    {children}
  </section>
);

/** Shared by the Add and Edit pages. `onSubmit` receives the API payload. */
const ProductForm = ({ product, onSubmit, submitLabel, submittingLabel, submitIcon: SubmitIcon }) => {
  const [values, setValues] = useState(() => toFormValues(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = ({ target }) => {
    const value = target.type === "checkbox" ? target.checked : target.value;
    setValues((prev) => ({ ...prev, [target.name]: value }));
    setError("");
  };

  const bind = (name) => ({ name, value: values[name], onChange: handleChange });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = toPayload(values);
    if (!payload.title || !payload.artForm) {
      setError("Please fill out the title and art form.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      console.error("Error saving product:", err);
      setError(getErrorMessage(err, "Your creation could not be saved. Please try again."));
      setSaving(false);
    }
  };

  const images = toImages(values);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Section title="1. Basic Information">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field
            {...bind("title")}
            label="Creation Title"
            required
            className="md:col-span-2"
            placeholder="e.g. Royal Blue Jaipur Hand-Painted Pottery Vase"
          />
          <Field {...bind("category")} label="Category" as="select" required>
            {/* Keep an unlisted category from an older record selectable */}
            {!(values.category in CATEGORIES) && <option value={values.category}>{values.category}</option>}
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Field>
          <Field
            {...bind("artForm")}
            label="Art Form / Tradition"
            required
            placeholder="e.g. Blue Pottery, Madhubani, Terracotta"
          />
          <Field {...bind("price")} label="Price (₹ INR)" type="number" min="1" step="any" required placeholder="e.g. 2400" />
          <Field
            {...bind("stock")}
            label="Available Stock (Units)"
            type="number"
            min="0"
            required
            hint="Set to 0 to show this piece as sold out."
          />
        </div>
      </Section>

      <Section title="2. Imagery" icon={ImageIcon}>
        <Field
          {...bind("imageUrl")}
          label="Primary Image URL"
          type="url"
          required
          placeholder="https://images.unsplash.com/photo-..."
        />
        <Field
          {...bind("additionalImages")}
          label="Additional Images"
          hint="Optional. Separate several URLs with commas."
          placeholder="https://image2.jpg, https://image3.jpg"
        />
        {images.length > 0 && (
          <div>
            <p className="mb-2 text-xs text-ash">Preview</p>
            <div className="flex flex-wrap gap-3">
              {images.map((src, index) => (
                <div
                  key={`${index}-${src}`}
                  className="h-24 w-24 overflow-hidden rounded-xl border border-white/[0.08] bg-panel-deep"
                >
                  <SafeImage src={src} alt={`Preview ${index + 1}`} fallback="Can't load" />
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

      <Section title="3. Specifications & Materials">
        <Field
          {...bind("material")}
          label="Materials Used"
          hint="Separate materials with commas."
          placeholder="e.g. Natural Terracotta Clay, Organic Glaze, Gold Foil"
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field {...bind("height")} label="Height" inputMode="decimal" />
          <Field {...bind("width")} label="Width" inputMode="decimal" />
          <Field {...bind("depth")} label="Depth" inputMode="decimal" />
          <Field {...bind("unit")} label="Unit" as="select">
            <option value="cm">cm</option>
            <option value="inches">inches</option>
            <option value="mm">mm</option>
          </Field>
        </div>
        <Field
          {...bind("description")}
          label="Product Description"
          as="textarea"
          rows={3}
          placeholder="Describe the physical features, finish, and care instructions..."
        />
      </Section>

      <Section title="4. The Story Behind the Creation" icon={Sparkles} highlight>
        <p className="text-sm leading-relaxed text-ash">
          KalaSetu connects buyers to the emotional heritage of your craft. Describe the spiritual or cultural
          meaning, ancestral technique, and what inspired this piece.
        </p>
        <Field
          {...bind("story")}
          label="Creation Story"
          as="textarea"
          rows={5}
          placeholder="e.g. This vase was molded using fine river silt, then dried naturally under the Rajasthani sun for three days before being hand-etched with historic lotus motifs..."
        />
      </Section>

      <Section
        title="5. 3D & AR View (Optional)"
        icon={Box}
        action={
          <label className="flex cursor-pointer items-center gap-2 text-xs text-gold">
            <input
              type="checkbox"
              name="model3DEnabled"
              checked={values.model3DEnabled}
              onChange={handleChange}
              className="h-4 w-4 accent-gold"
            />
            Enable 3D & AR
          </label>
        }
      >
        {values.model3DEnabled ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field
              {...bind("glbUrl")}
              label="3D Model Link (.glb)"
              pattern={MODEL_LINK}
              title="A link starting with https://, or a path such as /models/vase.glb"
              required
              hint="Save the model at its real size, so it appears life-size in the buyer's room."
              placeholder="https://.../vase.glb"
            />
            <Field
              {...bind("usdzUrl")}
              label="iPhone Model Link (.usdz)"
              pattern={MODEL_LINK}
              title="A link starting with https://, or a path such as /models/vase.usdz"
              hint="Optional. iPhones can use the .glb file without it."
              placeholder="https://.../vase.usdz"
            />
            {isGlbLink(values.glbUrl.trim()) && (
              <Suspense fallback={<p className="text-sm text-ash">Loading the preview...</p>}>
                {/* The key starts a fresh viewer for each link */}
                <ModelViewer
                  key={values.glbUrl.trim()}
                  src={values.glbUrl.trim()}
                  iosSrc={values.usdzUrl.trim()}
                  title={values.title || "your creation"}
                  className="overflow-hidden rounded-2xl border border-white/15 md:col-span-2"
                />
              </Suspense>
            )}
          </div>
        ) : (
          <p className="text-sm text-ash">Turn this on if you have a 3D model of the piece, so buyers can see it in their own room.</p>
        )}
      </Section>

      <Alert>{error}</Alert>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Link to="/artisan/dashboard" className="btn btn-ghost-dark">Cancel</Link>
        <button type="submit" disabled={saving} className="btn btn-gold px-8">
          {saving ? <Spinner /> : <SubmitIcon size={17} />}
          {saving ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
